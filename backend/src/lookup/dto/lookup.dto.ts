import { IsString, IsNotEmpty, IsOptional, IsNumber } from 'class-validator';

export class CreateLookupItemDto {
  @IsString()
  @IsNotEmpty()
  tableKey!: 'banke' | 'opstina' | 'strucnaSprema' | 'radnoMjesto' | 'vrsteRada';

  @IsString()
  @IsNotEmpty()
  naziv!: string;

  @IsString()
  @IsOptional()
  sifra?: string;

  @IsString()
  @IsOptional()
  kod?: string;

  @IsString()
  @IsOptional()
  swift?: string;

  @IsNumber()
  @IsOptional()
  stepen?: number;

  @IsNumber()
  @IsOptional()
  koeficijent?: number;

  @IsNumber()
  @IsOptional()
  procenatIsplate?: number;
  
  @IsNumber()
  @IsOptional()
  stopaPoreza?: number;

  @IsString()
  @IsOptional()
  opis?: string;
}