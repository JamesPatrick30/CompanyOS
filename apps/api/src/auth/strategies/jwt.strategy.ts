import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

import type {
  AccessTokenPayload,
  AuthSessionPayload,
} from '../interfaces/jwt-payload.interface';
import { TOKEN_NAMES } from '../interfaces/jwt-payload.interface';
import { RedisService } from '../../redis/redis.service';
import { CacheKeysService } from '../../common/keys/cache-keys.service';
import { DepartmentService } from '../../department/department.service';
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private readonly redisService: RedisService,
    private readonly cacheKeys: CacheKeysService,
    private readonly departmentService: DepartmentService,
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

  async validate(payload: AccessTokenPayload): Promise<AuthSessionPayload> {
    const sid = payload.sid;

    // Check if the sid exists in Redis
    const SessionData = await this.redisService.get(
      this.cacheKeys.sessionKey(sid),
    );

    if (!SessionData) {
      throw new UnauthorizedException('Invalid or expired session');
    }

    const sessionData: AuthSessionPayload = await JSON.parse(SessionData);

    if (
      sessionData.membership.role === 'OWNER' &&
      sessionData.department === null
    ) {
      return {
        ...sessionData,
      };
    }
    const departmentActive = await this.departmentService.isDepartmentActive(
      sessionData.department?.id,
    );

    if (!departmentActive) {
      throw new UnauthorizedException('Department is inactive');
    }
    return {
      ...sessionData,
    };
  }
}
