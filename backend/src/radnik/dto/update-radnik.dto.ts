import { IsString, IsNumber, IsOptional } from 'class-validator';

export class UpdateRadnikDto {
  @IsOptional()
  @IsNumber()
  sifra?: number;

  @IsOptional()
  @IsString()
  ime?: string;

  @IsOptional()
  @IsString()
  prezime?: string;

  @IsOptional()
  @IsString()
  jmbg?: string;

  @IsOptional()
  @IsString()
  adresa?: string;

  @IsOptional()
  @IsString()
  ziroRacun?: string;

  @IsOptional()
  @IsNumber()
  opstinaPrebivalistaId?: number;

  @IsOptional()
  @IsNumber()
  strucnaSpremaId?: number;

  @IsOptional()
  @IsNumber()
  radnoMjestoId?: number;

  @IsOptional()
  @IsNumber()
  bankaId?: number;
}