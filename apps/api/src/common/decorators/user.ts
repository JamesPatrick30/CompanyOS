import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { AuthSessionPayload } from '../../auth/interfaces/jwt-payload.interface';


export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthSessionPayload => {
    const request = ctx.switchToHttp().getRequest();
    
    return request.user;
  },
);
