import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { MembershipsService } from './memberships.service';
import { OnboardingUser } from '../common/decorators/onboarding';
import type { OnboardingTokenPayload } from '../auth/interfaces/jwt-payload.interface';
import { OnboardGuard } from '../auth/guards/onboard.guard';
@Controller('memberships')
export class MembershipsController {
    constructor(private readonly membershipsService: MembershipsService) {}
    @UseGuards(OnboardGuard)
    @Get()
    async getMemberships(@OnboardingUser() user: OnboardingTokenPayload) {
        // Implement logic to retrieve memberships
        console.log('Onboarding user:', user);
        return this.membershipsService.getMembershipsByUserId(user.sub);
    }
}
