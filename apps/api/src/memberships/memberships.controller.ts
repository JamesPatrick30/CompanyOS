import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { MembershipsService } from './memberships.service';
import { OnboardingUser } from '../common/decorators/onboarding';
import type { AccessTokenPayload, OnboardingTokenPayload } from '../auth/interfaces/jwt-payload.interface';
import { OnboardGuard } from '../auth/guards/onboard.guard';
import { CurrentUser } from '../common/decorators/user';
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
}
