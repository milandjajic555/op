import { Injectable, BadRequestException } from '@nestjs/common';
import { CreateRadnikDto } from './dto/create-radnik.dto';
import { UpdateRadnikDto } from './dto/update-radnik.dto'; // Uvjerite se da imate importovan DTO
import { radnik, istorijaUgovoraORadu, opstina, strucnaSprema, radnoMjesto, banke } from '../db/schema';
import { eq, desc, and, max } from 'drizzle-orm';

@Injectable()
export class RadnikService {
  async createRadnikWithContract(dto: CreateRadnikDto, tenantDb: any) {
    return await tenantDb.transaction(async (tx: any) => {
      // 1. Upis radnika
      const [newRadnik] = await tx
        .insert(radnik)
        .values({
          sifra: dto.sifra,                    
          jmbg: dto.jmbg,
          ime: dto.ime,
          prezime: dto.prezime,
          imeRoditelja: dto.imeRoditelja,
          adresa: dto.adresa,
          ziroRacun: dto.ziroRacun,
          bankaId: dto.bankaId,
          opstinaPrebivalistaId: dto.opstinaPrebivalistaId,
          strucnaSpremaId: dto.strucnaSpremaId,
        })
        .returning();

      // 2. Upis ugovora u istoriju
      const [newUgovor] = await tx
        .insert(istorijaUgovoraORadu)
        .values({
          radnikId: newRadnik.id,
          radnoMjestoId: dto.radnoMjestoId,
          brojUgovora: dto.brojUgovora,
          vrstaUgovora: dto.vrstaUgovora,
          datumPocetka: dto.vaziOd,
          ugovorenaBrutoPlata: dto.ugovorenaBrutoPlata.toString(), 
          imaTopliObrok: (dto.topliObrokDnevno ?? 0) > 0,
          iznosPrevoza: (dto.naknadaZaPrevoz ?? 0).toString(),
        })
        .returning();

      return { radnik: newRadnik, ugovor: newUgovor };
    });
  }

  async getAllRadnici(tenantDb: any) {
    const zadnjiUgovorSubquery = tenantDb.$with('zadnji_ugovor').as(
      tenantDb
        .select({
          radnikId: istorijaUgovoraORadu.radnikId,
          maxId: max(istorijaUgovoraORadu.id).as('max_id'),
        })
        .from(istorijaUgovoraORadu)
        .groupBy(istorijaUgovoraORadu.radnikId)
    );

    return await tenantDb
      .with(zadnjiUgovorSubquery)
      .select({
        id: radnik.id,
        sifra: radnik.sifra,                        
        ime: radnik.ime,
        prezime: radnik.prezime,
        imeRoditelja: radnik.imeRoditelja,
        jmbg: radnik.jmbg,
        adresa: radnik.adresa,
        ziroRacun: radnik.ziroRacun,
        aktivan: radnik.aktivan,
        // Dodali smo i ID-jeve da frontend lakše prepozna selektovane vrijednosti ako zatreba
        opstinaPrebivalistaId: radnik.opstinaPrebivalistaId,
        opstinaPrebivalistaNaziv: opstina.naziv,
        strucnaSpremaId: radnik.strucnaSpremaId,
        strucnaSpremaNaziv: strucnaSprema.naziv,
        bankaId: radnik.bankaId,
        bankaNaziv: banke.naziv,
        radnoMjestoNaziv: radnoMjesto.naziv,
      })
      .from(radnik)
      .leftJoin(opstina, eq(radnik.opstinaPrebivalistaId, opstina.id))
      .leftJoin(strucnaSprema, eq(radnik.strucnaSpremaId, strucnaSprema.id))
      .leftJoin(banke, eq(radnik.bankaId, banke.id))
      .leftJoin(
        zadnjiUgovorSubquery,
        eq(radnik.id, zadnjiUgovorSubquery.radnikId)
      )
      .leftJoin(
        istorijaUgovoraORadu,
        eq(zadnjiUgovorSubquery.maxId, istorijaUgovoraORadu.id)
      )
      .leftJoin(radnoMjesto, eq(istorijaUgovoraORadu.radnoMjestoId, radnoMjesto.id));
  }

  async updateRadnik(id: number, dto: any, tenantDb: any) {
    // Provjera da li DTO ima bilo kakva polja za izmjenu
    if (!dto || Object.keys(dto).length === 0) {
      throw new BadRequestException('Nema podataka za izmjenu');
    }

    const [updatedRadnik] = await tenantDb
      .update(radnik)
      .set({
        ...(dto.sifra !== undefined && { sifra: dto.sifra }),
        ...(dto.ime !== undefined && { ime: dto.ime }),
        ...(dto.prezime !== undefined && { prezime: dto.prezime }),
        ...(dto.jmbg !== undefined && { jmbg: dto.jmbg }),
        ...(dto.adresa !== undefined && { adresa: dto.adresa }),
        ...(dto.ziroRacun !== undefined && { ziroRacun: dto.ziroRacun }),
        ...(dto.opstinaPrebivalistaId !== undefined && { opstinaPrebivalistaId: dto.opstinaPrebivalistaId }),
        ...(dto.strucnaSpremaId !== undefined && { strucnaSpremaId: dto.strucnaSpremaId }),
        ...(dto.bankaId !== undefined && { bankaId: dto.bankaId }),
      })
      .where(eq(radnik.id, id))
      .returning();

    return updatedRadnik;
  }
}