import type{ CreateInvitationDto } from '@repo/types';
import { IsEmail, IsNotEmpty, IsString, IsEnum } from 'class-validator';
export class SendInvitationDto implements CreateInvitationDto {

    @IsString()
    nameOfInvitedUser!: string;

    @IsEmail()
    email!: string;

    @IsEnum(['ADMIN', 'MEMBER'])
    @IsNotEmpty()
    role!: 'ADMIN'| 'MEMBER';

    @IsString()
    @IsNotEmpty()
    departmentId!: string;
}