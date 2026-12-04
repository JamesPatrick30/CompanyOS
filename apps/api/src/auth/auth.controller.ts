import { Body, Controller, UseGuards, Post, Res, Req, Redirect } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignUpDto } from './dto/signUp.dto';
import { ValidateUserDto } from './dto/validateUser.dto';
import type { Response, Request } from 'express';
import { getAuthCookieOptions } from './config/cookie.config';
import { TOKEN_NAMES } from './interfaces/jwt-payload.interface';
import { RefreshTokenGuard } from './guards/refresh.guard';
import { ConfigService } from '@nestjs/config';
@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService, private configService: ConfigService) {}

    
    @Post('register')
    async signUp(@Body() signUpDto: SignUpDto) {
        return this.authService.signUp(signUpDto);
    }

    @Post('login')
    async login(
        @Body() validateUserDto: ValidateUserDto,
        @Res({ passthrough: true }) res: Response,
    ) {
        const tokens = await this.authService.validateUser(
            validateUserDto.email,
            validateUserDto.password,
        );

        res.cookie(
            TOKEN_NAMES.ACCESS_TOKEN,
            tokens.accessToken,
            getAuthCookieOptions(15 * 60 * 1000),
        );

        console.log('Tokens generated:', tokens);
        
        if (!tokens.refreshToken) {
            return {
                success: true,
                redirectTo: '/onboard',
                requiresOnboarding: true,
            };
        }

        res.cookie(
            TOKEN_NAMES.REFRESH_TOKEN,
            tokens.refreshToken,
            getAuthCookieOptions(7 * 24 * 60 * 60 * 1000),
        );

        return {
            success: true,
            redirectTo: '/dashboard',
            requiresOnboarding: false,
        };
    }

    @UseGuards(RefreshTokenGuard)
    @Post('refreshToken')
    async refreshToken(@Res({ passthrough: true }) res: Response, @Req() req: Request) {
        const payload = req.user as { userId: string; email: string; role: 'OWNER' | 'ADMIN' | 'MEMBER' };
        const tokens = await this.authService.generateTokens({
            id: payload.userId,
            email: payload.email,
            role: payload.role,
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
