import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

import { AccessTokenPayload } from '../interfaces/jwt-payload.interface';
import { TOKEN_NAMES } from '../interfaces/jwt-payload.interface';
import { RedisService } from '../../redis/redis.service';
import { CacheKeysService } from '../../common/keys/cache-keys.service';
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private readonly redisService: RedisService,
    private readonly cacheKeys: CacheKeysService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request) => {
          return request?.cookies?.[TOKEN_NAMES.ACCESS_TOKEN] ?? null;
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
    });
  }

  async validate(payload: AccessTokenPayload): Promise<AccessTokenPayload> {
    const sid = payload.sid;

    // Check if the sid exists in Redis
    const isSessionValid = await this.redisService.get(
      this.cacheKeys.sessionKey(sid),
    );

    if (!isSessionValid) {
      throw new UnauthorizedException('Invalid or expired session');
    }

    return {
      sub: payload.sub,
      sid: payload.sid,
      role: payload.role,
      organizationId: payload.organizationId,
      membershipId: payload.membershipId,
    };
  }
}
