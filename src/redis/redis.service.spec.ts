import { DeleteResult } from 'typeorm';
import { RedisService } from './redis.service';

const mockRedis = {
  get: jest.fn(),
  set: jest.fn(),
  del: jest.fn(),
  lpush: jest.fn(),
};

describe('RedisService', () => {
  let service: RedisService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new RedisService(mockRedis as any);
  });

  describe('getOrSet', () => {
    it('should return cached value if exists', async () => {
      const cachedData = { question: 'question' };
      mockRedis.get.mockResolvedValue(JSON.stringify(cachedData));

      const result = await service.getOrSet('test-key', 60, jest.fn());

      expect(mockRedis.get).toHaveBeenCalledWith('test-key');
      expect(result).toEqual(cachedData);
    });

    it('should fetch, cache and return data if not in cache', async () => {
      const data = { question: 'fetched' };
      mockRedis.get.mockResolvedValue(null);

      const fetchFunction = jest.fn().mockResolvedValue(data);

      const result = await service.getOrSet('test-key', 60, fetchFunction);

      expect(fetchFunction).toHaveBeenCalled();
      expect(mockRedis.set).toHaveBeenCalledWith(
        'test-key',
        JSON.stringify(data),
        'EX',
        60,
      );
      expect(result).toEqual(data);
    });
  });

  describe('update', () => {
    it('should call updateFn and cache the new value', async () => {
      const value = { updated: true };
      const updateFn = jest.fn().mockResolvedValue(value);

      const result = await service.update('key', value, 30, updateFn);

      expect(updateFn).toHaveBeenCalled();
      expect(mockRedis.set).toHaveBeenCalledWith(
        'key',
        JSON.stringify(value),
        'EX',
        30,
      );
      expect(result).toEqual(value);
    });

    it('should cache the new value without updateFn', async () => {
      const value = { updated: false };

      const result = await service.update('key', value, 20);

      expect(mockRedis.set).toHaveBeenCalledWith(
        'key',
        JSON.stringify(value),
        'EX',
        20,
      );
      expect(result).toEqual(value);
    });
  });

  describe('remove', () => {
    it('should delete from db and cache', async () => {
      const deleteFn = jest.fn().mockResolvedValue({} as DeleteResult);

      await service.remove('del-key', deleteFn);

      expect(deleteFn).toHaveBeenCalled();
      expect(mockRedis.del).toHaveBeenCalledWith('del-key');
    });
  });

  describe('push', () => {
    it('should push data to redis list', async () => {
      const data = { id: 1 };

      await service.push('queue-key', data);

      expect(mockRedis.lpush).toHaveBeenCalledWith(
        'queue-key',
        JSON.stringify(data),
      );
    });
  });
});
