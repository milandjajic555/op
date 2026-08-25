import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Client } from 'pg';
import * as path from 'path';
import * as dotenv from 'dotenv';
import * as schema from '../../src/db/schema';

dotenv.config();

async function runTenantMigrations() {
  const migrationsFolder = path.join(process.cwd(), 'drizzle/migrations');
  const masterConnectionString = process.env.DATABASE_URL;

  if (!masterConnectionString) {
    throw new Error('DATABASE_URL nije definisan u .env fajlu!');
  }

  // 1. Povezivanje na MASTER bazu
  const masterClient = new Client({ connectionString: masterConnectionString });
  await masterClient.connect();

  console.log('🔄 Učitavanje aktivnih baza iz master tabele (tenants)...');

  try {
    const res = await masterClient.query('SELECT db_name FROM tenants WHERE aktivan = true');
    const tenants = res.rows;

    await masterClient.end();

    if (tenants.length === 0) {
      console.log('⚠️ Nema pronađenih aktivnih klijentskih baza u master tabeli.');
      return;
    }

    console.log(`📌 Pronađeno ${tenants.length} klijentskih baza. Pokretanje migracije...\n`);

    // 2. Prolazak kroz svaku bazu iz master tabele
    for (const tenant of tenants) {
      const dbName = tenant.db_name;
      console.log(`--------------------------------------------------`);
      console.log(`🚀 Ažuriranje baze klijenta: [${dbName}]...`);

      const tenantDbUrl = masterConnectionString.substring(0, masterConnectionString.lastIndexOf('/')) + `/${dbName}`;
      const tenantClient = new Client({ connectionString: tenantDbUrl });

      try {
        await tenantClient.connect();
        
        const db = drizzle(tenantClient, { schema });

        await migrate(db, { migrationsFolder });

        console.log(`✅ Baza [${dbName}] je uspješno ažurirana kroz Drizzle migracije!`);
      } catch (error) {
        console.error(`❌ Greška pri migraciji baze [${dbName}]:`, error);
      } finally {
        await tenantClient.end();
      }
    }

    console.log(`\n🎉 Sve klijentske baze iz master registra su uspješno obrađene!`);

  } catch (error) {
    console.error('❌ Greška prilikom čitanja master tabele:', error);
    await masterClient.end();
  }
}

runTenantMigrations().catch((err) => {
  console.error('Fatalna greška:', err);
  process.exit(1);
});