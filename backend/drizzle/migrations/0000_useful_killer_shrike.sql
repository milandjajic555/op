CREATE TYPE "public"."status_obracuna" AS ENUM('NACRT', 'ZAKLJUČENO', 'ISPLAĆENO');--> statement-breakpoint
CREATE TYPE "public"."tip_obrazca" AS ENUM('PROCENAT_NETO', 'PROCENAT_BRUTO', 'FIKSNI_IZNOS');--> statement-breakpoint
CREATE TYPE "public"."tip_plate" AS ENUM('BRUTO', 'NETO');--> statement-breakpoint
CREATE TABLE "banke" (
	"id" serial PRIMARY KEY NOT NULL,
	"naziv" varchar(150) NOT NULL,
	"ziro_racun" varchar(20),
	"aktivna" boolean DEFAULT true
);
--> statement-breakpoint
CREATE TABLE "isplatne_liste" (
	"id" serial PRIMARY KEY NOT NULL,
	"obracun_plata_id" integer NOT NULL,
	"radnik_id" integer NOT NULL,
	"ugovor_id" integer NOT NULL,
	"opstina_prebivalista_id" integer NOT NULL,
	"ostvareni_sati" numeric(6, 2) NOT NULL,
	"sati_bolovanja" numeric(6, 2) DEFAULT '0.00',
	"ukupno_godina_staza" integer NOT NULL,
	"tip_plate" "tip_plate" DEFAULT 'BRUTO' NOT NULL,
	"ugovorena_bruto_plata" numeric(10, 2) NOT NULL,
	"bruto_osnovica_za_rad" numeric(10, 2) NOT NULL,
	"iznos_minulog_rada" numeric(10, 2) DEFAULT '0.00',
	"iznos_bruto_stimulacija" numeric(10, 2) DEFAULT '0.00',
	"ukupna_bruto_plata" numeric(10, 2) NOT NULL,
	"iznos_pio" numeric(10, 2) NOT NULL,
	"iznos_zdravstvo" numeric(10, 2) NOT NULL,
	"iznos_nezaposlenost" numeric(10, 2) NOT NULL,
	"iznos_djecija_zastita" numeric(10, 2) NOT NULL,
	"ukupni_doprinosi" numeric(10, 2) NOT NULL,
	"neto_prije_poreza" numeric(10, 2) NOT NULL,
	"licni_odbitak" numeric(10, 2) NOT NULL,
	"oslobodjenje_strucna_sprema" numeric(10, 2) DEFAULT '0.00',
	"poreska_osnovica" numeric(10, 2) NOT NULL,
	"iznos_poreza_na_dohodak" numeric(10, 2) NOT NULL,
	"neto_plata" numeric(10, 2) NOT NULL,
	"iznos_neto_stimulacija" numeric(10, 2) DEFAULT '0.00',
	"iznos_toplog_obroka" numeric(10, 2) DEFAULT '0.00',
	"iznos_prevoza" numeric(10, 2) DEFAULT '0.00',
	"ukupne_obustave" numeric(10, 2) DEFAULT '0.00',
	"neto_za_isplatu" numeric(10, 2) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "istorija_obustava" (
	"id" serial PRIMARY KEY NOT NULL,
	"radnik_id" integer NOT NULL,
	"obustava_id" integer NOT NULL,
	"mjesec" integer NOT NULL,
	"godina" integer NOT NULL,
	"tip_obrazca" "tip_obrazca" NOT NULL,
	"vrednost" numeric(10, 2) NOT NULL,
	"ukupno_rata" integer,
	"trenutna_rata" integer,
	"izracunat_iznos" numeric(10, 2)
);
--> statement-breakpoint
CREATE TABLE "istorija_poreske_kartice" (
	"id" serial PRIMARY KEY NOT NULL,
	"radnik_id" integer NOT NULL,
	"broj_poreske_kartice" varchar(50),
	"broj_izdrzavanih_clanova" integer DEFAULT 0 NOT NULL,
	"dodatni_odbitak_mjesecno" numeric(10, 2) DEFAULT '0.00',
	"invaliditet" boolean DEFAULT false,
	"vazi_od" date NOT NULL,
	"vazi_do" date,
	"napomena" text,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "istorija_prebivalista" (
	"id" serial PRIMARY KEY NOT NULL,
	"radnik_id" integer NOT NULL,
	"opstina_id" integer NOT NULL,
	"adresa" varchar(255),
	"vazi_od" date NOT NULL,
	"vazi_do" date,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "istorija_stimulacija" (
	"id" serial PRIMARY KEY NOT NULL,
	"radnik_id" integer NOT NULL,
	"stimulacija_id" integer NOT NULL,
	"mjesec" integer NOT NULL,
	"godina" integer NOT NULL,
	"tip_obrazca" "tip_obrazca" NOT NULL,
	"vrednost" numeric(10, 2) NOT NULL,
	"izracunat_iznos" numeric(10, 2)
);
--> statement-breakpoint
CREATE TABLE "istorija_strucne_spreme" (
	"id" serial PRIMARY KEY NOT NULL,
	"radnik_id" integer NOT NULL,
	"strucna_sprema_id" integer NOT NULL,
	"datum_sticanja" date NOT NULL,
	"broj_diplome" varchar(100),
	"obrazovna_ustanova" varchar(200),
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "istorija_ugovora_o_radu" (
	"id" serial PRIMARY KEY NOT NULL,
	"radnik_id" integer NOT NULL,
	"broj_ugovora" varchar(50) NOT NULL,
	"radno_mjesto_id" integer NOT NULL,
	"datum_pocetka" date NOT NULL,
	"datum_zavrsetka" date,
	"vrsta_ugovora" varchar(50) NOT NULL,
	"tip_plate" "tip_plate" DEFAULT 'BRUTO' NOT NULL,
	"ugovorena_bruto_plata" numeric(10, 2) NOT NULL,
	"ugovorena_neto_plata" numeric(10, 2),
	"ima_topli_obrok" boolean DEFAULT true,
	"iznos_prevoza" numeric(10, 2) DEFAULT '0.00',
	"razlog_promjene" text,
	"aktivan_ugovor" boolean DEFAULT true
);
--> statement-breakpoint
CREATE TABLE "konstante" (
	"id" serial PRIMARY KEY NOT NULL,
	"vazi_od" date NOT NULL,
	"vazi_do" date,
	"stopa_pio" numeric(5, 2) DEFAULT '18.50' NOT NULL,
	"stopa_zdravstvo" numeric(5, 2) DEFAULT '12.00' NOT NULL,
	"stopa_nezaposlenost" numeric(5, 2) DEFAULT '0.60' NOT NULL,
	"stopa_djecija_zastita" numeric(5, 2) DEFAULT '1.70' NOT NULL,
	"stopa_poreza_na_dohodak" numeric(5, 2) DEFAULT '8.00' NOT NULL,
	"licni_odbitak_mjesecni" numeric(10, 2) DEFAULT '1000.00' NOT NULL,
	"odbitak_za_clanove" numeric(10, 2) DEFAULT '300.00' NOT NULL,
	"procenat_minulog_rada_po_godini" numeric(5, 2) DEFAULT '0.30' NOT NULL,
	"topli_obrok_dnevno" numeric(10, 2),
	"najniza_plata_rs" numeric(10, 2) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "obracun_plata" (
	"id" serial PRIMARY KEY NOT NULL,
	"mjesec" integer NOT NULL,
	"godina" integer NOT NULL,
	"konstante_id" integer NOT NULL,
	"fond_sati" integer NOT NULL,
	"datum_obracuna" date NOT NULL,
	"status" "status_obracuna" DEFAULT 'NACRT' NOT NULL,
	"opis" varchar(255)
);
--> statement-breakpoint
CREATE TABLE "obustava" (
	"id" serial PRIMARY KEY NOT NULL,
	"naziv" varchar(100) NOT NULL,
	"tip_obrazca" "tip_obrazca" DEFAULT 'FIKSNI_IZNOS' NOT NULL,
	"podrazumevana_vrednost" numeric(10, 2),
	"primalac" varchar(150),
	"broj_racuna_primaoca" varchar(16)
);
--> statement-breakpoint
CREATE TABLE "opstina" (
	"id" serial PRIMARY KEY NOT NULL,
	"naziv" varchar(100) NOT NULL,
	"sifra_opstine" varchar(10),
	"entitet" varchar(10) DEFAULT 'RS'
);
--> statement-breakpoint
CREATE TABLE "podaci_o_firmi" (
	"id" serial PRIMARY KEY NOT NULL,
	"naziv" varchar(255) NOT NULL,
	"jib" varchar(13) NOT NULL,
	"pib" varchar(12),
	"adresa" varchar(255),
	"grad" varchar(100),
	"ziro_racun" varchar(20),
	"banka_id" integer,
	"odgovorno_lice" varchar(150),
	"telefon" varchar(50),
	"email" varchar(100),
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
	CONSTRAINT "podaci_o_firmi_jib_unique" UNIQUE("jib")
);
--> statement-breakpoint
CREATE TABLE "radnik" (
	"id" serial PRIMARY KEY NOT NULL,
	"jmbg" varchar(13) NOT NULL,
	"ime" varchar(100) NOT NULL,
	"prezime" varchar(100) NOT NULL,
	"datum_rodenja" date,
	"adresa" varchar(255),
	"opstina_prebivalista_id" integer NOT NULL,
	"strucna_sprema_id" integer NOT NULL,
	"ziro_racun" varchar(20),
	"banka_id" integer,
	"aktivan" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "radnik_jmbg_unique" UNIQUE("jmbg")
);
--> statement-breakpoint
CREATE TABLE "radno_mjesto" (
	"id" serial PRIMARY KEY NOT NULL,
	"naziv" varchar(150) NOT NULL,
	"sifra" varchar(20),
	"opis" text,
	"potrebna_strucna_sprema_id" integer
);
--> statement-breakpoint
CREATE TABLE "sihterica" (
	"id" serial PRIMARY KEY NOT NULL,
	"radnik_id" integer NOT NULL,
	"godina" integer NOT NULL,
	"mjesec" integer NOT NULL,
	"datum" date NOT NULL,
	"vrsta_rada_id" integer NOT NULL,
	"broj_sati" numeric(4, 2) DEFAULT '8.00' NOT NULL,
	"napomena" text
);
--> statement-breakpoint
CREATE TABLE "staz_radnika" (
	"id" serial PRIMARY KEY NOT NULL,
	"radnik_id" integer NOT NULL,
	"prethodni_staz_godina" integer DEFAULT 0 NOT NULL,
	"prethodni_staz_mjeseci" integer DEFAULT 0 NOT NULL,
	"prethodni_staz_dana" integer DEFAULT 0 NOT NULL,
	"datum_pocetka_rada_u_firmi" date NOT NULL,
	"priznat_beneficirani_staz" boolean DEFAULT false,
	"napomena" text,
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "stimulacija" (
	"id" serial PRIMARY KEY NOT NULL,
	"naziv" varchar(100) NOT NULL,
	"tip_obrazca" "tip_obrazca" DEFAULT 'FIKSNI_IZNOS' NOT NULL,
	"podrazumevana_vrednost" numeric(10, 2),
	"opis" text
);
--> statement-breakpoint
CREATE TABLE "strucna_sprema" (
	"id" serial PRIMARY KEY NOT NULL,
	"naziv" varchar(100) NOT NULL,
	"stepen" varchar(10),
	"koeficijent" numeric(5, 2),
	"iznos_poreskog_oslobodjenja" numeric(10, 2) DEFAULT '50.00' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "vrste_rada" (
	"id" serial PRIMARY KEY NOT NULL,
	"sifra" varchar(20) NOT NULL,
	"naziv" varchar(150) NOT NULL,
	"procenat_isplate" numeric(5, 2) DEFAULT '100.00',
	"ulazi_u_satnicu" boolean DEFAULT true,
	"je_oporezivo" boolean DEFAULT true,
	CONSTRAINT "vrste_rada_sifra_unique" UNIQUE("sifra")
);
--> statement-breakpoint
ALTER TABLE "isplatne_liste" ADD CONSTRAINT "isplatne_liste_obracun_plata_id_obracun_plata_id_fk" FOREIGN KEY ("obracun_plata_id") REFERENCES "public"."obracun_plata"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "isplatne_liste" ADD CONSTRAINT "isplatne_liste_radnik_id_radnik_id_fk" FOREIGN KEY ("radnik_id") REFERENCES "public"."radnik"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "isplatne_liste" ADD CONSTRAINT "isplatne_liste_ugovor_id_istorija_ugovora_o_radu_id_fk" FOREIGN KEY ("ugovor_id") REFERENCES "public"."istorija_ugovora_o_radu"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "isplatne_liste" ADD CONSTRAINT "isplatne_liste_opstina_prebivalista_id_opstina_id_fk" FOREIGN KEY ("opstina_prebivalista_id") REFERENCES "public"."opstina"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "istorija_obustava" ADD CONSTRAINT "istorija_obustava_radnik_id_radnik_id_fk" FOREIGN KEY ("radnik_id") REFERENCES "public"."radnik"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "istorija_obustava" ADD CONSTRAINT "istorija_obustava_obustava_id_obustava_id_fk" FOREIGN KEY ("obustava_id") REFERENCES "public"."obustava"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "istorija_poreske_kartice" ADD CONSTRAINT "istorija_poreske_kartice_radnik_id_radnik_id_fk" FOREIGN KEY ("radnik_id") REFERENCES "public"."radnik"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "istorija_prebivalista" ADD CONSTRAINT "istorija_prebivalista_radnik_id_radnik_id_fk" FOREIGN KEY ("radnik_id") REFERENCES "public"."radnik"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "istorija_prebivalista" ADD CONSTRAINT "istorija_prebivalista_opstina_id_opstina_id_fk" FOREIGN KEY ("opstina_id") REFERENCES "public"."opstina"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "istorija_stimulacija" ADD CONSTRAINT "istorija_stimulacija_radnik_id_radnik_id_fk" FOREIGN KEY ("radnik_id") REFERENCES "public"."radnik"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "istorija_stimulacija" ADD CONSTRAINT "istorija_stimulacija_stimulacija_id_stimulacija_id_fk" FOREIGN KEY ("stimulacija_id") REFERENCES "public"."stimulacija"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "istorija_strucne_spreme" ADD CONSTRAINT "istorija_strucne_spreme_radnik_id_radnik_id_fk" FOREIGN KEY ("radnik_id") REFERENCES "public"."radnik"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "istorija_strucne_spreme" ADD CONSTRAINT "istorija_strucne_spreme_strucna_sprema_id_strucna_sprema_id_fk" FOREIGN KEY ("strucna_sprema_id") REFERENCES "public"."strucna_sprema"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "istorija_ugovora_o_radu" ADD CONSTRAINT "istorija_ugovora_o_radu_radnik_id_radnik_id_fk" FOREIGN KEY ("radnik_id") REFERENCES "public"."radnik"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "istorija_ugovora_o_radu" ADD CONSTRAINT "istorija_ugovora_o_radu_radno_mjesto_id_radno_mjesto_id_fk" FOREIGN KEY ("radno_mjesto_id") REFERENCES "public"."radno_mjesto"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "obracun_plata" ADD CONSTRAINT "obracun_plata_konstante_id_konstante_id_fk" FOREIGN KEY ("konstante_id") REFERENCES "public"."konstante"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "podaci_o_firmi" ADD CONSTRAINT "podaci_o_firmi_banka_id_banke_id_fk" FOREIGN KEY ("banka_id") REFERENCES "public"."banke"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "radnik" ADD CONSTRAINT "radnik_opstina_prebivalista_id_opstina_id_fk" FOREIGN KEY ("opstina_prebivalista_id") REFERENCES "public"."opstina"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "radnik" ADD CONSTRAINT "radnik_strucna_sprema_id_strucna_sprema_id_fk" FOREIGN KEY ("strucna_sprema_id") REFERENCES "public"."strucna_sprema"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "radnik" ADD CONSTRAINT "radnik_banka_id_banke_id_fk" FOREIGN KEY ("banka_id") REFERENCES "public"."banke"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "radno_mjesto" ADD CONSTRAINT "radno_mjesto_potrebna_strucna_sprema_id_strucna_sprema_id_fk" FOREIGN KEY ("potrebna_strucna_sprema_id") REFERENCES "public"."strucna_sprema"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sihterica" ADD CONSTRAINT "sihterica_radnik_id_radnik_id_fk" FOREIGN KEY ("radnik_id") REFERENCES "public"."radnik"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sihterica" ADD CONSTRAINT "sihterica_vrsta_rada_id_vrste_rada_id_fk" FOREIGN KEY ("vrsta_rada_id") REFERENCES "public"."vrste_rada"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "staz_radnika" ADD CONSTRAINT "staz_radnika_radnik_id_radnik_id_fk" FOREIGN KEY ("radnik_id") REFERENCES "public"."radnik"("id") ON DELETE no action ON UPDATE no action;