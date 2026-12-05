import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import { OnboardingService } from "./onboarding.service";
import { LoadUserGuard } from "@/user/guard/user.guard";
import { CompanyGuard } from "@/access/guard/company.guard";
import { AuthGuard } from "@/auth/guard/auth.guard";
import { SurveyDto } from "./dto/survey.dto";
import { ApiTags } from "@nestjs/swagger";

@ApiTags("Опросники & Обучалки")
@Controller("onboarding")
export class OnboardingController {
  constructor(private readonly onboardingService: OnboardingService) {}

  @Post("survey")
  @UseGuards(AuthGuard, LoadUserGuard, CompanyGuard)
  @HttpCode(HttpStatus.CREATED)
  sendSurvey(@Body() dto: SurveyDto, @Req() req) {
    const companyId = req.user.companyId;
    return this.onboardingService.sendSurvey(dto, companyId);
  }
}
