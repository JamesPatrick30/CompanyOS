import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UsersModule } from '../users/users.module';

import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './strategies/jwt.strategy';
import { RefreshTokenStrategy } from './strategies/refreshToken.strategy';
import { PrismaModule } from '../prisma/prisma.module';
import { OnboardStrategy } from './strategies/onboard.strategy';
import { CommonModule } from '../common/common.module';
import { ApiRedisModule } from '../redis/redis.module';
import { ConfigModule } from '@nestjs/config';
import { DepartmentModule } from '../department/department.module';
import { MembershipsModule } from '../memberships/memberships.module';

@Module({
  providers: [AuthService, JwtStrategy, RefreshTokenStrategy, OnboardStrategy],
  controllers: [AuthController],
  imports: [
    CommonModule,
    MembershipsModule,
    UsersModule,
    PassportModule,
    JwtModule.register({}),
    PrismaModule,
    ApiRedisModule,
    ConfigModule,
    DepartmentModule,
  ],
  exports: [AuthService],
})
export class AuthModule {}
