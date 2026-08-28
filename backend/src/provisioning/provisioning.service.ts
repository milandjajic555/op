import { Injectable, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { pgTable, serial, varchar, boolean, timestamp } from 'drizzle-orm/pg-core';
import { eq } from 'drizzle-orm';
import * as path from 'path';

export const tenantsTable = pgTable('tenants', {
  id: serial('id').primaryKey(),
  nazivFirme: varchar('naziv_firme', { length: 150 }).notNull(),
  dbName: varchar('db_name', { length: 63 }).notNull().unique(),
  aktivan: boolean('aktivan').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

@Injectable()
export class ProvisioningService {
  private adminPool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  constructor() {
    // Automatski kreira master tabelu ako ne postoji pri pokretanju servisa
    this.ensureMasterTableExists();
  }

  private async ensureMasterTableExists() {
    const client = await this.adminPool.connect();
    try {
      await client.query(`
        CREATE TABLE IF NOT EXISTS "tenants" (
          "id" SERIAL PRIMARY KEY,
          "naziv_firme" VARCHAR(150) NOT NULL,
          "db_name" VARCHAR(63) NOT NULL UNIQUE,
          "aktivan" BOOLEAN DEFAULT true NOT NULL,
          "created_at" TIMESTAMP DEFAULT NOW() NOT NULL
        );
      `);
    } catch (err) {
      console.error('❌ Greška pri kreiranju/provjeri master tabele:', err);
    } finally {
      client.release();
    }
  }

  private buildDatabaseUrl(dbName: string): string {
    const baseUrl = process.env.DATABASE_URL!;
    return baseUrl.replace(/\/postgres(\?|$)/, `/${dbName}$1`);
  }

  async listDatabases(): Promise<string[]> {
    const adminClient = await this.adminPool.connect();
    try {
      const db = drizzle(adminClient);
      const tenants = await db
        .select({ dbName: tenantsTable.dbName })
        .from(tenantsTable)
        .where(eq(tenantsTable.aktivan, true));

      return tenants.map((t) => t.dbName);
    } catch (error: any) {
      console.error('Failed to list databases from tenants table:', error);
      return [];
    } finally {
      adminClient.release();
    }
  }

  async createDatabaseFromBlueprint(dbName: string, nazivFirme: string = dbName) {
    if (!/^[a-zA-Z0-9_]+$/.test(dbName)) {
      throw new BadRequestException('Database name must contain only letters, numbers, and underscores.');
    }

    const adminClient = await this.adminPool.connect();
    
    try {
      await adminClient.query(`CREATE DATABASE "${dbName}"`);
    } catch (error: any) {
      if (error.code === '42P04') {
        throw new BadRequestException(`Database "${dbName}" already exists.`);
      }
      throw new InternalServerErrorException(`Failed to create database: ${error.message}`);
    }

    const newDbUrl = this.buildDatabaseUrl(dbName);
    const tenantPool = new Pool({ connectionString: newDbUrl });
    const tenantDb = drizzle(tenantPool);

    try {
      const migrationsFolder = path.join(process.cwd(), 'drizzle/migrations');
      await migrate(tenantDb, { migrationsFolder });
    } catch (error: any) {
      await tenantPool.end();
      adminClient.release();
      throw new InternalServerErrorException(`Database created, but migration failed: ${error.message}`);
    }
    await tenantPool.end();

    try {
      const masterDb = drizzle(adminClient);
      await masterDb.insert(tenantsTable).values({
        nazivFirme: nazivFirme,
        dbName: dbName,
        aktivan: true,
      });

      return {
        success: true,
        message: `Database "${dbName}" created, migrated, and registered in master table.`,
        databaseName: dbName,
        databaseUrl: newDbUrl,
      };
    } catch (error: any) {
      throw new InternalServerErrorException(`Database created & migrated, but failed to register in master table: ${error.message}`);
    } finally {
      adminClient.release();
    }
  }

  async removeDatabase(dbName: string) {
    if (!/^[a-zA-Z0-9_]+$/.test(dbName)) {
      throw new BadRequestException('Invalid database name.');
    }

    const adminClient = await this.adminPool.connect();
    try {
      await adminClient.query(`
        SELECT pg_terminate_backend(pg_stat_activity.pid)
        FROM pg_stat_activity
        WHERE pg_stat_activity.datname = '${dbName}'
          AND pid <> pg_backend_pid();
      `);

      await adminClient.query(`DROP DATABASE IF EXISTS "${dbName}"`);

      const masterDb = drizzle(adminClient);
      await masterDb.delete(tenantsTable).where(eq(tenantsTable.dbName, dbName));

      return { success: true, message: `Database "${dbName}" successfully removed and unregistered.` };
    } catch (error: any) {
      throw new InternalServerErrorException(`Failed to remove database: ${error.message}`);
    } finally {
      adminClient.release();
    }
  }
}