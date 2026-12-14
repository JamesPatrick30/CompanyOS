import { Module } from '@nestjs/common';
import { CommonService } from './common.service';
import { ApiRedisModule } from '../redis/redis.module';
import { PrismaModule } from '../prisma/prisma.module';
import { CacheKeysService } from './keys/cache-keys.service';
@Module({
  providers: [CommonService, CacheKeysService],
  imports: [ApiRedisModule, PrismaModule],
  exports: [CommonService, CacheKeysService],
})
export class CommonModule {}
