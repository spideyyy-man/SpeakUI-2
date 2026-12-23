import type { IncomingMessage, ServerResponse } from 'node:http';
import { createApp } from '../server/app.js';
import { createCatalogueApp } from '../server/catalogue.js';
import { seedDatabaseIfEmpty } from '../server/seed/index.js';

// Vercel entry: vercel.json rewrites /api/* here; each function instance builds the app once.
let appPromise: Promise<ReturnType<typeof createApp>> | undefined;

async function buildApp() {
  // No database: the lessons still open and progress stays in the visitor's browser. Only when it is unset:
  // if a database fails, falling back would make people's saved progress seem gone.
  if (!process.env.DATABASE_URL?.trim()) return createCatalogueApp();
  // Loaded here so the version without a database never loads PGlite or pg.
  const { createDatabaseAdapter, runMigrations } = await import('../server/db/client.js');
  // The seed gives the admin the public dev password and cookies skip `secure` unless this is production.
  // Not set as a Vercel variable: there it would also skip devDependencies at build time.
  process.env.NODE_ENV ??= 'production';
  const db = createDatabaseAdapter();
  await runMigrations(db);
  await seedDatabaseIfEmpty(db);
  const app = createApp(db);
  app.set('trust proxy', 1); // Vercel overwrites X-Forwarded-For with the client IP; the rate limiter keys on it
  return app;
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  appPromise ??= buildApp().catch((err) => {
    appPromise = undefined; // retry on the next request instead of caching the failure
    throw err;
  });
  let app: Awaited<typeof appPromise>;
  try {
    app = await appPromise;
  } catch (err) {
    console.error('[Speak UI API init failed]', err);
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: { code: 'SERVICE_UNAVAILABLE', message: 'Service is starting. Please try again.' } }));
    return;
  }
  app(req, res);
}
