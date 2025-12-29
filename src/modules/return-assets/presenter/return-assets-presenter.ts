import { ReturnAssetsDetailDto } from '../dto/return-assets-detail.dto';

export class AssetsPresenter {
  model?: string;
  specification?: string;
  serial_number?: string;
  asset_type?: string;
  status?: string;
  returned_date?: string;
  short_nik?: string;

  static mapToAssetsPresenter(
    returnAssetsDtos: ReturnAssetsDetailDto[],
  ): AssetsPresenter[] {
    return returnAssetsDtos.map((dto) => ({
      model: dto.model,
      specification: dto.specification,
      serial_number: dto.serialNumber,
      asset_type: dto.AssetType,
      status: dto.status,
      return_date: dto.returnedDate,
    }));
  }

  static mapToAssetsDetailPresenter(
    returnAssetsDto: ReturnAssetsDetailDto,
  ): AssetsPresenter {
    return {
      model: returnAssetsDto.model,
      specification: returnAssetsDto.specification,
      serial_number: returnAssetsDto.serialNumber,
      asset_type: returnAssetsDto.AssetType,
      status: returnAssetsDto.status,
      returned_date: returnAssetsDto.returnedDate,
    };
  }
}
