import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { Cache } from 'cache-manager';
import { Response } from 'src/shared/interceptors/response.interceptor';
import { responseMessage } from 'src/shared/utils/constant';
import { ErrorException } from 'src/shared/utils/custom.exceptions';
import { SearchFilterDto } from './dto/search-filter.dto';
import { ILocationObject } from './interface/location.interface';

type ILocation = 'province' | 'regency' | 'district' | 'village';

@Injectable()
export class LocationService implements OnModuleInit {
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
          console.log(`Logging error location: ${error}`);
        }
      }
    }
  }

  async fetchData(location: ILocation) {
    try {
      const url =
        this.configService.get<string>('LOCATION_URL') +
        `/location/${location}/all`;
      const response = await axios.get<Response<any>>(url, {
        auth: {
          username: this.configService.get<string>(
            'BASIC_AUTH_USERNAME_LOCATION',
          ),
          password: this.configService.get<string>(
            'BASIC_AUTH_PASSWORD_LOCATION',
          ),
        },
      });

      switch (location) {
        case 'province':
          return response?.data?.data.provinces.province;

        case 'district':
          return response?.data?.data.districts.district;

        case 'regency':
          return response?.data?.data.regencies.regency;

        case 'village':
          return response?.data?.data.villages.village;
      }
    } catch (error) {
      console.error(`Error fetching data for location ${location}:`, error);
      throw new ErrorException(responseMessage.INTERNAL_SERVER_ERROR);
    }
  }

  async getAll(location: ILocation, filter: SearchFilterDto) {
    let value: ILocationObject[];
    value = await this.cacheManager.get(location);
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
