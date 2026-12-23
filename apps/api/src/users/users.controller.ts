import { Controller, Patch, Body, UseGuards, Get } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/user';
import type { AuthSessionPayload } from '../auth/interfaces/jwt-payload.interface';
import { ChangePasswordDto } from './dto/changePassword.dto';
import { ChangeNameDto } from './dto/change-name.dto';
@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // Change Password of User
  @Patch('change-password')
  async changePassword(
    @CurrentUser() user: AuthSessionPayload,
    @Body() body: ChangePasswordDto,
  ) {
    return this.usersService.changeUserPassword(user.userId, {
      currentPassword: body.currentPassword,
      newPassword: body.newPassword,
    });
  }

  //   TODO: Implement change email
  // Change Email of User
  //   @Patch('change-email')
  //   async changeEmail() {
  //     // Implement email change logic here
  //   }

  // Change Name of User
  @Patch('change-name')
  async changeName(
    @CurrentUser() user: AuthSessionPayload,
    @Body() body: ChangeNameDto,
  ) {
    return this.usersService.updateUserName(user.userId, body.newName);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getCurrentUser(
    @CurrentUser() user: AuthSessionPayload
  ) {
    console.log('Current user:', user);
    return this.usersService.getUser(user);
  }
}
