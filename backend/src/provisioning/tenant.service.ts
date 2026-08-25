import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { Pool } from 'pg';
import { drizzle, NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from '../db/schema';

@Injectable()
export class TenantService implements OnModuleDestroy {
  private pools: Map<string, Pool> = new Map();

  /**
   * Get dynamic Drizzle DB connection instance for a target database
   */
  getTenantDb(dbName: string): NodePgDatabase<typeof schema> {
    if (!this.pools.has(dbName)) {
      const baseUrl = process.env.DATABASE_URL!;
      const dbUrl = baseUrl.replace(/\/postgres(\?|$)/, `/${dbName}$1`);

      const pool = new Pool({ connectionString: dbUrl });
      this.pools.set(dbName, pool);
    }

    const pool = this.pools.get(dbName)!;
    return drizzle(pool, { schema });
  }

  async onModuleDestroy() {
    for (const pool of this.pools.values()) {
      await pool.end();
    }
  }
}