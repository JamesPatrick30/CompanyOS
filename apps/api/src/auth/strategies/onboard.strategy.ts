import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { RedisService } from '../../redis/redis.service';
import { OnboardingTokenPayload } from '../interfaces/jwt-payload.interface';
import { TOKEN_NAMES } from '../interfaces/jwt-payload.interface';
import { CacheKeysService } from '../../common/keys/cache-keys.service';
@Injectable()
export class OnboardStrategy extends PassportStrategy(Strategy, 'jwt-onboard') {
  constructor(
    configService: ConfigService,
    private readonly redisService: RedisService,
    private readonly cacheKeys: CacheKeysService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request) => request?.cookies?.[TOKEN_NAMES.ONBOARDING_TOKEN] ?? null,
      ]),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_ONBOARDING_SECRET'),
    });
  }

  async validate(
    payload: OnboardingTokenPayload,
  ): Promise<OnboardingTokenPayload> {
    const sessionId = payload.sessionId;

    // Check if the sessionId exists in Redis
    const isSessionValid = await this.redisService.get(
      this.cacheKeys.onboardTokenKey(sessionId),
    );

    if (!isSessionValid) {
      throw new UnauthorizedException('Invalid or expired onboarding session');
    }

    return {
      sub: payload.sub,
      sessionId: payload.sessionId,
      purpose: payload.purpose,
    };
  }
}
