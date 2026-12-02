
import {
  Global,
  Injectable,
  Inject,
  Logger,
  Module,
  OnModuleInit,
  OnModuleDestroy,
} from "@nestjs/common";

import { Redis } from "ioredis";

import { REDIS_CLIENT } from "./redis.constants.js";
import { redisConfig } from "./redis.config.js";

@Injectable()
class RedisLifecycle implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisLifecycle.name);

  constructor(
    @Inject(REDIS_CLIENT)
    private readonly redis: Redis,
  ) {}

  async onModuleInit() {
    await this.redis.connect();
    this.logger.log("Redis connected successfully");
  }

  async onModuleDestroy() {
    if (this.redis.status !== "end") {
      await this.redis.quit();
      this.logger.log("Redis connection closed");
    }
  }
}

@Global()
@Module({
  providers: [
    {
      provide: REDIS_CLIENT,
      useFactory: () =>
        new Redis({
          ...redisConfig,
          lazyConnect: true,
        }),
    },
    RedisLifecycle,
  ],
  exports: [REDIS_CLIENT],
})
export class RedisModule {}
