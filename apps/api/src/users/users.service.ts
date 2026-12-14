import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async createUser(data: { name: string; email: string; password: string }) {
    const createdUser = await this.prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash: data.password, // Store the hashed password
      },
    });
    return createdUser;
  }

  async findUserByEmail(
    email: string,
  ): Promise<{
    id: string;
    name: string;
    email: string;
    passwordHash: string;
  } | null> {
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: { id: true, name: true, email: true, passwordHash: true },
    });

    if (!user) {
      return null; // Return null if the user is not found
    }
    return user; // Default role to 'MEMBER' for now
  }

  async findUserById(
    id: string,
  ): Promise<{
    id: string;
    name: string;
    email: string;
    passwordHash: string;
  } | null> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true, email: true, passwordHash: true },
    });

    if (!user) {
      return null; // Return null if the user is not found
    }
    return user; // Default role to 'MEMBER' for now
  }
}
