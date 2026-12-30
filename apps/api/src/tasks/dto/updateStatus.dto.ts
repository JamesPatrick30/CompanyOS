import { TaskStatus } from '@repo/database';
import { IsEnum } from 'class-validator';
export class UpdateStatusDto {

    @IsEnum(TaskStatus, {
        message: 'Status must be a valid TaskStatus',
    })
    status!: TaskStatus;
}