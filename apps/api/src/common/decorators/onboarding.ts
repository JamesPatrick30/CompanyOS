import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import type { onboardingTokenPayload } from "../../auth/interfaces/jwt-payload.interface";

export const OnboardingUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): onboardingTokenPayload => {
    const request = ctx.switchToHttp().getRequest();

    return request.user;
  },
);