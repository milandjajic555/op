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
	"obracun_id" integer NOT NULL,
	"radnik_id" integer NOT NULL,
	"fond_sati" numeric(6, 2) NOT NULL,
	"ostvareni_sati" numeric(6, 2) NOT NULL,
	"bruto_plata" numeric(12, 2) NOT NULL,
	"osnovna_plata" numeric(12, 2) NOT NULL,
	"topli_obrok" numeric(10, 2) DEFAULT '0.00',
	"prevoz" numeric(10, 2) DEFAULT '0.00',
	"stimulacije_iznos" numeric(12, 2) DEFAULT '0.00',
	"doprinosi_iz_tereta_radnika" numeric(12, 2) NOT NULL,
	"doprinosi_na_teret_poslodavca" numeric(12, 2) NOT NULL,
	"porez" numeric(12, 2) NOT NULL,
	"poresko_oslobodjenje" numeric(12, 2) DEFAULT '0.00',
	"neto_plata" numeric(12, 2) NOT NULL,
	"ukupne_obustave" numeric(12, 2) DEFAULT '0.00',
	"za_isplatu" numeric(12, 2) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "istorija_obustava" (
	"id" serial PRIMARY KEY NOT NULL,
	"radnik_id" integer NOT NULL,
	"obustava_id" integer NOT NULL,
	"mjesec" integer NOT NULL,
	"godina" integer NOT NULL,
	"iznos" numeric(12, 2) NOT NULL,
	"ukupno_rata" integer DEFAULT 1,
	"trenutna_rata" integer DEFAULT 1
);
--> statement-breakpoint
CREATE TABLE "istorija_poreske_kartice" (
	"id" serial PRIMARY KEY NOT NULL,
	"radnik_id" integer NOT NULL,
	"faktor_odbitka" numeric(5, 2) DEFAULT '1.00' NOT NULL,
	"osnovni_odbitak" numeric(10, 2) DEFAULT '0.00',
	"invalidnost_faktor" numeric(5, 2) DEFAULT '0.00',
	"datum_od" date NOT NULL,
	"datum_do" date
);
--> statement-breakpoint
CREATE TABLE "istorija_prebivalista" (
	"id" serial PRIMARY KEY NOT NULL,
	"radnik_id" integer NOT NULL,
	"opstina_id" integer NOT NULL,
	"adresa" varchar(255) NOT NULL,
	"datum_od" date NOT NULL,
	"datum_do" date
);
--> statement-breakpoint
CREATE TABLE "istorija_stimulacija" (
	"id" serial PRIMARY KEY NOT NULL,
	"radnik_id" integer NOT NULL,
	"stimulacija_id" integer NOT NULL,
	"mjesec" integer NOT NULL,
	"godina" integer NOT NULL,
	"iznos" numeric(12, 2) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "istorija_strucne_spreme" (
	"id" serial PRIMARY KEY NOT NULL,
	"radnik_id" integer NOT NULL,
	"strucna_sprema_id" integer NOT NULL,
	"datum_od" date NOT NULL,
	"datum_do" date
);
--> statement-breakpoint
CREATE TABLE "istorija_ugovora_o_radu" (
	"id" serial PRIMARY KEY NOT NULL,
	"radnik_id" integer NOT NULL,
	"radno_mjesto_id" integer NOT NULL,
	"vrsta_rada_id" integer NOT NULL,
	"tip_plate" "tip_plate" DEFAULT 'NETO' NOT NULL,
	"ugovoreni_iznos" numeric(12, 2) NOT NULL,
	"iznos_toplog_obroka" numeric(10, 2) DEFAULT '0.00',
	"iznos_prevoza" numeric(10, 2) DEFAULT '0.00',
	"koeficijent_radnog_mjesta" numeric(5, 2) DEFAULT '1.00',
	"datum_pocetka" date NOT NULL,
	"datum_zavrsetka" date,
	"aktivan" boolean DEFAULT true NOT NULL,
	"napomena" text
);
--> statement-breakpoint
CREATE TABLE "konstante" (
	"id" serial PRIMARY KEY NOT NULL,
	"naziv" varchar(100) NOT NULL,
	"vrijednost" numeric(12, 4) NOT NULL,
	"opis" text,
	"godina" integer NOT NULL,
	CONSTRAINT "konstante_naziv_unique" UNIQUE("naziv")
);
--> statement-breakpoint
CREATE TABLE "obracun_plata" (
	"id" serial PRIMARY KEY NOT NULL,
	"naziv" varchar(150) NOT NULL,
	"mjesec" integer NOT NULL,
	"godina" integer NOT NULL,
	"status" "status_obracuna" DEFAULT 'NACRT' NOT NULL,
	"datum_isplate" date,
	"created_at" timestamp DEFAULT now()
);
--> statement-breakpoint
CREATE TABLE "obustava" (
	"id" serial PRIMARY KEY NOT NULL,
	"naziv" varchar(150) NOT NULL,
	"opis" text,
	"banka_id" integer,
	"ziro_racun_primaloca" varchar(30)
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
	"sifra" integer NOT NULL,
	"jmbg" varchar(13) NOT NULL,
	"ime" varchar(100) NOT NULL,
	"prezime" varchar(100) NOT NULL,
	"ime_roditelja" varchar(100),
	"datum_rodenja" date,
	"adresa" varchar(255),
	"opstina_prebivalista_id" integer NOT NULL,
	"strucna_sprema_id" integer NOT NULL,
	"ziro_racun" varchar(30),
	"banka_id" integer,
	"aktivan" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now(),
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
	"mjesec" integer NOT NULL,
	"godina" integer NOT NULL,
	"fond_sati" numeric(6, 2) NOT NULL,
	"ostvareni_sati" numeric(6, 2) NOT NULL,
	"sati_bolovanja_do_30" numeric(6, 2) DEFAULT '0.00',
	"sati_bolovanja_preko_30" numeric(6, 2) DEFAULT '0.00',
	"sati_godisnjeg_odmora" numeric(6, 2) DEFAULT '0.00',
	"sati_placenog_odsustva" numeric(6, 2) DEFAULT '0.00',
	"sati_prekovremeni" numeric(6, 2) DEFAULT '0.00',
	"sati_praznik" numeric(6, 2) DEFAULT '0.00'
);
--> statement-breakpoint
CREATE TABLE "staz_radnika" (
	"id" serial PRIMARY KEY NOT NULL,
	"radnik_id" integer NOT NULL,
	"minuli_staz_godina" integer DEFAULT 0 NOT NULL,
	"ukupni_staz_godina" integer DEFAULT 0 NOT NULL,
	"procenat_minulog_staza" numeric(5, 2) DEFAULT '0.50' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "stimulacija" (
	"id" serial PRIMARY KEY NOT NULL,
	"naziv" varchar(150) NOT NULL,
	"opis" text,
	"tip" "tip_obrazca" NOT NULL,
	"vrijednost_default" numeric(12, 2) DEFAULT '0.00'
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
ALTER TABLE "isplatne_liste" ADD CONSTRAINT "isplatne_liste_obracun_id_obracun_plata_id_fk" FOREIGN KEY ("obracun_id") REFERENCES "public"."obracun_plata"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "isplatne_liste" ADD CONSTRAINT "isplatne_liste_radnik_id_radnik_id_fk" FOREIGN KEY ("radnik_id") REFERENCES "public"."radnik"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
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
ALTER TABLE "istorija_ugovora_o_radu" ADD CONSTRAINT "istorija_ugovora_o_radu_vrsta_rada_id_vrste_rada_id_fk" FOREIGN KEY ("vrsta_rada_id") REFERENCES "public"."vrste_rada"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "obustava" ADD CONSTRAINT "obustava_banka_id_banke_id_fk" FOREIGN KEY ("banka_id") REFERENCES "public"."banke"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "podaci_o_firmi" ADD CONSTRAINT "podaci_o_firmi_banka_id_banke_id_fk" FOREIGN KEY ("banka_id") REFERENCES "public"."banke"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "radnik" ADD CONSTRAINT "radnik_opstina_prebivalista_id_opstina_id_fk" FOREIGN KEY ("opstina_prebivalista_id") REFERENCES "public"."opstina"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "radnik" ADD CONSTRAINT "radnik_strucna_sprema_id_strucna_sprema_id_fk" FOREIGN KEY ("strucna_sprema_id") REFERENCES "public"."strucna_sprema"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "radnik" ADD CONSTRAINT "radnik_banka_id_banke_id_fk" FOREIGN KEY ("banka_id") REFERENCES "public"."banke"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "radno_mjesto" ADD CONSTRAINT "radno_mjesto_potrebna_strucna_sprema_id_strucna_sprema_id_fk" FOREIGN KEY ("potrebna_strucna_sprema_id") REFERENCES "public"."strucna_sprema"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sihterica" ADD CONSTRAINT "sihterica_radnik_id_radnik_id_fk" FOREIGN KEY ("radnik_id") REFERENCES "public"."radnik"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "staz_radnika" ADD CONSTRAINT "staz_radnika_radnik_id_radnik_id_fk" FOREIGN KEY ("radnik_id") REFERENCES "public"."radnik"("id") ON DELETE no action ON UPDATE no action;