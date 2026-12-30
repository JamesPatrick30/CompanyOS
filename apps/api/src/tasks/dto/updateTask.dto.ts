import { UpdateTaskInput } from '@repo/types';
import { IsString, IsOptional, IsDateString, IsEnum } from 'class-validator';
export class UpdateTaskDto implements UpdateTaskInput {
    @IsString()
    @IsOptional()
  title?: string;

    @IsString()
    @IsOptional()
  description?: string | null;

    @IsString()
    @IsOptional()
  assigneeMembershipId?: string | null;

    @IsEnum(['LOW', 'MEDIUM', 'HIGH', 'URGENT'])
    @IsOptional()
  priority!: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

    @IsDateString()
    @IsOptional()
  dueDate?: string | null;

    @IsString()
    @IsOptional()
  projectId?: string | null;
}