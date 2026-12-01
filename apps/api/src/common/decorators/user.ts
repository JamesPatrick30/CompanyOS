import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import type { tokenPayload } from "../../auth/interfaces/jwt-payload.interface";

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): tokenPayload => {
    const request = ctx.switchToHttp().getRequest();

    return request.user;
  },
);