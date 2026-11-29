import { IsString, IsEmail, MinLength } from 'class-validator';
import { LoginRequest } from '@repo/types';

export class ValidateUserDto implements LoginRequest {
    @IsEmail()
    email!: string;

    @IsString()
    @MinLength(6)
    password!: string;
}