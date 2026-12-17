import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { InvitationService } from './invitation.service';
import { SendInvitationDto } from './dto/sendInvitation.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/user';
import type {
  AccessTokenPayload,
  AuthSessionPayload,
  OnboardingTokenPayload,
} from '../auth/interfaces/jwt-payload.interface';
import { OnboardGuard } from '../auth/guards/onboard.guard';
import { OnboardingUser } from '../common/decorators/onboarding';
import { PermissionsGuard } from '../auth/guards/permission.guard';
import { RequirePermissions } from '../common/decorators/permissions';
import { PermissionScope } from '../common/decorators/permissions';
import { Permission } from '../permissions/permission.enum';
@Controller('invitation')
export class InvitationController {
  constructor(private readonly invitationService: InvitationService) {}

  @Get()
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions(
    PermissionScope.ORGANIZATION, 
    Permission.INVITATION_READ
  )
  async getInvitations(@CurrentUser() user: AuthSessionPayload) {
    return this.invitationService.getInvitationsByOrganizationId(
      user.membership.organizationId,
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
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions(
    PermissionScope.ORGANIZATION,
    Permission.INVITATION_CREATE,
  )
  async createInvitation(
    @Body() sendInvitationDto: SendInvitationDto,
    @CurrentUser() user: AuthSessionPayload,
  ) {
    return this.invitationService.createInvitation(
      sendInvitationDto.email,
      user.membership.organizationId,
      user.userId,
      sendInvitationDto.role,
      sendInvitationDto.departmentId,
      sendInvitationDto.nameOfInvitedUser,
    );
  }
}
