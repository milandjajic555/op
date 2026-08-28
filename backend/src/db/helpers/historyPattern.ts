import { date, text, timestamp, PgTable } from 'drizzle-orm/pg-core';
import { eq, and, isNull } from 'drizzle-orm';

export const historyColumns = {
  vaziOd: date('vazi_od').notNull(),
  vaziDo: date('vazi_do'),
  napomena: text('napomena'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
};

export async function insertNewHistoryRecord<TTable extends PgTable>(
  executor: any,
  table: TTable,
  radnikId: number,
  noviValues: Record<string, any> & { vaziOd: string }
) {
  const noviDatum = new Date(noviValues.vaziOd);
  const prethodniDan = new Date(noviDatum);
  prethodniDan.setDate(prethodniDan.getDate() - 1);
  const vaziDoStr = prethodniDan.toISOString().split('T')[0];

  // 1. Zatvori prethodno aktivan zapis
  await executor
    .update(table)
    .set({ vaziDo: vaziDoStr } as any)
    .where(
      and(
        eq((table as any).radnikId, radnikId),
        isNull((table as any).vaziDo)
      )
    );

  // 2. Ubaci novi zapis
  return await executor.insert(table).values({
    ...noviValues,
    radnikId,
    vaziDo: null,
  } as any);
}