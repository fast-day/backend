import { Module } from "@nestjs/common";
import { CompanyService } from "./company.service";
import { CompanyController } from "./company.controller";
import { UserModule } from "@/user/user.module";
import { LocationModule } from "@/location/location.module";
import { SpecializationService } from "./specialization.service";
import { QrModule } from "@/qr/qr.module";

@Module({
  imports: [UserModule, LocationModule, QrModule],
  controllers: [CompanyController],
  providers: [CompanyService, SpecializationService],
  exports: [CompanyService, SpecializationService],
})
export class CompanyModule {}
