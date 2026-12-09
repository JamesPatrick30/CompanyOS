import { DeactivateDepartmentDto } from '@repo/types';
import { IsNotEmpty, IsString } from 'class-validator';

export class DeactivateDepartmentDtoClass implements DeactivateDepartmentDto {
    @IsNotEmpty()
    @IsString()
    organizationId!: string;

    @IsNotEmpty()
    @IsString()
    departmentId!: string;
}