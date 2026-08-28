import { pgTable, serial, varchar, boolean, timestamp } from 'drizzle-orm/pg-core';

export const tenantsTable = pgTable('tenants', {
  id: serial('id').primaryKey(),
  nazivFirme: varchar('naziv_firme', { length: 150 }).notNull(),
  dbName: varchar('db_name', { length: 63 }).notNull().unique(),
  aktivan: boolean('aktivan').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});