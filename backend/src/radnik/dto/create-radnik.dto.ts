import { IsString, IsNotEmpty, IsOptional, IsNumber, IsDateString } from 'class-validator';

export class CreateRadnikDto {
  // Šifra radnika
  @IsNumber()
  @IsNotEmpty()
  sifra!: number;

  // Matični podaci
  @IsString()
  @IsNotEmpty()
  jmbg!: string;

  @IsString()
  @IsNotEmpty()
  ime!: string;

  @IsString()
  @IsNotEmpty()
  prezime!: string;

  @IsString()
  @IsOptional()
  imeRoditelja?: string;
  
  @IsString()
  @IsOptional()
  adresa?: string;

  @IsString()
  @IsOptional()
  ziroRacun?: string;
  
  @IsNumber()
  @IsNotEmpty()
  opstinaPrebivalistaId!: number;

  @IsNumber()
  @IsNotEmpty()
  strucnaSpremaId!: number;

  @IsNumber()
  @IsNotEmpty()
  radnoMjestoId!: number;

  @IsNumber()
  @IsOptional()
  bankaId?: number;

  @IsNumber()
  @IsOptional()
  stazGodineVanFirme?: number;

  @IsNumber()
  @IsOptional()
  stazMjeseciVanFirme?: number;

  @IsNumber()
  @IsOptional()
  stazDaniVanFirme?: number;

  // Ugovor
  @IsString()
  @IsNotEmpty()
  brojUgovora!: string;

  @IsString()
  @IsNotEmpty()
  vrstaUgovora!: string;

  @IsNumber()
  ugovorenaBrutoPlata!: number;

  @IsNumber()
  @IsOptional()
  topliObrokDnevno?: number;

  @IsNumber()
  @IsOptional()
  naknadaZaPrevoz?: number;

  @IsDateString()
  vaziOd!: string;
}