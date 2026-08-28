import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

// 1. Inicijalizacija konekcionog pool-a prema PostgreSQL bazi
const pool = new Pool({
  connectionString: process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/erp_db',
  max: 20, // Maksimalan broj aktivnih konekcija u pool-u
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// 2. Kreiranje Drizzle instance sa učitanom kompletnom šemom
export const db = drizzle(pool, { schema });

// 3. Re-export svih tabela i pomocnih funkcija radi lakšeg uvoza
export * from './schema';
export * from './helpers/historyPattern';