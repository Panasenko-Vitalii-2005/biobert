// cache.service.ts
import { Injectable } from '@nestjs/common';
import { Redis } from 'ioredis';

@Injectable()
export class RedisService {
  constructor(private readonly redis: Redis) {}

  /**
   * Gets the value from the cache or, if missing, calls the passed function to load the data.
   * After retrieving - caches the result for the specified time.
   * @template T Return type
   * @param key Key inside cache
   * @param ttlSeconds Cache lifetime in seconds
   * @param fetchFunction A function that loads data (usually from the database)
   * @returns Promise with data from the cache or from the source
   */
  async getOrSet<T>(
    key: string,
    ttlSeconds: number,
    fetchFunction: () => Promise<T>,
  ): Promise<T> {
    const cached = await this.redis.get(key);
    if (cached) {
      return JSON.parse(cached);
    }

    const data = await fetchFunction();

    if (data) {
      await this.redis.set(key, JSON.stringify(data), 'EX', ttlSeconds);
    }

    return data;
  }

  /**
   * Deletes an object from the cache by key.
   *
   * @param key Cache key to delete
   * @returns Promise to terminate after deletion
   */
  async clear(key: string) {
    await this.redis.del(key);
  }
}
