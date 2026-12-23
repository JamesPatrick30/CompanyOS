import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as argon2 from 'argon2';
import { CommonService } from '../common/common.service';
import { AuthSessionPayload } from '../auth/interfaces/jwt-payload.interface';
import { GetUserInfo } from '@repo/types';
import { OrganizationService } from '../organization/organization.service';
import { RedisService } from '../redis/redis.service';
import { MembershipsService } from '../memberships/memberships.service';
@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly commonservice: CommonService,
    private readonly membershipsService: MembershipsService,
    private readonly organizationService: OrganizationService,
    private readonly redisService: RedisService,
  ) {}

  async hashPassword(password: string): Promise<string> {
    return argon2.hash(password);
  }
  async createUser(data: { name: string; email: string; password: string }) {
    const hashedPassword = await this.hashPassword(data.password);
    const createdUser = await this.prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        passwordHash: hashedPassword, // Store the hashed password
      },
    });
    return createdUser;
  }

  async findUserByEmail(email: string): Promise<{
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

  async findUserById(id: string): Promise<{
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

  async changeUserPassword(
    id: string,
    data: { currentPassword?: string; newPassword?: string },
  ): Promise<{
    id: string;
    name: string;
    email: string;
  }> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { passwordHash: true },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    if (
      data.currentPassword &&
      !(await this.commonservice.verifyPassword(
        user.passwordHash,
        data.currentPassword,
      ))
    ) {
      throw new NotFoundException(`Current password is incorrect`);
    }

    const hashedPassword = await this.hashPassword(
      data.newPassword ?? user.passwordHash,
    );
    const updatedUser = await this.prisma.user.update({
      where: { id },
      data: {
        passwordHash: hashedPassword,
      },
      select: { id: true, name: true, email: true },
    });

    return updatedUser;
  }

  async updateUserName(
    id: string,
    newName: string,
  ): Promise<{
    id: string;
    name: string;
    email: string;
  }> {
    const user = await this.prisma.user.findUnique({ where: { id } });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    const updatedUser = await this.prisma.user.update({
      where: { id },
      data: {
        name: newName,
      },
      select: { id: true, name: true, email: true },
    });

    return updatedUser;
  }

  async getUser(user:AuthSessionPayload): Promise<GetUserInfo> 
  {

    const membershipStatus = await this.membershipsService.getMembershipByMembershipId(user);

    if (!membershipStatus) {
      throw new NotFoundException(`Membership with ID ${user.membership.id} not found`);
    }

    if (membershipStatus.status !== 'ACTIVE') {
      throw new NotFoundException(`Membership with ID ${user.membership.id} is not active`);
    }

    const cachedMembership = await this.redisService.get(`user:${user.userId}:info`);
    if (cachedMembership) {
      return JSON.parse(cachedMembership);
    }

    const userInfo = await this.findUserById(user.userId);
    
    if (!userInfo) {
      throw new NotFoundException(`User with ID ${user.userId} not found`);
    }

    const organization = await this.organizationService.getOrganizationById(user.membership.organizationId);

    if (!organization) {
      throw new NotFoundException(`Organization with ID ${user.membership.organizationId} not found`);
    }

    const userPayload: GetUserInfo = {
      userId: user.userId,
      name: userInfo.name,
      email: userInfo.email,
      department: user.department ? {
        id: user.department.id,
        role: user.department.role,
      } : null,
      membership: {
        id: user.membership.id,
        role: user.membership.role,
        status: membershipStatus.status,
      },
      organization: {
        id: organization.organizationId,
        name: organization.name,
        slug: organization.slug,
      }
    }

    await this.redisService.set(`user:${user.userId}:info`, JSON.stringify(userPayload), 3600); // Cache for 1 hour

    return userPayload;
  }
}
