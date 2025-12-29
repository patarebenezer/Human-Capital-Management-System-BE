import { CacheModule } from '@nestjs/cache-manager';
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmPostgreSQLTestingModule } from 'src/config/database.config';
import { OptionalPaginationParamsDto } from 'src/shared/dto/pagination.dto';
import { AgataHeaders } from 'src/shared/interface/agata.interface';
import { CacheService } from 'src/shared/services/cache/cache.service';
import { CreateLookupDto } from './dto/create-lookup.dto';
import { FindOneLookupDto } from './dto/find-lookup.dto';
import { UpdateLookupDto } from './dto/update-lookup.dto';
import { Lookup } from './entities/lookup.entity';
import { LookupController } from './lookup.controller';
import { LookupRepository } from './lookup.repository';
import { LookupService, ValidateLookup } from './lookup.service';

describe('LookupController', () => {
  let controller: LookupController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [
        CacheModule.register(),
        ...TypeOrmPostgreSQLTestingModule([Lookup]),
      ],
      controllers: [LookupController],
      providers: [
        LookupService,
        LookupRepository,
        ValidateLookup,
        CacheService,
      ],
    }).compile();

    controller = module.get<LookupController>(LookupController);
  });

  afterEach(async () => {
    jest.clearAllMocks();
  });

  const body: CreateLookupDto = {
    name: 'test jest',
    value: 'test jest',
    label: 'test jest',
    sort: 1,
  };

  const updatedBody: UpdateLookupDto = {
    name: 'test jest update',
    value: 'test jest update',
    label: 'test jest update',
    sort: 2,
  };

  const agata: AgataHeaders = {
    reqId: '',
    branchId: '00042',
    clientId: '40000',
    roleId: 'STF',
    userId: 'P12345',
  };

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should be created', async () => {
    const result = await controller.create(body, agata);
    expect(result).toBe('success');
    expect(result).toBeTruthy();
  });

  it('should be find all lookup', async () => {
    const result = await controller.findAll({} as OptionalPaginationParamsDto, {
      name: null,
      label: null,
      value: null,
      sort: null,
    });

    expect(result).toBeTruthy();
    expect(result).toBeInstanceOf(Array);
  });

  it('should be find all lookup with cache', async () => {
    await await controller.findAll({} as OptionalPaginationParamsDto, {
      name: null,
      label: null,
      value: null,
      sort: null,
    });

    const result = await await controller.findAll(
      {} as OptionalPaginationParamsDto,
      {
        name: null,
        label: null,
        value: null,
        sort: null,
      },
    );

    expect(result).toBeTruthy();
    expect(result).toBeInstanceOf(Array);
  });

  it('should be find all lookup with pagination', async () => {
    const result: any = await controller.findAll(
      { page: 1, limit: 10 } as OptionalPaginationParamsDto,
      {
        name: null,
        label: null,
        value: null,
        sort: null,
      },
    );

    expect(result).toBeTruthy();
    expect(result.items).toBeInstanceOf(Array);
    expect(result.meta).toBeDefined();
  });

  it('should be find one lookup', async () => {
    const result = await controller.findOne({
      name: body.name,
      label: body.label,
      value: body.value,
      sort: body.sort,
    });

    expect(result).toBeTruthy();
    expect(result).toBeInstanceOf(Lookup);
  });

  it('should be find one lookup with cache', async () => {
    const result = await controller.findOne({
      name: body.name,
      label: body.label,
      value: body.value,
      sort: body.sort,
    });

    expect(result).toBeTruthy();
    expect(result).toBeInstanceOf(Lookup);
  });

  it('should be update lookup', async () => {
    const result = await controller.update(
      {
        name: body.name,
        label: body.label,
        value: body.value,
        sort: body.sort,
      } as FindOneLookupDto,
      updatedBody,
      agata,
    );

    expect(result).toBeTruthy();
    expect(result).toBe('success update');
  });

  it('should be delete lookup', async () => {
    const result = await controller.remove({
      name: updatedBody.name,
      label: updatedBody.label,
      value: updatedBody.value,
      sort: updatedBody.sort,
    });

    expect(result).toBeTruthy();
    expect(result).toBe('success delete');
  });
});
