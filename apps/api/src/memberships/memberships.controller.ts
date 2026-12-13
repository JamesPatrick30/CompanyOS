import { Controller, Get, Param, Patch, UseGuards, Body } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { MembershipsService } from './memberships.service';
import { OnboardingUser } from '../common/decorators/onboarding';
import type { AccessTokenPayload, OnboardingTokenPayload } from '../auth/interfaces/jwt-payload.interface';
import { OnboardGuard } from '../auth/guards/onboard.guard';
import { CurrentUser } from '../common/decorators/user';
import { UpdateMembershipStatusDto } from './dto/updateMembershipStatus.dto';
import { UpdateMembershipRoleDto } from './dto/updateMembershipRole.dto';
@Controller('memberships')
export class MembershipsController {
    constructor(private readonly membershipsService: MembershipsService) {}
    @UseGuards(OnboardGuard)
    @Get()
    async getMemberships(@OnboardingUser() user: OnboardingTokenPayload) {
        // Implement logic to retrieve memberships
        return this.membershipsService.getMembershipsByUserId(user.sub);
    }

    @UseGuards(JwtAuthGuard)
    @Get('me')
    async validateMembership(
        @CurrentUser() user: AccessTokenPayload,
    ) {
        return await this.membershipsService.getMembershipByMembershipId(user.membershipId,user.sub);
    }

    @UseGuards(JwtAuthGuard)
    @Get('overview')
    async getMembershipOverview(
        @CurrentUser() user: AccessTokenPayload,
    ) {
        return await this.membershipsService.getMembershipOverview(user.membershipId);
    }

    @Get(':id')
    @UseGuards(JwtAuthGuard)
    async getMembershipById(
        @CurrentUser() user: AccessTokenPayload,
        @Param('id') id: string,
    ) {
        return await this.membershipsService.getMembershipByMembershipId(id, user.sub);
    }

    @UseGuards(JwtAuthGuard)
    @Patch(':id/status')
    async updateMembershipStatus(
        @Body() body: UpdateMembershipStatusDto,
        @CurrentUser() user: AccessTokenPayload,
        @Param('id') id: string,
    ) {
        return await this.membershipsService.updateMembershipStatus(user, id,body.status );
    }
    
    @UseGuards(JwtAuthGuard)
    @Patch(':id/role')
    async updateMembershipRole(
        @Body() body: UpdateMembershipRoleDto,
        @CurrentUser() user: AccessTokenPayload,
        @Param('id') id: string,
    ) {
        return await this.membershipsService.updateMembershipRole(user, id, body.role);
    }
}
