import { IsString, IsNotEmpty, MinLength, MaxLength, IsEnum, IsOptional } from 'class-validator';
import { CreateOrgDto as CreateOrgDtoInterface } from '@repo/types';
export class CreateOrgDto implements CreateOrgDtoInterface {

    @IsString()
    @IsNotEmpty()
    @MinLength(2)
    @MaxLength(100)
    name!: string;


    @IsString()
    @MinLength(2)
    @MaxLength(100)
    @IsOptional()
    description?: string;

    @IsString()
    @MinLength(2)
    @MaxLength(100)
    @IsOptional()
    industry?: string;

    @IsString()
    @IsEnum(["SIZE_1_10","SIZE_10_50","SIZE_50_200","SIZE_200_PLUS"])
    @IsOptional()
    companySize?: CreateOrgDtoInterface['companySize'];

}