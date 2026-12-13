import { InvitationStatus, MembershipRole } from "@repo/database";

export interface CreateInvitationDto {
    nameOfInvitedUser: string;
    email: string;
    role: MembershipRole;
    departmentId: string;
}
export interface CreateInvitationServiceDto {
    email: string;
    invitedByUserId: string;
    organizationId: string;
    role: string;
    departmentId?: string;
}

export interface Invitation {
  id: string;
  email: string;
  role: MembershipRole;
  status: InvitationStatus;
  expiresAt: Date | string;
}

export interface InvitationEmailData {
  nameOfInvitedUser: string;
  organizationName: string;
  invitedBy: string;
  role: string;
  expiresAt: Date;
  invitationUrl: string;

  EmailData: EmailData;
}

// Email data
interface EmailData {
  to: string;
  subject: string;
}


export interface VerificationEmailData {
  name: string;
  verificationUrl: string;
  /** Optional, shown as "This link expires in N minutes/hours" */
  expiresInMinutes?: number;
}

export interface InvitationResponse {
    organization:{
        name: string;
    },
    expiresAt: Date;
    email: string;
    role: MembershipRole;
    invitedByUserId: string;
    status: InvitationStatus;
}