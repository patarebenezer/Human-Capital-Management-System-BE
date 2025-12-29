import { CacheModule } from '@nestjs/cache-manager';
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmPostgreSQLTestingModule } from 'src/config/database.config';
import { OptionalPaginationParamsDto } from 'src/shared/dto/pagination.dto';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { CacheService } from 'src/shared/services/cache/cache.service';
import { CreateLookupDto } from './dto/create-lookup.dto';
import { FindAllLookupDto } from './dto/find-lookup.dto';
import { UpdateLookupDto } from './dto/update-lookup.dto';
import { Lookup } from './entities/lookup.entity';
import { LookupRepository } from './lookup.repository';
import { LookupService, ValidateLookup } from './lookup.service';

describe('LookupService', () => {
  let service: LookupService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        CacheModule.register(),
        ...TypeOrmPostgreSQLTestingModule([Lookup]),
      ],
      providers: [
        LookupService,
        LookupRepository,
        ValidateLookup,
        CacheService,
      ],
    }).compile();

    service = module.get<LookupService>(LookupService);
  });

  afterEach(async () => {
    jest.clearAllMocks();
  });

  const body: CreateLookupDto = {
    name: 'test service jest',
    value: 'test service jest',
    label: 'test service jest',
    sort: 1,
  };

  const updatedBody: UpdateLookupDto = {
    name: 'test service jest update',
    value: 'test service jest update',
    label: 'test service jest update',
    sort: 2,
  };

  const agata: AgataHeaders = {
    reqId: '',
    branchId: '00042',
    clientId: '40000',
    roleId: 'STF',
    userId: 'P12345',
  };

  const params = {
    name: body.name,
    label: body.label,
    value: body.value,
    sort: body.sort,
  };

  const paramsUpdate = {
    name: updatedBody.name,
    label: updatedBody.label,
    value: updatedBody.value,
    sort: updatedBody.sort,
  };

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should be created', async () => {
    const result = await service.create(body, agata);
    expect(result).toBe('success');
    expect(result).toBeTruthy();
  });

  it('should be find all lookup', async () => {
    const result = await service.findAll(
      {} as FindAllLookupDto,
      {} as OptionalPaginationParamsDto,
    );

    expect(result).toBeTruthy();
    expect(result).toBeInstanceOf(Array);
  });

  it('should be find all lookup with cache', async () => {
    await service.findAll(
      {} as FindAllLookupDto,
      {} as OptionalPaginationParamsDto,
    );

    const result = await service.findAll(
      {} as FindAllLookupDto,
      {} as OptionalPaginationParamsDto,
    );

    expect(result).toBeTruthy();
    expect(result).toBeInstanceOf(Array);
  });

  it('should be find all lookup with pagination', async () => {
    const result: any = await service.findAll(
      {} as FindAllLookupDto,
      {
        page: 1,
        limit: 10,
      } as OptionalPaginationParamsDto,
    );

    expect(result).toBeTruthy();
    expect(result.items).toBeInstanceOf(Array);
    expect(result.meta).toBeDefined();
  });

  it('should be find one lookup', async () => {
    const result = await service.findOne(params);

    expect(result).toBeTruthy();
    expect(result).toBeInstanceOf(Lookup);
  });

  it('should be find one lookup with cache', async () => {
    const result = await service.findOne(params);

    expect(result).toBeTruthy();
    expect(result).toBeInstanceOf(Lookup);
  });

  it('should be update lookup', async () => {
    const result = await service.update(params, updatedBody, agata);

    expect(result).toBeTruthy();
    expect(result).toBe('success update');
  });

  it('should be delete lookup', async () => {
    const result = await service.remove(paramsUpdate);

    expect(result).toBeTruthy();
    expect(result).toBe('success delete');
  });
});
