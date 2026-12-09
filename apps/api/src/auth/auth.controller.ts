import { Body, Controller, UseGuards, Post, Res, Req, Param } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignUpDto } from './dto/signUp.dto';
import { ValidateUserDto } from './dto/validateUser.dto';
import type { Response, Request } from 'express';
import { getAuthCookieOptions } from './config/cookie.config';
import { type OnboardingTokenPayload, TOKEN_NAMES, type RefreshTokenPayload } from './interfaces/jwt-payload.interface';
import { RefreshTokenGuard } from './guards/refresh.guard';
import { OnboardGuard } from './guards/onboard.guard';
import { OnboardingUser } from '../common/decorators/onboarding';
import { CurrentUserRefresh } from '../common/decorators/refresh';
import type { ChooseMembershipResponse } from '@repo/types';
@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService) {}

    
    @Post('register')
    async signUp(@Body() signUpDto: SignUpDto) {
        return this.authService.signUp(signUpDto);
    }

    // onboarding first time login
    @Post('login')
    async login(
        @Body() validateUserDto: ValidateUserDto,
        @Res({ passthrough: true }) res: Response,
    ) {
        const { onboardingToken, isChoosingMembership } = await this.authService.validateUser(
            validateUserDto.email,
            validateUserDto.password,
        );

        res.cookie(
            TOKEN_NAMES.ONBOARDING_TOKEN,
            onboardingToken,
            getAuthCookieOptions(15 * 60 * 1000),
        );

        
        if (!isChoosingMembership) {
            return {
                success: true,
                redirectTo: '/onboard',
                requiresOnboarding: true,
            };
        }

        return {
            success: true,
            redirectTo: '/membership/choose',
            requiresOnboarding: false,
        };
    }

    @UseGuards(OnboardGuard)
    @Post(':membershipId/choose')
    async chooseMembership(
        @Param('membershipId') membershipId: string, 
        @OnboardingUser() onboardingUser: OnboardingTokenPayload, 
        @Res({ passthrough: true }) res: Response,
    ): Promise<ChooseMembershipResponse> {

        // Implement the logic for choosing a membership

        const Cache_TTL: number = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds
        const { accessToken, refreshToken, slug } = await this.authService.chooseMembership(onboardingUser.sub, membershipId, Cache_TTL);

        res.clearCookie(
            TOKEN_NAMES.ONBOARDING_TOKEN,
            getAuthCookieOptions(0),
        );

        res.cookie(
            TOKEN_NAMES.ACCESS_TOKEN,
            accessToken,
            getAuthCookieOptions(15 * 60 * 1000),
        );

        res.cookie(
            TOKEN_NAMES.REFRESH_TOKEN,
            refreshToken,
            getAuthCookieOptions(Cache_TTL),
        );

        return {
            success: true,
            redirectTo: `/${slug}/dashboard`,
        };
    }

    @UseGuards(RefreshTokenGuard)
    @Post('refreshToken')
    async refreshToken(@Res({ passthrough: true }) res: Response, @Req() req: Request, @CurrentUserRefresh() user: RefreshTokenPayload) {
        const payload = await this.authService.getSessionPayload(user.sid);
        const tokens = await this.authService.generateTokens({
            id: payload.id,
            role: payload.role,
            organizationId: payload.organizationId,
            membershipId: payload.membershipId,
            sid: user.sid,
        });
        
        res.cookie(
            TOKEN_NAMES.ACCESS_TOKEN,
            tokens.accessToken,
            getAuthCookieOptions(15 * 60 * 1000) // 15 minutes expiration
        );
        res.cookie(
            TOKEN_NAMES.REFRESH_TOKEN,
            tokens.refreshToken,
            getAuthCookieOptions(7 * 24 * 60 * 60 * 1000) // 7 days expiration
        );
        return tokens;
    }

    @Post('logout')
    async logout(
        @Res({ passthrough: true }) response: Response,
    ) {
        response.clearCookie(
            TOKEN_NAMES.REFRESH_TOKEN, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
        });

        response.clearCookie(
            TOKEN_NAMES.ACCESS_TOKEN, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
        });

        return {
            message: 'Logout successful',
        };
    }
}


