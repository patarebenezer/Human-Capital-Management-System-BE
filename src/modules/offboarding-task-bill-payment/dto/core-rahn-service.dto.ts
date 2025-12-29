import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export class CoreRahnLoanBillDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  nomorKontrak: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  namaProduk: string;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  sisaPokok: number;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  sisaSewaModal: number;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  diskon: number;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  totalKewajiban: number;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  kodeCabang: string;
}
