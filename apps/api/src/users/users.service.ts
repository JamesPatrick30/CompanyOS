import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async createUser(data: { name: string; email: string,password: string }) {
    const createdUser = await this.prisma.user.create({
      data,
    });
    return createdUser;
  }
}
