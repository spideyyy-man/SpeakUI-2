import { createApp } from './app.js';
import { createDatabaseAdapter, runMigrations } from './db/client.js';
import { seedDatabaseIfEmpty } from './seed/index.js';

const port = Number(process.env.PORT ?? 3001);
// Loopback unless a host is given, so a dev machine is not exposed to its network.
const host = process.env.HOST ?? '127.0.0.1';

async function bootstrap() {
  const db = createDatabaseAdapter();
  await runMigrations(db);
  const seedStats = await seedDatabaseIfEmpty(db);

  const app = createApp(db);
  const server = app.listen(port, host, () => {
    console.log(
      `[Speak UI API] Listening on http://${host}:${port} (domains=${seedStats.domainsSeeded}, newlySeededConcepts=${seedStats.conceptsSeeded})`
    );
  });

  const shutdown = async () => {
    server.close(async () => {
      await db.close();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap().catch((err) => {
  console.error('[Speak UI Bootstrap Failed]', err);
  process.exit(1);
});
