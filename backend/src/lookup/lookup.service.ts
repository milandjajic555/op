import { Injectable, BadRequestException } from '@nestjs/common';
import { banke, opstina, strucnaSprema, radnoMjesto, vrsteRada } from '../db/schema'; // Prilagodite putanje
import { eq } from 'drizzle-orm';

@Injectable()
export class LookupService {
  private getTable(tableKey: string) {
    switch (tableKey) {
      case 'banke': return banke;
      case 'opstina':
      case 'opstine': return opstina;
      case 'strucnaSprema': return strucnaSprema;
      case 'radnoMjesto':
      case 'radnaMjesta': return radnoMjesto;
      case 'vrsteRada': return vrsteRada;
      default: throw new BadRequestException(`Nepoznat šifrarnik: ${tableKey}`);
    }
  }

  async getAll(tableKey: string, db: any) {
    const table = this.getTable(tableKey);
    return await db.select().from(table);
  }

  async create(dto: any, db: any) {
    const table = this.getTable(dto.tableKey);
    const { tableKey, id, ...insertData } = dto;

    // Očistimo undefined/prazne vrijednosti, ali NE diramo 'sifra' ako je tu
    Object.keys(insertData).forEach(
      (key) => {
        if (key !== 'sifra' && (insertData[key] === undefined || insertData[key] === '')) {
          delete insertData[key];
        }
      }
    );

    return await db.insert(table).values(insertData).returning();
  }

  async update(tableKey: string, id: number, dto: any, db: any) {
    const table = this.getTable(tableKey);
    const { tableKey: _, id: __, ...updateData } = dto;

    Object.keys(updateData).forEach(
      (key) => (updateData[key] === undefined || updateData[key] === '') && delete updateData[key]
    );

    return await db.update(table).set(updateData).where(eq(table.id, id)).returning();
  }

  async remove(tableKey: string, id: number, db: any) {
    const table = this.getTable(tableKey);
    return await db.delete(table).where(eq(table.id, id)).returning();
  }
}