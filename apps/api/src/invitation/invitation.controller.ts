import { Controller, Post } from '@nestjs/common';
import { InvitationService } from './invitation.service';
@Controller('invitation')
export class InvitationController {
  constructor(private readonly invitationService: InvitationService) {}

  @Post('send')
  async sendInvitation() {
    const invitationId = '123'; // Replace with actual invitation ID logic
    return this.invitationService.sendInvitation(invitationId);
  }
}
