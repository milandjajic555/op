'use server';

import { revalidatePath } from 'next/cache';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

function parseOptionalInt(val: any): number | null {
  if (!val || val === '' || val === 'null' || val === 'undefined') return null;
  const parsed = parseInt(val.toString(), 10);
  return isNaN(parsed) ? null : parsed;
}

function parseOptionalFloat(val: any): number | null {
  if (!val || val === '' || val === 'null' || val === 'undefined') return null;
  const parsed = parseFloat(val.toString());
  return isNaN(parsed) ? null : parsed;
}

// Dodata pomoćna funkcija za opcione datume
function parseOptionalDate(val: any): string | null {
  if (!val || val === '' || val === 'null' || val === 'undefined') return null;
  return val.toString().trim();
}

export async function createRadnikAction(dbName: string, formData: FormData) {
  // 1. Parsiranje i validacija šifre radnika (obavezno polje)
  const sifraRaw = formData.get('sifra');
  const sifra = parseOptionalInt(sifraRaw);

  if (sifra === null) {
    throw new Error('Šifra radnika je obavezna i mora biti broj!');
  }

  const radnoMjestoId = parseOptionalInt(formData.get('radnoMjestoId'));

  // Validacija obaveznog radnog mjesta
  if (!radnoMjestoId) {
    throw new Error('Morate izabrati Radno Mjesto za radnika!');
  }

  // 2. Kreiranje payloada sa svim matičnim podacima, šifrarnicima, stažom i ugovorom
  const payload = {
    sifra: sifra,

    // Matični podaci
    jmbg: formData.get('jmbg')?.toString().trim() || '',
    ime: formData.get('ime')?.toString().trim() || '',
    prezime: formData.get('prezime')?.toString().trim() || '',
    imeRoditelja: formData.get('imeRoditelja')?.toString().trim() || null,

    adresa: formData.get('adresa')?.toString().trim() || null,
    ziroRacun: formData.get('ziroRacun')?.toString().trim() || null,

    // Šifrarnici (Relacije)
    bankaId: parseOptionalInt(formData.get('bankaId')),
    opstinaPrebivalistaId: parseOptionalInt(formData.get('opstinaPrebivalistaId')),
    strucnaSpremaId: parseOptionalInt(formData.get('strucnaSpremaId')),
    radnoMjestoId: radnoMjestoId,

    // Prethodni staž
    stazGodineVanFirme: parseOptionalInt(formData.get('stazGodineVanFirme')) ?? 0,
    stazMjeseciVanFirme: parseOptionalInt(formData.get('stazMjeseciVanFirme')) ?? 0,
    stazDaniVanFirme: parseOptionalInt(formData.get('stazDaniVanFirme')) ?? 0,

    // Početni ugovor
    brojUgovora: formData.get('brojUgovora')?.toString().trim() || '',
    vrstaUgovora: formData.get('vrstaUgovora')?.toString() || 'NEODREDJENO',
    ugovorenaBrutoPlata: parseOptionalFloat(formData.get('ugovorenaBrutoPlata')) ?? 0,
    topliObrokDnevno: parseOptionalFloat(formData.get('topliObrokDnevno')) ?? 0,
    naknadaZaPrevoz: parseOptionalFloat(formData.get('naknadaZaPrevoz')) ?? 0,
    vaziOd: formData.get('vaziOd')?.toString() || new Date().toISOString().split('T')[0],
  };

  // 3. Slanje zahtjeva na NestJS backend sa tenant zaglavljem
  const res = await fetch(`${API_URL}/api/radnici`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-tenant-db': dbName,
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => null);
    throw new Error(errorData?.message || 'Greška pri unosu radnika.');
  }

  revalidatePath(`/${dbName}/radnici`);
  return { success: true };
}