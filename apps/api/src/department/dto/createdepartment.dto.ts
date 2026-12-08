import { CreateDepartmentDto as CreateDepartmentDtoType } from '@repo/types';
import { IsNotEmpty, IsString } from 'class-validator';
export class CreateDepartmentDto implements CreateDepartmentDtoType {
    @IsString()
    @IsNotEmpty()
    name!: string;

    @IsString()
    @IsNotEmpty()
    organizationId!: string;
}