import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

import {  tokenPayload } from '../interfaces/jwt-payload.interface';
import { TOKEN_NAMES } from '../interfaces/jwt-payload.interface';
@Injectable()
export class RefreshTokenStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request) => request?.cookies?.[TOKEN_NAMES.REFRESH_TOKEN] ?? null,
      ]),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>(
        'JWT_REFRESH_SECRET',
      ),
    });
  }

  async validate(payload: tokenPayload): Promise<tokenPayload> {
    return {
      sub: payload.sub,
      email: payload.email,
      role: payload.role,
    };
  }
}