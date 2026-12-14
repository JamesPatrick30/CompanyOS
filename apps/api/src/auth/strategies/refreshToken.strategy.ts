import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

import { RefreshTokenPayload } from '../interfaces/jwt-payload.interface';
import { TOKEN_NAMES } from '../interfaces/jwt-payload.interface';
import { RedisService } from '../../redis/redis.service';
import { CacheKeysService } from '../../common/keys/cache-keys.service';
@Injectable()
export class RefreshTokenStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(
    configService: ConfigService,
    private readonly redisService: RedisService,
    private readonly cacheKeys: CacheKeysService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request) => request?.cookies?.[TOKEN_NAMES.REFRESH_TOKEN] ?? null,
      ]),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
    });
  }

  async validate(payload: RefreshTokenPayload): Promise<RefreshTokenPayload> {
    const sessionData = await this.redisService.get(
      this.cacheKeys.sessionKey(payload.sid),
    );

    if (!sessionData) {
      throw new UnauthorizedException('Invalid or expired session');
    }

    return {
      sub: payload.sub,
      sid: payload.sid,
      role: payload.role,
    };
  }
}
