import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async createUser(data: { name: string; email: string,password: string }) {
    const createdUser = await this.prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash: data.password, // Store the hashed password
      },
    });
    return createdUser;
  }

  async findUserByEmail(email: string): Promise<{ id: string; name: string; email: string; role: 'OWNER' | 'ADMIN' | 'MEMBER', passwordHash: string } > {
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: { id: true, name: true, email: true, passwordHash: true },
    });

    if (!user) {
        throw new NotFoundException(`User with email ${email} not found`);
    }

    const role = await this.prisma.membership.findFirst({
      where: { userId: user.id },
      select: { role: true },
    });

    return { id: user.id, name: user.name, email: user.email, role: role?.role || 'MEMBER', passwordHash: user.passwordHash }; // Assuming role is 'admin' for this example. Adjust as necessary.
  }
  
}
