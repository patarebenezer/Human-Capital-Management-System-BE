import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { OptionalPaginationParamsDto } from 'src/shared/dto/pagination.dto';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { CacheService } from 'src/shared/services/cache/cache.service';
import { serviceContext } from 'src/shared/utils/constant';
import { CreateLookupDto } from './dto/create-lookup.dto';
import { FindAllLookupDto, FindOneLookupDto } from './dto/find-lookup.dto';
import { UpdateLookupDto } from './dto/update-lookup.dto';
import { Lookup } from './entities/lookup.entity';
import { LookupRepository } from './lookup.repository';

@Injectable()
export class ValidateLookup {
  constructor(private readonly lookupRepository: LookupRepository) {}

  async validateNotExist(params: FindOneLookupDto | UpdateLookupDto) {
    const data = await this.lookupRepository.exists(params);
    if (!data) {
      throw new NotFoundException('Data not found');
    }
  }

  async validateDuplicate(params: Partial<CreateLookupDto>) {
    const data = await this.lookupRepository.exists(params);
    if (data) {
      throw new BadRequestException('Data duplicate');
    }
  }
}

@Injectable()
export class LookupService {
  constructor(
    private readonly lookupRepository: LookupRepository,
    private readonly validateLookup: ValidateLookup,
    private readonly cacheService: CacheService,
  ) {}

  private readonly context = serviceContext.lookup;

  async create(createLookup: CreateLookupDto, agata: AgataHeaders) {
    await this.validateLookup.validateDuplicate(createLookup);
    await this.lookupRepository.insert({
      ...createLookup,
      created_by: agata.userId,
      updated_by: agata.userId,
      created_client_id: agata.clientId,
      updated_client_id: agata.clientId,
    });

    this.cacheService.del(this.context);

    return 'success';
  }

  async findAll(
    params: FindAllLookupDto,
    pagination: OptionalPaginationParamsDto,
  ) {
    const cachedData = await this.cacheService.get(this.context, {
      ...pagination,
      params: params,
    });

    if (cachedData) {
      return cachedData;
    }

    const data = await this.lookupRepository.findAll(params, pagination);

    this.cacheService.set(
      this.context,
      { ...pagination, params: params },
      data,
    );

    return data;
  }

  async findOne(params: FindOneLookupDto) {
    await this.validateLookup.validateNotExist(params);

    const cachedData = await this.cacheService.get(this.context, {
      params,
    });

    if (cachedData) {
      return cachedData;
    }

    const data = await this.lookupRepository.findOne(params);

    this.cacheService.set(this.context, { params }, data);

    return data;
  }

  async update(
    params: FindOneLookupDto,
    updateLookupDto: UpdateLookupDto,
    agata: AgataHeaders,
  ) {
    await this.validateLookup.validateNotExist(params);

    this.cacheService.del(this.context);

    await this.lookupRepository.update(params, {
      ...updateLookupDto,
      updated_by: agata.userId,
      updated_client_id: agata.clientId,
    });

    return 'success update';
  }

  async remove(params: FindOneLookupDto) {
    await this.validateLookup.validateNotExist(params);

    this.cacheService.del(this.context);

    await this.lookupRepository.delete(params);

    return 'success delete';
  }

  async getLookupPHK() {
    const options = ['PHK_UNDUR_DIRI', 'PHK_SAKIT'];

    const data = (await this.findAll(
      { name: 'TIPE-PHK' },
      { page: 1, limit: 15 },
    )) as { items: Lookup[]; [key: string]: any };

    return data.items.filter((item) => options.includes(item.value));
  }
}
