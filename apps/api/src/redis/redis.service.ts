
import { Inject, Injectable } from '@nestjs/common';
import { Redis } from 'ioredis';
import { REDIS_CLIENT } from '@repo/redis';

@Injectable()
export class RedisService {
  private readonly DEFAULT_TTL = 600; // 10 minutes

  constructor(
    @Inject(REDIS_CLIENT)
    private readonly redis: Redis,
  ) {}

  /**
   * Validate TTL values.
   * null means no expiration.
   */
  private validateTTL(ttl: number | null): void {
    if (ttl !== null && (!Number.isInteger(ttl) || ttl <= 0)) {
      throw new Error('TTL must be a positive integer or null');
    }
  }

  // =========================
  // STRING OPERATIONS
  // =========================

  async set(
    key: string,
    value: string,
    ttl: number | null = this.DEFAULT_TTL,
  ): Promise<'OK'> {
    this.validateTTL(ttl);

    if (ttl === null) {
      return this.redis.set(key, value);
    }

    return this.redis.set(key, value, 'EX', ttl);
  }

  async get(key: string): Promise<string | null> {
    return this.redis.get(key);
  }

  async del(...keys: string[]): Promise<number> {
    if (keys.length === 0) return 0;

    return this.redis.del(...keys);
  }

  async exists(key: string): Promise<boolean> {
    const result = await this.redis.exists(key);
    return result === 1;
  }

  // =========================
  // JSON OPERATIONS
  // =========================

  async setJson<T>(
    key: string,
    value: T,
    ttl: number | null = this.DEFAULT_TTL,
  ): Promise<'OK'> {
    const serialized = JSON.stringify(value);

    if (serialized === undefined) {
      throw new Error('Value cannot be serialized to JSON');
    }

    return this.set(key, serialized, ttl);
  }

  async getJson<T>(key: string): Promise<T | null> {
    const value = await this.get(key);

    if (value === null) return null;

    try {
      return JSON.parse(value) as T;
    } catch (error) {
      if (error instanceof SyntaxError) {
        // Remove corrupted cache data.
        await this.del(key);
      }

      throw error;
    }
  }

  // =========================
  // LIST OPERATIONS
  // =========================

  async lpush(
    key: string,
    value: string,
    ttl?: number,
  ): Promise<number> {
    if (ttl !== undefined) {
      this.validateTTL(ttl);
    }

    const transaction = this.redis.multi();

    transaction.lpush(key, value);

    if (ttl !== undefined) {
      transaction.expire(key, ttl);
    }

    const results = await transaction.exec();

    if (!results) {
      throw new Error('Redis transaction execution failed');
    }

    // Check every command result.
    for (const [error] of results) {
      if (error) throw error;
    }

    const length = results[0][1];

    if (typeof length !== 'number') {
      throw new Error('Unexpected Redis LPUSH result');
    }

    return length;
  }

  async lrange(
    key: string,
    start = 0,
    stop = -1,
  ): Promise<string[]> {
    return this.redis.lrange(key, start, stop);
  }

  // =========================
  // EXPIRATION OPERATIONS
  // =========================

  async expire(key: string, ttl: number): Promise<boolean> {
    this.validateTTL(ttl);

    const result = await this.redis.expire(key, ttl);

    return result === 1;
  }

  async ttl(key: string): Promise<number> {
    return this.redis.ttl(key);
  }
}
