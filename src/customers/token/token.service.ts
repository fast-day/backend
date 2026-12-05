import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { randomBytes } from "crypto";
import { PrismaService } from "@/prisma/prisma.service";
import { JwtService } from "@nestjs/jwt";
import { type CustomerJwtPayload } from "../types/jwt.payload";

@Injectable()
export class CustomerTokenService {
  public constructor(
    private readonly prismaService: PrismaService,
    private readonly jwtService: JwtService,
  ) {}
  private refreshTokenTtl: number = 30;

  async getAccessTokenFromRefreshToken(
    refresh_token: string,
    old_token: string,
    ipAddress: string,
  ): Promise<{ access_token: string; refresh_token: string }> {
    try {
      const token = await this.prismaService.customerSession.findFirst({
        where: { token: refresh_token },
      });
      const currentDate = new Date();

      if (!token) throw new Error("Токен не найден");
      if (token?.expiresAt < currentDate)
        throw new Error("Срок действия токена истек");

      if (token.ipAddress !== ipAddress) throw new Error("IP не совпадает");

      const oldPayload = await this.validateToken(old_token, true);
      const payload: CustomerJwtPayload = {
        sub: oldPayload.sub,
        phone: oldPayload.phone,
      };

      const accessToken = await this.createAccessToken(payload);
      await this.prismaService.customerSession.delete({
        where: { id: token.id },
      });
      const newRefreshToken = await this.createRefreshToken({
        customerId: oldPayload.sub,
        ipAddress,
      });

      return { access_token: accessToken, refresh_token: newRefreshToken };
    } catch (err) {
      console.error(`Не удалось обновить токен ${err}`);
      throw new HttpException(
        {
          status: HttpStatus.UNAUTHORIZED,
          title: "Не удалось обновить сессию",
          detail:
            "Срок вашей сессии истек. Пожалуйста, войдите в систему снова",
        },
        HttpStatus.UNAUTHORIZED,
      );
    }
  }

  async createRefreshToken(data: {
    customerId: string;
    ipAddress: string;
  }): Promise<string> {
    const { customerId, ipAddress } = data;

    const refreshToken = randomBytes(64).toString("hex");

    await this.prismaService.customerSession.create({
      data: {
        token: refreshToken,
        customerId: customerId,
        ipAddress: ipAddress,

        expiresAt: new Date(
          Date.now() + this.refreshTokenTtl * 24 * 60 * 60 * 1000,
        ),
      },
    });

    return refreshToken;
  }

  // eslint-disable-next-line @typescript-eslint/require-await
  private async createAccessToken(
    payload: CustomerJwtPayload,
  ): Promise<string> {
    return this.jwtService.sign(payload, { expiresIn: "30d" });
  }

  private async validateToken(
    token: string,
    ignoreExpiration = false,
  ): Promise<CustomerJwtPayload> {
    return this.jwtService.verify(token, {
      secret: process.env.JWT_ACCESS_CUSTOMER_SECRET,
      ignoreExpiration,
    });
  }

  async validatePayload(
    payload: CustomerJwtPayload,
  ): Promise<{ id: string; phone: string } | null> {
    const user = await this.prismaService.customerAccount.findUnique({
      where: { id: payload.sub },
    });

    if (!user) return null;

    return { id: user.id, phone: user.phone };
  }
}
