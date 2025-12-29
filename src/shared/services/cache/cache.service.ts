import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable, OnApplicationShutdown } from '@nestjs/common';
import { Cache } from 'cache-manager';
import { config } from 'dotenv';
import { tryStringify } from 'src/shared/utils/stringify';

config();

@Injectable()
export class CacheService implements OnApplicationShutdown {
  constructor(
    @Inject(CACHE_MANAGER)
    private readonly cacheManager: Cache,
  ) {}
  onApplicationShutdown() {
    // @ts-ignore
    const client = this.cacheManager.store.getClient();
    client.quit();
  }

  private readonly prefixCache: string = String(process.env.SERVICE_CODE);

  private async getKeysRelations(key: string) {
    const keys: string[] = [];

    const addToKeys = async (pattern: string) => {
      const matchingKeys = await this.cacheManager.store.keys(pattern);
      keys.push(...matchingKeys);
    };

    await addToKeys(`${this.prefixCache}:${key}*`);

    return keys;
  }

  async setCahceSigleData(key: string, data: any = {}) {
    await this.cacheManager.set(`${this.prefixCache}.${key}`, data);
  }

  async set(
    context: string,
    key: { page?: number; limit?: number; params?: any } = {},
    data: any = {},
    ttl?: number,
  ) {
    const params = key.params ? tryStringify(key.params) : '{}';
    const page = key.page || 0;
    const limit = key.limit || 0;

    await this.cacheManager.set(
      `${this.prefixCache}:${context}:${page}:${limit}:${params}`,
      data,
      {
        ttl: ttl,
      } as any,
    );
  }

  async get(
    context: string,
    key: { page?: number; limit?: number; params?: any } = {},
  ) {
    const params = key.params ? tryStringify(key.params) : '{}';
    const page = key.page || 0;
    const limit = key.limit || 0;

    const cachedData = await this.cacheManager.get(
      `${this.prefixCache}:${context}:${page}:${limit}:${params}`,
    );

    return cachedData;
  }

  async del(context: string) {
    const keys: string[] = await this.getKeysRelations(context);

    await Promise.all(keys.map((k) => this.cacheManager.del(k)));
  }

  async deleteAll() {
    await this.cacheManager.reset();
  }
}
