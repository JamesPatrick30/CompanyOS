import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { RedisService } from '../../redis/redis.service';
import {  onboardingTokenPayload } from '../interfaces/jwt-payload.interface';
import { TOKEN_NAMES } from '../interfaces/jwt-payload.interface';
import CacheKeys from '../../common/keys/cacheKeys';
@Injectable()
export class OnboardStrategy extends PassportStrategy(Strategy, 'jwt-onboard') {
  constructor(configService: ConfigService, private readonly redisService: RedisService) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request) => request?.cookies?.[TOKEN_NAMES.ACCESS_TOKEN] ?? null,
      ]),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>(
        'JWT_ONBOARDING_SECRET',
      ),
    });
  }


  async validate(payload: onboardingTokenPayload): Promise<onboardingTokenPayload> {

    const sessionId = payload.sessionId;

    // Check if the sessionId exists in Redis
    const isSessionValid = await this.redisService.get(CacheKeys.onboardTokenKey(sessionId));

    if (!isSessionValid) {
      throw new UnauthorizedException('Invalid or expired onboarding session');
    }

    return {
      sub: payload.sub,
      sessionId: payload.sessionId,
    };
  }
}