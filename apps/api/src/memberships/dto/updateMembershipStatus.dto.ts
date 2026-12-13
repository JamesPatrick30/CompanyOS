import { UpdateMembershipStatus } from '@repo/types';
import { IsEnum } from 'class-validator';

export class UpdateMembershipStatusDto implements UpdateMembershipStatus {
    @IsEnum(['ACTIVE', 'INACTIVE', 'PENDING', 'SUSPENDED', 'TERMINATED'])
    status!: 'ACTIVE' | 'INACTIVE' | 'PENDING' | 'SUSPENDED' | 'TERMINATED';
}