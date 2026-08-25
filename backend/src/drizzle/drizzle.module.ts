import { Module, Global } from '@nestjs/common';
import { Pool } from 'pg';
import { drizzle, NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from '../db/schema';

export const DRIZZLE = 'DRIZZLE_CONNECTION';

// Export type helper to use in other services
export type DrizzleDB = NodePgDatabase<typeof schema>;

@Global()
@Module({
  providers: [
    {
      provide: DRIZZLE,
      useFactory: (): DrizzleDB => {
        const pool = new Pool({
          connectionString: process.env.DATABASE_URL,
        });
        
        // Match signature: pass pool (client) and schema config
        return drizzle({ client: pool, schema });
      },
    },
  ],
  exports: [DRIZZLE],
})
export class DrizzleModule {}