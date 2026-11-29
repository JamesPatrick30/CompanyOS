import { SignUpRequest } from '@repo/types';

export class SignUpDto implements SignUpRequest {
  name!: string;
  email!: string;
  password!: string;
}