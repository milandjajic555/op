import { pgTable, serial, varchar, text, decimal, date, boolean, integer, timestamp, pgEnum } from 'drizzle-orm/pg-core';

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
  sifra: varchar('sifra', { length: 50 }),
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

export const strucnaSprema = pgTable('strucna_sprema', {
  id: serial('id').primaryKey(),
  sifra: varchar('sifra', { length: 50 }),
  naziv: varchar('naziv', { length: 100 }).notNull(),
  stepen: varchar('stepen', { length: 10 }),
  koeficijent: decimal('koeficijent', { precision: 5, scale: 2 }),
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
  sifraOpstine: varchar('sifra_opstine', { length: 10 }),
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
  imeRoditelja: varchar('ime_roditelja', { length: 100 }),
  datumRodenja: date('datum_rodenja'),

  adresa: varchar('adresa', { length: 255 }),
  opstinaPrebivalistaId: integer('opstina_prebivalista_id').references(() => opstina.id).notNull(),
  strucnaSpremaId: integer('strucna_sprema_id').references(() => strucnaSprema.id).notNull(),

  ziroRacun: varchar('ziro_racun', { length: 30 }),
  bankaId: integer('banka_id').references(() => banke.id),

  aktivan: boolean('aktivan').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const stazRadnika = pgTable('staz_radnika', {
  id: serial('id').primaryKey(),
  radnikId: integer('radnik_id').references(() => radnik.id).notNull(),
  minuliStazGodina: integer('minuli_staz_godina').default(0).notNull(),
  ukupniStazGodina: integer('ukupni_staz_godina').default(0).notNull(),
  procenatMinulogStaza: decimal('procenat_minulog_staza', { precision: 5, scale: 2 }).default('0.50').notNull(),
});

export const istorijaUgovoraORadu = pgTable('istorija_ugovora_o_radu', {
  id: serial('id').primaryKey(),
  radnikId: integer('radnik_id').references(() => radnik.id).notNull(),
  radnoMjestoId: integer('radno_mjesto_id').references(() => radnoMjesto.id).notNull(),
  vrstaRadaId: integer('vrsta_rada_id').references(() => vrsteRada.id).notNull(),
  
  tipPlate: tipPlateEnum('tip_plate').default('NETO').notNull(),
  ugovoreniIznos: decimal('ugovoreni_iznos', { precision: 12, scale: 2 }).notNull(),
  
  iznosToplogObroka: decimal('iznos_toplog_obroka', { precision: 10, scale: 2 }).default('0.00'),
  iznosPrevoza: decimal('iznos_prevoza', { precision: 10, scale: 2 }).default('0.00'),
  koeficijentRadnogMjesta: decimal('koeficijent_radnog_mjesta', { precision: 5, scale: 2 }).default('1.00'),

  datumPocetka: date('datum_pocetka').notNull(),
  datumZavrsetka: date('datum_zavrsetka'),
  aktivan: boolean('aktivan').default(true).notNull(),
  napomena: text('napomena'),
});

export const istorijaPrebivalista = pgTable('istorija_prebivalista', {
  id: serial('id').primaryKey(),
  radnikId: integer('radnik_id').references(() => radnik.id).notNull(),
  opstinaId: integer('opstina_id').references(() => opstina.id).notNull(),
  adresa: varchar('adresa', { length: 255 }).notNull(),
  datumOd: date('datum_od').notNull(),
  datumDo: date('datum_do'),
});

export const istorijaStrucneSpreme = pgTable('istorija_strucne_spreme', {
  id: serial('id').primaryKey(),
  radnikId: integer('radnik_id').references(() => radnik.id).notNull(),
  strucnaSpremaId: integer('strucna_sprema_id').references(() => strucnaSprema.id).notNull(),
  datumOd: date('datum_od').notNull(),
  datumDo: date('datum_do'),
});

export const istorijaPoreskeKartice = pgTable('istorija_poreske_kartice', {
  id: serial('id').primaryKey(),
  radnikId: integer('radnik_id').references(() => radnik.id).notNull(),
  faktorOdbitka: decimal('faktor_odbitka', { precision: 5, scale: 2 }).default('1.00').notNull(),
  osnovniOdbitak: decimal('osnovni_odbitak', { precision: 10, scale: 2 }).default('0.00'),
  invalidnostFaktor: decimal('invalidnost_faktor', { precision: 5, scale: 2 }).default('0.00'),
  datumOd: date('datum_od').notNull(),
  datumDo: date('datum_do'),
});

// ==========================================
// 3. KONSTANTE, ŠIHTERICA, STIMULACIJE I OBUSTAVE
// ==========================================

export const konstante = pgTable('konstante', {
  id: serial('id').primaryKey(),
  naziv: varchar('naziv', { length: 100 }).notNull().unique(),
  vrijednost: decimal('vrijednost', { precision: 12, scale: 4 }).notNull(),
  opis: text('opis'),
  godina: integer('godina').notNull(),
});

export const sihterica = pgTable('sihterica', {
  id: serial('id').primaryKey(),
  radnikId: integer('radnik_id').references(() => radnik.id).notNull(),
  mjesec: integer('mjesec').notNull(),
  godina: integer('godina').notNull(),
  
  fondSati: decimal('fond_sati', { precision: 6, scale: 2 }).notNull(),
  ostvareniSati: decimal('ostvareni_sati', { precision: 6, scale: 2 }).notNull(),
  satiBolovanjaDo30: decimal('sati_bolovanja_do_30', { precision: 6, scale: 2 }).default('0.00'),
  satiBolovanjaPreko30: decimal('sati_bolovanja_preko_30', { precision: 6, scale: 2 }).default('0.00'),
  satiGodisnjegOdmora: decimal('sati_godisnjeg_odmora', { precision: 6, scale: 2 }).default('0.00'),
  satiPlacenogOdsustva: decimal('sati_placenog_odsustva', { precision: 6, scale: 2 }).default('0.00'),
  satiPrekovremeni: decimal('sati_prekovremeni', { precision: 6, scale: 2 }).default('0.00'),
  satiPraznik: decimal('sati_praznik', { precision: 6, scale: 2 }).default('0.00'),
});

export const stimulacija = pgTable('stimulacija', {
  id: serial('id').primaryKey(),
  naziv: varchar('naziv', { length: 150 }).notNull(),
  opis: text('opis'),
  tip: tipObrazcaiEnum('tip').notNull(),
  vrijednostDefault: decimal('vrijednost_default', { precision: 12, scale: 2 }).default('0.00'),
});

export const obustava = pgTable('obustava', {
  id: serial('id').primaryKey(),
  naziv: varchar('naziv', { length: 150 }).notNull(),
  opis: text('opis'),
  bankaId: integer('banka_id').references(() => banke.id),
  ziroRacunPrimaloca: varchar('ziro_racun_primaloca', { length: 30 }),
});

export const istorijaStimulacija = pgTable('istorija_stimulacija', {
  id: serial('id').primaryKey(),
  radnikId: integer('radnik_id').references(() => radnik.id).notNull(),
  stimulacijaId: integer('stimulacija_id').references(() => stimulacija.id).notNull(),
  mjesec: integer('mjesec').notNull(),
  godina: integer('godina').notNull(),
  iznos: decimal('iznos', { precision: 12, scale: 2 }).notNull(),
});

export const istorijaObustava = pgTable('istorija_obustava', {
  id: serial('id').primaryKey(),
  radnikId: integer('radnik_id').references(() => radnik.id).notNull(),
  obustavaId: integer('obustava_id').references(() => obustava.id).notNull(),
  mjesec: integer('mjesec').notNull(),
  godina: integer('godina').notNull(),
  iznos: decimal('iznos', { precision: 12, scale: 2 }).notNull(),
  ukupnoRata: integer('ukupno_rata').default(1),
  trenutnaRata: integer('trenutna_rata').default(1),
});

// ==========================================
// 4. OBRAČUN PLATE I ISPLATNE LISTE
// ==========================================

export const obracunPlata = pgTable('obracun_plata', {
  id: serial('id').primaryKey(),
  naziv: varchar('naziv', { length: 150 }).notNull(),
  mjesec: integer('mjesec').notNull(),
  godina: integer('godina').notNull(),
  status: statusObracunaEnum('status').default('NACRT').notNull(),
  
  datumIsplate: date('datum_isplate'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const isplatneListe = pgTable('isplatne_liste', {
  id: serial('id').primaryKey(),
  obracunId: integer('obracun_id').references(() => obracunPlata.id).notNull(),
  radnikId: integer('radnik_id').references(() => radnik.id).notNull(),

  fondSati: decimal('fond_sati', { precision: 6, scale: 2 }).notNull(),
  ostvareniSati: decimal('ostvareni_sati', { precision: 6, scale: 2 }).notNull(),
  
  brutoPlata: decimal('bruto_plata', { precision: 12, scale: 2 }).notNull(),
  osnovnaPlata: decimal('osnovna_plata', { precision: 12, scale: 2 }).notNull(),
  topliObrok: decimal('topli_obrok', { precision: 10, scale: 2 }).default('0.00'),
  prevoz: decimal('prevoz', { precision: 10, scale: 2 }).default('0.00'),
  stimulacijeIznos: decimal('stimulacije_iznos', { precision: 12, scale: 2 }).default('0.00'),
  
  doprinosiIzTeretaRadnika: decimal('doprinosi_iz_tereta_radnika', { precision: 12, scale: 2 }).notNull(),
  doprinosiNaTeretPoslodavca: decimal('doprinosi_na_teret_poslodavca', { precision: 12, scale: 2 }).notNull(),
  
  porez: decimal('porez', { precision: 12, scale: 2 }).notNull(),
  poreskoOslobodjenje: decimal('poresko_oslobodjenje', { precision: 12, scale: 2 }).default('0.00'),
  
  netoPlata: decimal('neto_plata', { precision: 12, scale: 2 }).notNull(),
  ukupneObustave: decimal('ukupne_obustave', { precision: 12, scale: 2 }).default('0.00'),
  zaIsplatu: decimal('za_isplatu', { precision: 12, scale: 2 }).notNull(),
});