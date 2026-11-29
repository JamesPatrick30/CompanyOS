import { SignUpRequest } from '@repo/types';
import { IsEmail, IsNotEmpty, IsString, MinLength, MaxLength } from 'class-validator';
export class SignUpDto implements SignUpRequest {
    @IsString()
    @IsNotEmpty()
    @MinLength(2)
    @MaxLength(100)
    name!: string;

    @IsEmail()
    @IsNotEmpty()
    email!: string;

    @IsString()
    @IsNotEmpty()
    @MinLength(6)
    @MaxLength(100)
    password!: string;
}