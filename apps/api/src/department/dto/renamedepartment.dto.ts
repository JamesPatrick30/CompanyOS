import { ChangeDepartmentNameDto } from '@repo/types';
import { IsNotEmpty, IsString } from 'class-validator';
export class RenameDepartmentDto implements ChangeDepartmentNameDto {

    @IsNotEmpty()
    @IsString()
    newName!: string;

    @IsNotEmpty()
    @IsString()
    departmentId!: string
}