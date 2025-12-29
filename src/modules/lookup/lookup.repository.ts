import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { paginate } from 'nestjs-typeorm-paginate';
import { OptionalPaginationParamsDto } from 'src/shared/dto/pagination.dto';
import { FindOptionsWhere, ILike, Repository } from 'typeorm';
import { FindAllLookupDto, FindOneLookupDto } from './dto/find-lookup.dto';
import { UpdateLookupDto } from './dto/update-lookup.dto';
import { Lookup } from './entities/lookup.entity';

@Injectable()
export class LookupRepository {
  constructor(
    @InjectRepository(Lookup)
    private readonly focusStrategyRepository: Repository<Lookup>,
  ) {}

  private getWhereOptions(params: FindAllLookupDto): FindOptionsWhere<Lookup> {
    const where: FindOptionsWhere<Lookup> = {};

    if (params.name) {
      where.name = ILike(`%${params.name}%`);
    }

    if (params.label) {
      where.label = ILike(`%${params.label}%`);
    }

    if (params.value) {
      where.value = ILike(`%${params.value}%`);
    }

    if (params.sort) {
      where.sort = params.sort;
    }

    return where;
  }

  private getExistWhereOptions(
    params: FindAllLookupDto | UpdateLookupDto,
  ): FindOptionsWhere<Lookup> {
    const where: FindOptionsWhere<Lookup> = {};

    if (params.name) {
      where.name = params.name;
    }

    if (params.label) {
      where.label = params.label;
    }

    if (params.value) {
      where.value = params.value;
    }

    if (params.sort) {
      where.sort = params.sort;
    }

    return where;
  }

  async insert(focusStrategy: Partial<Lookup>) {
    return await this.focusStrategyRepository.insert(focusStrategy);
  }

  async findAll(
    params: FindAllLookupDto,
    pagination: OptionalPaginationParamsDto,
  ) {
    const where: FindOptionsWhere<Lookup> = this.getWhereOptions(params);

    if (pagination.page && pagination.limit) {
      return await paginate<Lookup>(
        this.focusStrategyRepository,
        {
          page: pagination.page,
          limit: pagination.limit,
        },
        {
          where,
        },
      );
    } else {
      return await this.focusStrategyRepository.find({
        where,
      });
    }
  }

  async findOne(params: FindOneLookupDto) {
    return await this.focusStrategyRepository.findOneBy({ ...params });
  }

  async exists(params: FindAllLookupDto | UpdateLookupDto) {
    const where: FindOptionsWhere<Lookup> = this.getExistWhereOptions(
      params as FindAllLookupDto,
    );
    return await this.focusStrategyRepository.existsBy({ ...where });
  }

  async update(params: FindOneLookupDto, focusStrategy: Partial<Lookup>) {
    return await this.focusStrategyRepository.update(params, focusStrategy);
  }

  async delete(params: FindOneLookupDto) {
    return await this.focusStrategyRepository.delete(params);
  }
}
