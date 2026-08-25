import {
  pgTable,
  serial,
  varchar,
  text,
  decimal,
  date,
  boolean,
  integer,
  timestamp,
  pgEnum,
} from 'drizzle-orm/pg-core';

// ==========================================
// 0. ENUMI (DEFINICIJE TIPOVA)
// ==========================================

export const tipPlateEnum = pgEnum('tip_plate', ['BRUTO', 'NETO']);

export const tipObrazcaiEnum = pgEnum('tip_obrazca', [
  'PROCENAT_NETO',
  'PROCENAT_BRUTO',
  'FIKSNI_IZNOS',
]);

export const statusObracunaEnum = pgEnum('status_obracuna', [
  'NACRT',
  'ZAKLJUČENO',
  'ISPLAĆENO',
]);

// ==========================================
// 1. FIRMA I ŠIFRARNICI
// ==========================================

export const banke = pgTable('banke', {
  id: serial('id').primaryKey(),
  naziv: varchar('naziv', { length: 150 }).notNull(),
  ziroRacun: varchar('ziro_racun', { length: 20 }),
  aktivna: boolean('aktivna').default(true),
});

export const podaciOFirmi = pgTable('podaci_o_firmi', {
  id: serial('id').primaryKey(),
  naziv: varchar('naziv', { length: 255 }).notNull(),
  jib: varchar('jib', { length: 13 }).notNull().unique(),
  pib: varchar('pib', { length: 12 }),
  adresa: varchar('adresa', { length: 255 }),
  grad: varchar('grad', { length: 100 }),
  ziroRacun: varchar('ziro_racun', { length: 20 }),
  bankaId: integer('banka_id').references(() => banke.id),
  odgovornoLice: varchar('odgovorno_lice', { length: 150 }),
  telefon: varchar('telefon', { length: 50 }),
  email: varchar('email', { length: 100 }),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Stručna sprema (Optimizovano: Ako je iznos 0.00 nema oslobođenja, inače važi navedeni iznos)
export const strucnaSprema = pgTable('strucna_sprema', {
  id: serial('id').primaryKey(),
  naziv: varchar('naziv', { length: 100 }).notNull(), // npr. VSS - Visoka stručna sprema
  stepen: varchar('stepen', { length: 10 }), // npr. VII/1, IV
  koeficijent: decimal('koeficijent', { precision: 5, scale: 2 }),
  
  // Poresko oslobođenje u KM (Default 50.00 KM, ako je 0.00 znači da nema oslobođenja)
  iznosPoreskogOslobodjenja: decimal('iznos_poreskog_oslobodjenja', { precision: 10, scale: 2 }).default('50.00').notNull(),
});

export const radnoMjesto = pgTable('radno_mjesto', {
  id: serial('id').primaryKey(),
  naziv: varchar('naziv', { length: 150 }).notNull(),
  sifra: varchar('sifra', { length: 20 }),
  opis: text('opis'),
  potrebnaStrucnaSpremaId: integer('potrebna_strucna_sprema_id').references(() => strucnaSprema.id),
});

export const opstina = pgTable('opstina', {
  id: serial('id').primaryKey(),
  naziv: varchar('naziv', { length: 100 }).notNull(),
  sifraOpstine: varchar('sifra_opstine', { length: 10 }), // Poreska šifra opštine za JUF/Poresku
  entitet: varchar('entitet', { length: 10 }).default('RS'),
});

export const vrsteRada = pgTable('vrste_rada', {
  id: serial('id').primaryKey(),
  sifra: varchar('sifra', { length: 20 }).notNull().unique(),
  naziv: varchar('naziv', { length: 150 }).notNull(),
  procenatIsplate: decimal('procenat_isplate', { precision: 5, scale: 2 }).default('100.00'),
  ulaziUSatnicu: boolean('ulazi_u_satnicu').default(true),
  jeOporezivo: boolean('je_oporezivo').default(true),
});

// ==========================================
// 2. RADNICI, EVIDENCIJA STAŽA I ISTORIJE
// ==========================================

export const radnik = pgTable('radnik', {
  id: serial('id').primaryKey(),
  sifra: integer('sifra').notNull(),
  jmbg: varchar('jmbg', { length: 13 }).notNull().unique(),
  ime: varchar('ime', { length: 100 }).notNull(),
  prezime: varchar('prezime', { length: 100 }).notNull(),
  imeRoditelja: varchar('imeRoditelja', { length: 100 }),
  datumRodenja: date('datum_rodenja'),
  
  // Trenutna adresa i prebivalište
  adresa: varchar('adresa', { length: 255 }),
  opstinaPrebivalistaId: integer('opstina_prebivalista_id').references(() => opstina.id).notNull(),
  
  // Trenutna stručna sprema
  strucnaSpremaId: integer('strucna_sprema_id').references(() => strucnaSprema.id).notNull(),
  
  // Račun radnika
  ziroRacun: varchar('ziro_racun', { length: 20 }),
  bankaId: integer('banka_id').references(() => banke.id),
  
  aktivan: boolean('aktivan').default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

// Evidencija staža (Prethodni ostvareni staž van firme)
export const stazRadnika = pgTable('staz_radnika', {
  id: serial('id').primaryKey(),
  radnikId: integer('radnik_id').references(() => radnik.id).notNull(),
  
  // Staž ostvaren kod drugih poslodavaca prije dolaska u firmu
  prethodniStazGodina: integer('prethodni_staz_godina').default(0).notNull(),
  prethodniStazMjeseci: integer('prethodni_staz_mjeseci').default(0).notNull(),
  prethodniStazDana: integer('prethodni_staz_dana').default(0).notNull(),
  
  // Datum početka rada u trenutnoj firmi (koristi se za automatsko sabiranje staža na dan obračuna)
  datumPocetkaRadaUFirmi: date('datum_pocetka_rada_u_firmi').notNull(),
  
  priznatBeneficiraniStaz: boolean('priznat_beneficirani_staz').default(false),
  napomena: text('napomena'),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// ISTORIJA UGOVORA O RADU (Ova tabela Pokriva: Istoriju Plata, Radnih Mjesta i Aneksa)
export const istorijaUgovoraORadu = pgTable('istorija_ugovora_o_radu', {
  id: serial('id').primaryKey(),
  radnikId: integer('radnik_id').references(() => radnik.id).notNull(),
  
  brojUgovora: varchar('broj_ugovora', { length: 50 }).notNull(), // Broj ugovora ili aneksa
  radnoMjestoId: integer('radno_mjesto_id').references(() => radnoMjesto.id).notNull(),
  
  datumPocetka: date('datum_pocetka').notNull(),
  datumZavrsetka: date('datum_zavrsetka'), // null ako je aktivan ugovor/aneks
  vrstaUgovora: varchar('vrsta_ugovora', { length: 50 }).notNull(), // Neodređeno, Određeno, Djelatnik...
  
  // Ugovorena plata (Predstavlja i istoriju plate kroz anekte)
  tipPlate: tipPlateEnum('tip_plate').default('BRUTO').notNull(),
  ugovorenaBrutoPlata: decimal('ugovorena_bruto_plata', { precision: 10, scale: 2 }).notNull(),
  ugovorenaNetoPlata: decimal('ugovorena_neto_plata', { precision: 10, scale: 2 }),
  
  imaTopliObrok: boolean('ima_topli_obrok').default(true),
  iznosPrevoza: decimal('iznos_prevoza', { precision: 10, scale: 2 }).default('0.00'),
  
  razlogPromjene: text('razlog_promjene'), // npr. "Promjena plate", "Premještaj na novo radno mjesto"
  aktivanUgovor: boolean('aktivan_ugovor').default(true),
});

// Istorija prebivališta radnika (Važno za usmjeravanje Poreza na dohodak opštinama u RS/BiH)
export const istorijaPrebivalista = pgTable('istorija_prebivalista', {
  id: serial('id').primaryKey(),
  radnikId: integer('radnik_id').references(() => radnik.id).notNull(),
  opstinaId: integer('opstina_id').references(() => opstina.id).notNull(),
  adresa: varchar('adresa', { length: 255 }),
  
  vaziOd: date('vazi_od').notNull(),
  vaziDo: date('vazi_do'), // null ako je trenutno važeće prebivalište
  createdAt: timestamp('created_at').defaultNow(),
});

// Istorija stručne spreme radnika (Kada radnik završi viši stepen obrazovanja tokom rada)
export const istorijaStrucneSpreme = pgTable('istorija_strucne_spreme', {
  id: serial('id').primaryKey(),
  radnikId: integer('radnik_id').references(() => radnik.id).notNull(),
  strucnaSpremaId: integer('strucna_sprema_id').references(() => strucnaSprema.id).notNull(),
  
  datumSticanja: date('datum_sticanja').notNull(),
  brojDiplome: varchar('broj_diplome', { length: 100 }),
  obrazovnaUstanova: varchar('obrazovna_ustanova', { length: 200 }),
  createdAt: timestamp('created_at').defaultNow(),
});

// ISTORIJA PORESKE KARTICE (Odbici za porez na dohodak)
export const istorijaPoreskeKartice = pgTable('istorija_poreske_kartice', {
  id: serial('id').primaryKey(),
  radnikId: integer('radnik_id').references(() => radnik.id).notNull(),
  
  brojPoreskeKartice: varchar('broj_poreske_kartice', { length: 50 }),
  brojIzdrzavanihClanova: integer('broj_izdrzavanih_clanova').default(0).notNull(),
  
  // Da li ima odbitak po osnovu kamate na stambeni kredit ili dodatnog osiguranja
  dodatniOdbitakMjesecno: decimal('dodatni_odbitak_mjesecno', { precision: 10, scale: 2 }).default('0.00'),
  invaliditet: boolean('invaliditet').default(false),
  
  vaziOd: date('vazi_od').notNull(),
  vaziDo: date('vazi_do'), // null ako je trenutno važeća kartica
  
  napomena: text('napomena'), // npr. "Prijava djeteta od 01.06.2026."
  createdAt: timestamp('created_at').defaultNow(),
});

// ==========================================
// 3. KONSTANTE I ZAKONSKI PARAMETRI (RS)
// ==========================================

export const konstante = pgTable('konstante', {
  id: serial('id').primaryKey(),
  vaziOd: date('vazi_od').notNull(),
  vaziDo: date('vazi_do'),
  
  stopaPio: decimal('stopa_pio', { precision: 5, scale: 2 }).notNull().default('18.50'),
  stopaZdravstvo: decimal('stopa_zdravstvo', { precision: 5, scale: 2 }).notNull().default('12.00'),
  stopaNezaposlenost: decimal('stopa_nezaposlenost', { precision: 5, scale: 2 }).notNull().default('0.60'),
  stopaDjecijaZastita: decimal('stopa_djecija_zastita', { precision: 5, scale: 2 }).notNull().default('1.70'),
  
  stopaPorezaNaDohodak: decimal('stopa_poreza_na_dohodak', { precision: 5, scale: 2 }).notNull().default('8.00'),
  
  licniOdbitakMjesecni: decimal('licni_odbitak_mjesecni', { precision: 10, scale: 2 }).notNull().default('1000.00'),
  odbitakZaClanove: decimal('odbitak_za_clanove', { precision: 10, scale: 2 }).notNull().default('300.00'),
  
  procenatMinulogRadaPoGodini: decimal('procenat_minulog_rada_po_godini', { precision: 5, scale: 2 }).notNull().default('0.30'),
  
  topliObrokDnevno: decimal('topli_obrok_dnevno', { precision: 10, scale: 2 }),
  najnizaPlataRS: decimal('najniza_plata_rs', { precision: 10, scale: 2 }).notNull(),
});

// ==========================================
// 4. EVIDENCIJA RADA (ŠIHTERICA)
// ==========================================

export const sihterica = pgTable('sihterica', {
  id: serial('id').primaryKey(),
  radnikId: integer('radnik_id').references(() => radnik.id).notNull(),
  godina: integer('godina').notNull(),
  mjesec: integer('mjesec').notNull(),
  datum: date('datum').notNull(),
  
  vrstaRadaId: integer('vrsta_rada_id').references(() => vrsteRada.id).notNull(),
  brojSati: decimal('broj_sati', { precision: 4, scale: 2 }).notNull().default('8.00'),
  
  napomena: text('napomena'),
});

// ==========================================
// 5. STIMULACIJE I OBUSTAVE
// ==========================================

export const stimulacija = pgTable('stimulacija', {
  id: serial('id').primaryKey(),
  naziv: varchar('naziv', { length: 100 }).notNull(),
  tipObrazca: tipObrazcaiEnum('tip_obrazca').default('FIKSNI_IZNOS').notNull(),
  podrazumevanaVrednost: decimal('podrazumevana_vrednost', { precision: 10, scale: 2 }),
  opis: text('opis'),
});

export const obustava = pgTable('obustava', {
  id: serial('id').primaryKey(),
  naziv: varchar('naziv', { length: 100 }).notNull(),
  tipObrazca: tipObrazcaiEnum('tip_obrazca').default('FIKSNI_IZNOS').notNull(),
  podrazumevanaVrednost: decimal('podrazumevana_vrednost', { precision: 10, scale: 2 }),
  primalac: varchar('primalac', { length: 150 }),
  brojRacunaPrimaoca: varchar('broj_racuna_primaoca', { length: 16 }),
});

export const istorijaStimulacija = pgTable('istorija_stimulacija', {
  id: serial('id').primaryKey(),
  radnikId: integer('radnik_id').references(() => radnik.id).notNull(),
  stimulacijaId: integer('stimulacija_id').references(() => stimulacija.id).notNull(),
  mjesec: integer('mjesec').notNull(),
  godina: integer('godina').notNull(),
  
  tipObrazca: tipObrazcaiEnum('tip_obrazca').notNull(),
  vrednost: decimal('vrednost', { precision: 10, scale: 2 }).notNull(),
  izracunatIznos: decimal('izracunat_iznos', { precision: 10, scale: 2 }),
});

export const istorijaObustava = pgTable('istorija_obustava', {
  id: serial('id').primaryKey(),
  radnikId: integer('radnik_id').references(() => radnik.id).notNull(),
  obustavaId: integer('obustava_id').references(() => obustava.id).notNull(),
  
  mjesec: integer('mjesec').notNull(),
  godina: integer('godina').notNull(),
  
  tipObrazca: tipObrazcaiEnum('tip_obrazca').notNull(),
  vrednost: decimal('vrednost', { precision: 10, scale: 2 }).notNull(),
  
  ukupnoRata: integer('ukupno_rata'),
  trenutnaRata: integer('trenutna_rata'),
  izracunatIznos: decimal('izracunat_iznos', { precision: 10, scale: 2 }),
});

// ==========================================
// 6. OBRAČUN PLATA
// ==========================================

export const obracunPlata = pgTable('obracun_plata', {
  id: serial('id').primaryKey(),
  mjesec: integer('mjesec').notNull(),
  godina: integer('godina').notNull(),
  konstanteId: integer('konstante_id').references(() => konstante.id).notNull(),
  
  fondSati: integer('fond_sati').notNull(),
  datumObracuna: date('datum_obracuna').notNull(),
  status: statusObracunaEnum('status').default('NACRT').notNull(),
  
  opis: varchar('opis', { length: 255 }),
});

export const isplatneListe = pgTable('isplatne_liste', {
  id: serial('id').primaryKey(),
  obracunPlataId: integer('obracun_plata_id').references(() => obracunPlata.id).notNull(),
  radnikId: integer('radnik_id').references(() => radnik.id).notNull(),
  ugovorId: integer('ugovor_id').references(() => istorijaUgovoraORadu.id).notNull(),
  opstinaPrebivalistaId: integer('opstina_prebivalista_id').references(() => opstina.id).notNull(), // Zamrznuto prebivalište u trenutku obračuna
  
  ostvareniSati: decimal('ostvareni_sati', { precision: 6, scale: 2 }).notNull(),
  satiBolovanja: decimal('sati_bolovanja', { precision: 6, scale: 2 }).default('0.00'),
  
  // Staž uračunat u ovaj konkretni obračun
  ukupnoGodinaStaza: integer('ukupno_godina_staza').notNull(),
  
  tipPlate: tipPlateEnum('tip_plate').default('BRUTO').notNull(),
  ugovorenaBrutoPlata: decimal('ugovorena_bruto_plata', { precision: 10, scale: 2 }).notNull(),
  
  brutoOsnovicaZaRad: decimal('bruto_osnovica_za_rad', { precision: 10, scale: 2 }).notNull(),
  iznosMinulogRada: decimal('iznos_minulog_rada', { precision: 10, scale: 2 }).default('0.00'),
  iznosBrutoStimulacija: decimal('iznos_bruto_stimulacija', { precision: 10, scale: 2 }).default('0.00'),
  
  ukupnaBrutoPlata: decimal('ukupna_bruto_plata', { precision: 10, scale: 2 }).notNull(),
  
  iznosPio: decimal('iznos_pio', { precision: 10, scale: 2 }).notNull(),
  iznosZdravstvo: decimal('iznos_zdravstvo', { precision: 10, scale: 2 }).notNull(),
  iznosNezaposlenost: decimal('iznos_nezaposlenost', { precision: 10, scale: 2 }).notNull(),
  iznosDjecijaZastita: decimal('iznos_djecija_zastita', { precision: 10, scale: 2 }).notNull(),
  ukupniDoprinosi: decimal('ukupni_doprinosi', { precision: 10, scale: 2 }).notNull(),
  
  netoPrijePoreza: decimal('neto_prije_poreza', { precision: 10, scale: 2 }).notNull(),
  
  // Poreske olakšice (Lični odbitak + Izdržvani članovi + Oslobođenje za stručnu spremu ako ga ima)
  licniOdbitak: decimal('licni_odbitak', { precision: 10, scale: 2 }).notNull(),
  oslobodjenjeStrucnaSprema: decimal('oslobodjenje_strucna_sprema', { precision: 10, scale: 2 }).default('0.00'),
  
  poreskaOsnovica: decimal('poreska_osnovica', { precision: 10, scale: 2 }).notNull(),
  iznosPorezaNaDohodak: decimal('iznos_poreza_na_dohodak', { precision: 10, scale: 2 }).notNull(),
  
  netoPlata: decimal('neto_plata', { precision: 10, scale: 2 }).notNull(),
  
  iznosNetoStimulacija: decimal('iznos_neto_stimulacija', { precision: 10, scale: 2 }).default('0.00'),
  iznosToplogObroka: decimal('iznos_toplog_obroka', { precision: 10, scale: 2 }).default('0.00'),
  iznosPrevoza: decimal('iznos_prevoza', { precision: 10, scale: 2 }).default('0.00'),
  
  ukupneObustave: decimal('ukupne_obustave', { precision: 10, scale: 2 }).default('0.00'),
  netoZaIsplatu: decimal('neto_za_isplatu', { precision: 10, scale: 2 }).notNull(),
});