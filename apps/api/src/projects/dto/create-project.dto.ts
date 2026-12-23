import { ProjectVisibility } from '@repo/database';
import {
    IsDate,
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';
import { CreateProjectRequest } from '@repo/types';
import { Type } from 'class-transformer';

export class CreateProjectDto implements CreateProjectRequest {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @IsUUID()
  departmentId!: string;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  startDate?: Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  dueDate?: Date;
  
  @IsEnum(ProjectVisibility)
  visibility!: ProjectVisibility;
}
