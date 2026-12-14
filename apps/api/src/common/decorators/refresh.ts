import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { RefreshTokenPayload } from '../../auth/interfaces/jwt-payload.interface';

export const CurrentUserRefresh = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): RefreshTokenPayload => {
    const request = ctx.switchToHttp().getRequest();

    return request.user;
  },
);
