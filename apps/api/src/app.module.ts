import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './users/users.module';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { OrganizationModule } from './organization/organization.module';
import { RedisModule } from "@repo/redis";
import { ApiRedisModule } from "./redis/redis.module";
@Module({
  imports: [PrismaModule, UsersModule, ConfigModule.forRoot({ isGlobal: true }), AuthModule, OrganizationModule, RedisModule, ApiRedisModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
