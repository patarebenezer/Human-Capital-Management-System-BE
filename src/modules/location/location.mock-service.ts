import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Cache } from 'cache-manager';
import { SearchFilterDto } from './dto/search-filter.dto';
import { ILocationObject } from './interface/location.interface';

type ILocation = 'province' | 'regency' | 'district' | 'village';

@Injectable()
export class LocationMockService implements OnModuleInit {
  constructor(
    private readonly configService: ConfigService,
    @Inject(CACHE_MANAGER) private readonly cacheManager: Cache,
  ) {}

  async onModuleInit() {
    if (this.configService.get<string>('NODE_ENV') === 'production') {
      const locations: ILocation[] = [
        'province',
        'regency',
        'district',
        'village',
      ];

      for (const location of locations) {
        try {
          const value = await this.fetchData(location);
          await this.cacheManager.set(location, value);
        } catch (error) {
          console.log(`can not get data [location - ${location}]`);
        }
      }
    }
  }

  async fetchData(location: ILocation) {
    return [
      {
        regency_id: '00102',
        name: 'PEKANBARU',
        parent_id: '00002',
        id: 4849,
      },
      {
        regency_id: '4850',
        name: 'MEDAN',
        parent_id: '00002',
      },
    ];
  }

  async getAll(location: ILocation, filter: SearchFilterDto) {
    let value: ILocationObject[];
    try {
      value = await this.cacheManager.get(location);
    } catch (error) {
      console.log('error cache', error);
    }
    if (!value) {
      value = await this.fetchData(location);
      await this.cacheManager.set(location, value);
    }

    if (filter.search) {
      value = this.searchILike(value, filter.search);
    }

    if (filter.parent_code) {
      value = value.filter((data) => data.parent_id === filter.parent_code);
    }
    return value.slice(0, 200);
  }

  searchILike(array: ILocationObject[], searchTerm: string) {
    const lowerCaseSearchTerm = searchTerm?.toLowerCase();
    return array.filter((obj) => {
      return obj.name?.toLowerCase().includes(lowerCaseSearchTerm);
    });
  }
}
