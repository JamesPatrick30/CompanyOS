import { UpdateMembershipRole } from '@repo/types';
import { IsEnum } from 'class-validator';

export class UpdateMembershipRoleDto implements UpdateMembershipRole {
    @IsEnum(['OWNER', 'MANAGER', 'MEMBER'])
    role!: UpdateMembershipRole['role'];
}