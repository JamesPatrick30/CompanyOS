import { Controller, Get, Param, Patch, UseGuards, Body } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { MembershipsService } from './memberships.service';
import { OnboardingUser } from '../common/decorators/onboarding';
import type {
  AuthSessionPayload,
  OnboardingTokenPayload,
} from '../auth/interfaces/jwt-payload.interface';
import { OnboardGuard } from '../auth/guards/onboard.guard';
import { CurrentUser } from '../common/decorators/user';
import { UpdateMembershipStatusDto } from './dto/updateMembershipStatus.dto';
import { UpdateMembershipRoleDto } from './dto/updateMembershipRole.dto';
import { PermissionsGuard } from '../auth/guards/permission.guard';
import {
  PermissionScope,
  RequirePermissions,
} from '../common/decorators/permissions';
import { Permission } from '../permissions/permission.enum';
@Controller('memberships')
export class MembershipsController {
  constructor(private readonly membershipsService: MembershipsService) {}
  @UseGuards(OnboardGuard)
  @Get('onboarding')
  async getMemberships(@OnboardingUser() user: OnboardingTokenPayload) {
    // Implement logic to retrieve memberships
    console.log('Onboarding User:', user);
    return this.membershipsService.getMembershipsByUserId(user.sub);
  }

  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Get('me')
  @RequirePermissions(PermissionScope.ORGANIZATION, Permission.MEMBER_READ_OWN)
  async validateMembership(@CurrentUser() user: AuthSessionPayload) {
    return await this.membershipsService.getMembershipByMembershipId(user);
  }

  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Get('overview')
  @RequirePermissions(PermissionScope.ORGANIZATION, Permission.MEMBER_READ)
  async getMembershipOverview(@CurrentUser() user: AuthSessionPayload) {
    return await this.membershipsService.getMembershipOverview(
      user.membership.id,
    );
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermissions(
    PermissionScope.ORGANIZATION, 
    Permission.MEMBER_READ
  )
  async getMembershipById(
    @CurrentUser() user: AuthSessionPayload,
    @Param('id') id: string,
  ) {
    return await this.membershipsService.getMembershipByMembershipId(user);
  }

  @Get()
  @RequirePermissions(
    PermissionScope.ORGANIZATION_OR_DEPARTMENT, 
    Permission.MEMBER_READ
  )
  @UseGuards(JwtAuthGuard, PermissionsGuard)
  async getMembershipsByOrganization(
    @CurrentUser() user: AuthSessionPayload,
  ) {
    return await this.membershipsService.getMemberships(
      user,
    );
  }

  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Patch(':id/status')
  @RequirePermissions(
    PermissionScope.ORGANIZATION, 
    Permission.MEMBER_UPDATE
  )
  async updateMembershipStatus(
    @Body() body: UpdateMembershipStatusDto,
    @CurrentUser() user: AuthSessionPayload,
    @Param('id') id: string,
  ) {
    return await this.membershipsService.updateMembershipStatus(
      user,
      id,
      body.status,
    );
  }

  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Patch(':id/role')
  @RequirePermissions(
    PermissionScope.ORGANIZATION, 
    Permission.MEMBER_UPDATE
  )
  async updateMembershipRole(
    @Body() body: UpdateMembershipRoleDto,
    @CurrentUser() user: AuthSessionPayload,
    @Param('id') id: string,
  ) {
    return await this.membershipsService.updateMembershipRole(
      user,
      id,
      body.role,
    );
  }
}
