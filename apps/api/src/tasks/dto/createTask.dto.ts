import { IsString, IsOptional, IsDateString, IsEnum } from 'class-validator';
import { CreateTaskInput } from '@repo/types';
export class CreateTaskInputDto implements CreateTaskInput {
  @IsString()
  title!: string;

  @IsOptional()
  @IsString()
  description?: string | null;

  @IsOptional()
  @IsString()
  assigneeMembershipId?: string | null;

  @IsString()
  @IsEnum(['LOW', 'MEDIUM', 'HIGH', 'URGENT'])
  priority!: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';


  @IsOptional()
  @IsDateString()
  dueDate?: string | null;

  @IsOptional()
  @IsString()
  projectId?: string | null;
};