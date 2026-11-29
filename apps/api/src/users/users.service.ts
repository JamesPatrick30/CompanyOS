import { Injectable, NotFoundException } from '@nestjs/common';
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

  async findUserByEmail(email: string): Promise<{ id: string; name: string; email: string; role: 'user' | 'admin' }> {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
        throw new NotFoundException(`User with email ${email} not found`);
    }
    return { id: user.id, name: user.name, email: user.email, role: 'admin' }; // Assuming role is 'admin' for this example. Adjust as necessary.
  }
}
