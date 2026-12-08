import { Body, Controller, Post } from '@nestjs/common';
import { InvitationService } from './invitation.service';
import { SendInvitationDto } from './dto/sendInvitation.dto';
@Controller('invitation')
export class InvitationController {
  constructor(private readonly invitationService: InvitationService) {}

  @Post('send')
  async sendInvitation(@Body() sendInvitationDto: SendInvitationDto) {
    const invitationId = '123'; // Replace with actual invitation ID logic
    return this.invitationService.sendInvitation(invitationId);
  }

}
