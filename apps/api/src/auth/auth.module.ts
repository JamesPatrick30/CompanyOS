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

import { ApiRedisModule } from "../redis/redis.module";
import { ConfigModule } from '@nestjs/config';
@Module({
  providers: [AuthService, JwtStrategy, RefreshTokenStrategy, OnboardStrategy],
  controllers: [AuthController],
  imports: [UsersModule, PassportModule, JwtModule.register({}), PrismaModule, ApiRedisModule, ConfigModule],
  exports: [AuthService],
})
export class AuthModule {}
