import { Injectable } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { tokenPayload } from './interfaces/jwt-payload.interface';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
@Injectable()
export class AuthService {
    constructor(
        private usersService: UsersService,
        private jwtService: JwtService,
        private configService: ConfigService,
    ) {}



    async generateAccessToken(payload: tokenPayload): Promise<string> {
        return this.jwtService.signAsync(payload, {
            secret: this.configService.getOrThrow<string>(
            'JWT_ACCESS_SECRET',
        ),
            expiresIn: '15m',
            algorithm: 'HS256',
        });
    }

    async generateRefreshToken(payload: tokenPayload): Promise<string> {
        return this.jwtService.signAsync(payload, {
            secret: this.configService.getOrThrow<string>(
                'JWT_REFRESH_SECRET',
            ),
            expiresIn: '7d',
            algorithm: 'HS256',
        });
    }

    async generateTokens(user: {
        id: string;
        email: string;
        role: 'user' | 'admin';
    }) {
        const payload: tokenPayload = {
            sub: user.id,
            email: user.email,
            role: user.role,
        };

        const [accessToken, refreshToken] = await Promise.all([
            this.generateAccessToken(payload),
            this.generateRefreshToken(payload),
        ]);

        return {
            accessToken,
            refreshToken,
        };
    }

    async signUp(data: { name: string; email: string; password: string }) {
        const user = await this.usersService.createUser(data);
        return user;
    }

    async validateUser(email: string, password: string) {
        const user = await this.usersService.findUserByEmail(email);
        // if (user && user.password === password) {
        //     return user;
        // }

        return await this.generateTokens({ id: user.id, email: user.email, role: user.role });
    }
}
