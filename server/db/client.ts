import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';
import pg from 'pg';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export type QueryResultRow = Record<string, unknown>;

export interface DbQueryResult<T = QueryResultRow> {
  rows: T[];
  rowCount: number;
}

export interface DbExecutor {
  query<T = QueryResultRow>(
    sql: string,
    params?: unknown[]
  ): Promise<DbQueryResult<T>>;
  exec(sql: string): Promise<void>;
}

export interface RlsContext {
  userId?: string | null;
  role?: 'member' | 'admin' | 'system';
}

export interface DatabaseAdapter extends DbExecutor {
  withTransaction<T>(fn: (tx: DbExecutor) => Promise<T>, context?: RlsContext): Promise<T>;
  close(): Promise<void>;
}

class PgPoolAdapter implements DatabaseAdapter {
  private pool: pg.Pool;

  constructor(connectionString: string) {
    this.pool = new pg.Pool({
      connectionString,
      max: 12,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 8000,
    });
    // Without a listener, an idle connection that drops would end the process; the pool opens a new one by itself.
    this.pool.on('error', (err) => console.error('[SpeakUI Database] An idle connection dropped:', err.message));
  }

  async query<T = QueryResultRow>(
    sql: string,
    params: unknown[] = []
  ): Promise<DbQueryResult<T>> {
    const res = await this.pool.query(sql, params);
    return {
      rows: res.rows as T[],
      rowCount: res.rowCount ?? res.rows.length,
    };
  }

  async exec(sql: string): Promise<void> {
    await this.pool.query(sql);
  }

  async withTransaction<T>(fn: (tx: DbExecutor) => Promise<T>, context?: RlsContext): Promise<T> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const role = context?.role ?? 'system';
      const userId = context?.userId ?? '';
      await client.query(`SELECT set_config('app.current_user_role', $1, true)`, [role]);
      await client.query(`SELECT set_config('app.current_user_id', $1, true)`, [userId]);

      const txExecutor: DbExecutor = {
        query: async <R = QueryResultRow>(
          sql: string,
          params: unknown[] = []
        ) => {
          const res = await client.query(sql, params);
          return { rows: res.rows as R[], rowCount: res.rowCount ?? res.rows.length };
        },
        exec: async (sql: string) => {
          await client.query(sql);
        },
      };

      const result = await fn(txExecutor);
      await client.query('COMMIT');
      return result;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}

class PGliteAdapter implements DatabaseAdapter {
  private db: PGlite;
  private mutex: Promise<void> = Promise.resolve();

  constructor(dataDir?: string) {
    if (dataDir && dataDir !== 'memory://') {
      fs.mkdirSync(dataDir, { recursive: true });
      this.db = new PGlite(dataDir);
    } else {
      this.db = new PGlite();
    }
  }

  private enqueue<T>(task: () => Promise<T>): Promise<T> {
    const run = this.mutex.then(task, task);
    this.mutex = run.then(
      () => undefined,
      () => undefined
    );
    return run;
  }

  async query<T = QueryResultRow>(
    sql: string,
    params: unknown[] = []
  ): Promise<DbQueryResult<T>> {
    return this.enqueue(async () => {
      await this.db.exec('BEGIN');
      try {
        await this.db.query(`SELECT set_config('app.current_user_role', 'system', true)`);
        const res = await this.db.query<T>(sql, params);
        await this.db.exec('COMMIT');
        return {
          rows: res.rows,
          rowCount: res.affectedRows ?? res.rows.length,
        };
      } catch (err) {
        await this.db.exec('ROLLBACK');
        throw err;
      }
    });
  }

  async exec(sql: string): Promise<void> {
    return this.enqueue(async () => {
      await this.db.exec(sql);
    });
  }

  async withTransaction<T>(fn: (tx: DbExecutor) => Promise<T>, context?: RlsContext): Promise<T> {
    return this.enqueue(async () => {
      await this.db.exec('BEGIN');
      try {
        const role = context?.role ?? 'system';
        const userId = context?.userId ?? '';
        await this.db.query(`SELECT set_config('app.current_user_role', $1, true)`, [role]);
        await this.db.query(`SELECT set_config('app.current_user_id', $1, true)`, [userId]);

        const txExecutor: DbExecutor = {
          query: async <R = QueryResultRow>(
            sql: string,
            params: unknown[] = []
          ) => {
            const res = await this.db.query<R>(sql, params);
            return {
              rows: res.rows,
              rowCount: res.affectedRows ?? res.rows.length,
            };
          },
          exec: async (sql: string) => {
            await this.db.exec(sql);
          },
        };

        const result = await fn(txExecutor);
        await this.db.exec('COMMIT');
        return result;
      } catch (err) {
        await this.db.exec('ROLLBACK');
        throw err;
      }
    });
  }

  async close(): Promise<void> {
    await this.enqueue(async () => {
      await this.db.close();
    });
  }
}

export function createDatabaseAdapter(options?: {
  databaseUrl?: string;
  pgliteDir?: string;
}): DatabaseAdapter {
  const databaseUrl = options?.databaseUrl ?? process.env.DATABASE_URL;
  if (databaseUrl && databaseUrl.trim().length > 0) {
    return new PgPoolAdapter(databaseUrl.trim());
  }
  const dir =
    options?.pgliteDir ??
    process.env.PGLITE_DATA_DIR ??
    path.resolve(__dirname, '../../data/pgdata');
  return new PGliteAdapter(dir);
}

export async function runMigrations(db: DatabaseAdapter): Promise<void> {
  const migrationsDir = path.resolve(__dirname, './migrations');
  const files = fs
    .readdirSync(migrationsDir)
    .filter((file) => file.endsWith('.sql'))
    .sort();
  for (const file of files) {
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
    await db.exec(sql);
  }
}
