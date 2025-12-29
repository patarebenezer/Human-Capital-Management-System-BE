import { Controller, Get, Query } from '@nestjs/common';
import { ApiBasicAuth, ApiTags } from '@nestjs/swagger';
import { SearchFilterDto } from './dto/search-filter.dto';
import { LocationService } from './location.service';

@ApiTags('Location')
@ApiBasicAuth()
@Controller({
  version: '1',
  path: 'location',
})
export class LocationController {
  constructor(private readonly locationService: LocationService) {}

  @Get('province')
  async getAllLocationProvince(@Query() filter: SearchFilterDto) {
    return await this.locationService.getAll('province', filter);
  }

  @Get('regency')
  async getAllLocationRegency(@Query() filter: SearchFilterDto) {
    return await this.locationService.getAll('regency', filter);
  }

  @Get('district')
  async getAllLocationDistrict(@Query() filter: SearchFilterDto) {
    return await this.locationService.getAll('district', filter);
  }

  @Get('village')
  async getAllLocationVillage(@Query() filter: SearchFilterDto) {
    return await this.locationService.getAll('village', filter);
  }
}
