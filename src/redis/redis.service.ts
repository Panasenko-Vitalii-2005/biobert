// cache.service.ts
import { Inject, Injectable } from '@nestjs/common';
import { Redis } from 'ioredis';
import { DeleteResult } from 'typeorm';

@Injectable()
export class RedisService {
  constructor(@Inject('REDIS_CLIENT') private readonly redis: Redis) {}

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
   * Updates the cache and database.
   *
   * @template T Return type
   * @param key Key inside cache
   * @param value New value to cache
   * @param ttlSeconds Cache lifetime in seconds
   * @param updateFn Optional function to update the database
   * @returns Promise with the updated value
   */
  async update<T>(
    key: string,
    value: T,
    ttlSeconds: number,
    updateFn?: () => Promise<T | null>
  ): Promise<T> {
    if (updateFn) {
      await updateFn();
    }

    await this.redis.set(key, JSON.stringify(value), 'EX', ttlSeconds);
    return value;
  }

  /**
   * Removes value from both cache and database using provided delete function.
   *
   * @param key Key inside cache
   * @param deleteFn Function that deletes from database
   * @returns Promise<void>
   */
  async remove(key: string, deleteFn: () => Promise<DeleteResult>): Promise<void> {
    await deleteFn();
    await this.redis.del(key);
  }

  /**
   * Pushes data to a queue
   * @param key Key inside cache
   * @param data Data to push to key queue
   * @returns Promise with data from the cache or from the source
   */
  async push(
    key: string,
    data: any
  ): Promise<void> {
    await this.redis.lpush(key, JSON.stringify(data));
  }

}
