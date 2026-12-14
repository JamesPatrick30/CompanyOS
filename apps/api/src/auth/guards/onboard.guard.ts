import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class OnboardGuard extends AuthGuard('jwt-onboard') {}
