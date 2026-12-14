import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { OnboardingTokenPayload } from '../../auth/interfaces/jwt-payload.interface';

export const OnboardingUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): OnboardingTokenPayload => {
    const request = ctx.switchToHttp().getRequest();

    return request.user;
  },
);
