import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import { EmployeeService } from "./employee.service";
import {
  CreateEmployeeResponse,
  EmployeeDto,
  InviteEmployeeConflict,
} from "./dto/employee.dto";
import { Ip } from "@/shared/decorators/ip.decorator";
import { RegisterEmployeeDto } from "./dto/register.dto";
import { AuthGuard } from "@/auth/guard/auth.guard";
import { LoadUserGuard } from "@/user/guard/user.guard";
import { ScopeGuard } from "@/access/guard/scope.guard";
import { Scopes } from "@/access/decorator/scopes.decorator";
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger/dist/decorators";
import { LocationGuard } from "@/access/guard/location.guard";
import {
  CheckInviteDto,
  CheckInviteResponseDto,
  CheckInviteResponseErrorDto,
} from "./dto/check-invite.dto";
import { CompanyGuard } from "@/access/guard/company.guard";
import {
  EmployeeUpdateDto,
  EmployeeUpdateResponseDto,
} from "./dto/employee-update.dto";
import {
  EmployeeBlockedDto,
  EmployeeBlockedResponseDto,
} from "./dto/blocked.dto";
import { NotFoundDto, UnAuthorizedDto } from "@/shared/dto/errors.dto";
import { AuthResponseDto } from "@/auth/dto/auth-response.dto";
import { LocationEmployeesDto } from "./dto/location-employees.dto";
import { GlobalSuccessDto } from "@/shared/dto/global.dto";
import { ChangePasswordDto } from "./dto/change-password.dto";
import { GetEmployeesDto } from "./dto/get-employees.dto";

@ApiTags("Сотрудники")
@Controller()
export class EmployeeController {
  constructor(private readonly employeeService: EmployeeService) {}

  @ApiBearerAuth()
  @ApiOperation({
    summary: "Создание сотрудника и добавление в локацию",
  })
  @ApiBody({ type: EmployeeDto })
  @ApiResponse({
    status: HttpStatus.CREATED,
    description: "created",
    type: CreateEmployeeResponse,
  })
  @ApiResponse({
    status: HttpStatus.CONFLICT,
    description: "conflict",
    type: InviteEmployeeConflict,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: "unauthorized",
    type: UnAuthorizedDto,
  })
  @Post("employee/invite")
  @UseGuards(AuthGuard, LoadUserGuard, ScopeGuard)
  @Scopes("employee:invite")
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: EmployeeDto, @Req() req) {
    const companyId = req.user.company.id;
    return this.employeeService.inviteCreate(dto, companyId);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: "Проверка на валидность токена авторизации" })
  @ApiBody({ type: CheckInviteDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "success",
    type: CheckInviteResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: "not found",
    type: CheckInviteResponseErrorDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: "unauthorized",
    type: UnAuthorizedDto,
  })
  @Post("check-invite")
  @HttpCode(HttpStatus.OK)
  checkInvite(@Body() dto: CheckInviteDto) {
    return this.employeeService.checkInvite(dto);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: "Регистрация сотрудника" })
  @ApiBody({ type: RegisterEmployeeDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "success",
    type: AuthResponseDto,
  })
  @Post("employee/register")
  @HttpCode(HttpStatus.CREATED)
  register(@Body() dto: RegisterEmployeeDto, @Ip() userIp) {
    return this.employeeService.register(dto, userIp);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: "Редактировать сотрудника" })
  @ApiBody({ type: EmployeeUpdateDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "success",
    type: EmployeeUpdateResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: "not found",
    type: NotFoundDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: "unauthorized",
    type: UnAuthorizedDto,
  })
  @Patch("employee/:user_id")
  @UseGuards(AuthGuard, LoadUserGuard, CompanyGuard, ScopeGuard)
  @Scopes("employee:update")
  @HttpCode(HttpStatus.OK)
  update(@Body() dto: EmployeeUpdateDto, @Param("user_id") userId: string) {
    return this.employeeService.update(dto, userId);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: "Заблокировать сотрудника для локации" })
  @ApiBody({ type: EmployeeBlockedDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "success",
    type: EmployeeBlockedResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: "not found",
    type: NotFoundDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: "unauthorized",
    type: UnAuthorizedDto,
  })
  @Post("employee/blocked/:user_id/:location_id")
  @UseGuards(AuthGuard, LoadUserGuard, LocationGuard, ScopeGuard)
  @Scopes("employee:update")
  @HttpCode(HttpStatus.OK)
  block(
    @Body() dto: EmployeeBlockedDto,
    @Param("user_id") userId: string,
    @Param("location_id") locationId: string,
  ) {
    return this.employeeService.blocked(dto, userId, locationId);
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: "Получить список все сотрудников работающих в локации",
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "success",
    type: LocationEmployeesDto,
    isArray: true,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: "unauthorized",
    type: UnAuthorizedDto,
  })
  @Get("employees/:location_id")
  @UseGuards(AuthGuard, LoadUserGuard, LocationGuard, ScopeGuard)
  @Scopes("employees:read")
  @HttpCode(HttpStatus.OK)
  getAll(
    @Query() query: GetEmployeesDto,
    @Param("location_id") locationId: string,
  ) {
    const { search, status, role, ...pagination } = query;
    return this.employeeService.getEmployees(locationId, pagination, {
      search,
      status,
      role,
    });
  }

  @ApiBearerAuth()
  @ApiOperation({
    summary: "Получить детальную информацию о сотруднике",
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "success",
    type: undefined,
    isArray: true,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: "unauthorized",
    type: UnAuthorizedDto,
  })
  @Get("employee/:location_id/:employee_id")
  @UseGuards(AuthGuard, LoadUserGuard, LocationGuard, ScopeGuard)
  @Scopes("employees:read")
  @HttpCode(HttpStatus.OK)
  getEmployee(
    @Param("location_id") locationId: string,
    @Param("employee_id") employeeId: string,
  ) {
    return this.employeeService.getEmployee(locationId, employeeId);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: "Удалить сотрудника из локации" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "success",
    type: EmployeeUpdateResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: "not found",
    type: NotFoundDto,
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: "unauthorized",
    type: UnAuthorizedDto,
  })
  @Delete("employee/:user_id/:location_id")
  @UseGuards(AuthGuard, LoadUserGuard, LocationGuard, ScopeGuard)
  @Scopes("employee:delete")
  @HttpCode(HttpStatus.OK)
  delete(
    @Param("user_id") userId: string,
    @Param("location_id") locationId: string,
  ) {
    return this.employeeService.delete(userId, locationId);
  }

  /**
    ==== ДОБАВЛЕНИE УСЛУГИ ДЛЯ СОТРУДНИКА ===== 
  **/
  @ApiBearerAuth()
  @ApiOperation({ summary: "Добавление услуги для сотрудника" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "success",
    type: GlobalSuccessDto,
  })
  @ApiResponse({
    type: NotFoundDto,
    status: HttpStatus.NOT_FOUND,
    description: "not found",
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: "unauthorized",
    type: UnAuthorizedDto,
  })
  @Post("employee/services/:user_id/:service_id")
  @UseGuards(AuthGuard, LoadUserGuard, CompanyGuard, ScopeGuard)
  @Scopes("service-users:update")
  @HttpCode(HttpStatus.OK)
  addedUsers(
    @Param("user_id") userId: string,
    @Param("service_id") serviceId: string,
    @Req() req,
  ) {
    const companyId = req.user.companyId;
    return this.employeeService.addServiceToUser(userId, serviceId, companyId);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: "Удаление услуги для сотрудника" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "success",
    type: GlobalSuccessDto,
  })
  @ApiResponse({
    type: NotFoundDto,
    status: HttpStatus.NOT_FOUND,
    description: "not found",
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: "unauthorized",
    type: UnAuthorizedDto,
  })
  @Delete("employee/services/:user_id/:service_id")
  @UseGuards(AuthGuard, LoadUserGuard, CompanyGuard, ScopeGuard)
  @Scopes("service-users:update")
  @HttpCode(HttpStatus.OK)
  removeUsers(
    @Param("user_id") userId: string,
    @Param("service_id") serviceId: string,
    @Req() req,
  ) {
    const companyId = req.user.companyId;
    return this.employeeService.removeServiceFromUser(
      userId,
      serviceId,
      companyId,
    );
  }

  /**
    ===== ПРОВЕРКА СУЩЕСТВУЕТ ЛИ СОТРУДНИК В ТЕКУЩЕЙ ЛОКАЦИИ ===== 
  **/
  @ApiBearerAuth()
  @ApiOperation({ summary: "Проверка существует ли сотрудник в локации" })
  @ApiResponse({
    status: HttpStatus.OK,
    description: "success",
    type: GlobalSuccessDto,
  })
  @ApiResponse({
    type: NotFoundDto,
    status: HttpStatus.NOT_FOUND,
    description: "not found",
  })
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: "unauthorized",
    type: UnAuthorizedDto,
  })
  @Get("employee/check/:user_id/:location_id")
  @UseGuards(AuthGuard, LoadUserGuard, LocationGuard, ScopeGuard)
  @Scopes("user-find:email")
  @HttpCode(HttpStatus.OK)
  checkEmployeeInLocation(
    @Param("user_id") userId: string,
    @Param("location_id") locationId: string,
  ) {
    return this.employeeService.checkEmployeeInLocation(userId, locationId);
  }

  /**
    ===== ИЗМЕНЕНИЕ ПАРОЛЯ =====
  **/
  @Post("employee/change-password/:employee_id")
  @ApiOperation({ summary: "Изменение пароля" })
  @ApiBody({ type: ChangePasswordDto })
  @UseGuards(AuthGuard, LoadUserGuard, ScopeGuard)
  @Scopes("employee:change-password")
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: ChangePasswordDto, @Param("employee_id") userId: string) {
    return this.employeeService.changePassword(dto, userId);
  }
}
