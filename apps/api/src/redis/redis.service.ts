import { Inject, Injectable } from "@nestjs/common";
import { Redis } from "ioredis";
import { REDIS_CLIENT } from "@repo/redis";

@Injectable()
export class RedisService {
  constructor(
    @Inject(REDIS_CLIENT)
    private readonly redis: Redis,
  ) {}

//   default ttl is 10 minutes
  async set(key: string, value: string, ttl = 600) {
    if (ttl) {
        
      return this.redis.set(key, value, "EX", ttl);
    }

    return this.redis.set(key, value);
  }

  async get(key: string) {
    return this.redis.get(key);
  }

  async del(key: string) {
    return this.redis.del(key);
  }

  async exists(key: string) {
    return this.redis.exists(key);
  }

  // add a value to a list
  async lpush(
    key: string,
    value: string,
    ttl?: number,
  ): Promise<number> {
    const pipeline = this.redis.pipeline();

    pipeline.lpush(key, value);

    if (ttl !== undefined && ttl > 0) {
      pipeline.expire(key, ttl);
    }

    const results = await pipeline.exec();

    if (!results) {
      throw new Error('Redis pipeline execution failed');
    }

    const [pushResult] = results;

    const [pushError, length] = pushResult;

    if (pushError) {
      throw pushError;
    }

    return length as number;
  }
  // get all items from a list
  async lrange(key: string) {
    return this.redis.lrange(key, 0, -1);
  }
}