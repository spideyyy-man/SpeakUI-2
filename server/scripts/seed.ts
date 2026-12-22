import { createDatabaseAdapter, runMigrations } from '../db/client.js';
import { seedDatabaseIfEmpty } from '../seed/index.js';

async function main() {
  const db = createDatabaseAdapter();
  try {
    await runMigrations(db);
    const result = await seedDatabaseIfEmpty(db, { forceUpsertAll: true });
    console.log(
      `[Speak UI Seed] Completed: ${result.domainsSeeded} domains, ${result.conceptsSeeded} concepts upserted.`
    );
  } finally {
    await db.close();
  }
}

main().catch((err) => {
  console.error('[Speak UI Seed Error]', err);
  process.exit(1);
});
