import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { InvitationService } from './invitation.service';
import { SendInvitationDto } from './dto/sendInvitation.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/user';
import type {
  AccessTokenPayload,
  OnboardingTokenPayload,
} from '../auth/interfaces/jwt-payload.interface';
import { OnboardGuard } from '../auth/guards/onboard.guard';
import { OnboardingUser } from '../common/decorators/onboarding';
@Controller('invitation')
export class InvitationController {
  constructor(private readonly invitationService: InvitationService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  async getInvitations(@CurrentUser() user: AccessTokenPayload) {
    return this.invitationService.getInvitationsByOrganizationId(
      user.organizationId,
    );
  }

  @Get(':token')
  async getInvitationByToken(@Param('token') token: string) {
    return this.invitationService.getInvitationByToken(token);
  }

  @Post('accept/:token')
  @UseGuards(OnboardGuard)
  async acceptInvitation(
    @Param('token') token: string,
    @OnboardingUser() user: OnboardingTokenPayload,
  ) {
    return this.invitationService.acceptInvitation(token, user);
  }

  @Post('send')
  @UseGuards(JwtAuthGuard)
  async createInvitation(
    @Body() sendInvitationDto: SendInvitationDto,
    @CurrentUser() user: AccessTokenPayload,
  ) {
    return this.invitationService.createInvitation(
      sendInvitationDto.email,
      user.organizationId,
      user.sub,
      sendInvitationDto.role,
      sendInvitationDto.departmentId,
      sendInvitationDto.nameOfInvitedUser,
    );
  }
}
