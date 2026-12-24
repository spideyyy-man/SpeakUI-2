import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import express, { type Express, type NextFunction, type Request, type Response } from 'express';
import cookieParser from 'cookie-parser';
import { ZodError, z } from 'zod';
import {
  AcknowledgeConceptInputSchema,
  AdminConceptUpsertSchema,
  ChangePasswordInputSchema,
  ConfirmPasswordResetSchema,
  DifficultySchema,
  DomainSlugSchema,
  ExploreSortSchema,
  ExploreStatusFilterSchema,
  LoginInputSchema,
  OnboardingInputSchema,
  PlaygroundConfigurationInputSchema,
  ProgressStatusSchema,
  RegisterInputSchema,
  RequestPasswordResetSchema,
  UpdateInventoryStatusSchema,
  UpdateProfileInputSchema,
  type UserDTO,
} from '../shared/types.js';
import type { DatabaseAdapter } from './db/client.js';
import {
  changeUserPassword,
  completeUserOnboarding,
  confirmPasswordReset,
  createPasswordResetToken,
  deleteUserAccount,
  exportUserData,
  getUserBySessionToken,
  issueEmailVerificationToken,
  loginUser,
  logoutSession,
  registerUser,
  updateUserProfile,
  verifyEmailWithToken,
} from './services/authService.js';
import {
  explorePublishedConcepts,
  getConceptDetailBySlug,
  listAllConceptsForAdmin,
  listDomains,
  listPublishedConcepts,
  upsertConceptRecord,
} from './services/conceptService.js';
import { acknowledgeDiscoveryConcept, getCurrentDiscovery } from './services/discoveryEngine.js';
import {
  getInventoryConceptBySlug,
  getMonthlyCalendarActivity,
  getUserInventory,
  getUserStatistics,
  updateInventoryItemStatus,
} from './services/inventoryAndStatsService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const SESSION_COOKIE_NAME = 'speak_ui_session';

declare global {
  namespace Express {
    interface Request {
      user?: UserDTO | null;
      sessionToken?: string | null;
    }
  }
}

function setSessionCookie(res: Response, token: string): void {
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && process.env.SECURE_COOKIES !== 'false',
    maxAge: 1000 * 60 * 60 * 24 * 14,
    path: '/',
  });
}

function clearSessionCookie(res: Response): void {
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
  });
}

function extractToken(req: Request): string | null {
  const cookieToken = req.cookies?.[SESSION_COOKIE_NAME];
  if (typeof cookieToken === 'string' && cookieToken.length > 0) {
    return cookieToken;
  }
  const authHeader = req.headers.authorization;
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
}

function createRateLimiter(maxRequests: number, windowMs: number) {
  const hits = new Map<string, { count: number; resetAt: number }>();
  const MAX_KEYS = 5000;
  return (req: Request, res: Response, next: NextFunction): void => {
    if (process.env.DISABLE_RATE_LIMIT === 'true') {
      next();
      return;
    }
    const now = Date.now();
    if (hits.size > MAX_KEYS) {
      for (const [k, v] of hits.entries()) {
        if (v.resetAt <= now) hits.delete(k);
      }
      if (hits.size > MAX_KEYS) {
        const oldestKey = hits.keys().next().value;
        if (oldestKey) hits.delete(oldestKey);
      }
    }
    // One spelling per address: the router also answers "/LOGIN" and "/login/".
    const key = `${req.ip ?? 'local'}:${req.path.toLowerCase().replace(/\/+$/, '')}`;
    const record = hits.get(key);
    if (!record || record.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }
    if (record.count >= maxRequests) {
      res.status(429).json({
        error: {
          code: 'RATE_LIMITED',
          message: 'Too many requests. Please wait a moment and try again.',
        },
      });
      return;
    }
    record.count += 1;
    next();
  };
}

/** Centralized safe error handler */
export function handleError(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  res.setHeader('Cache-Control', 'no-store'); // the route may already have called its answer shareable
  if (err instanceof ZodError) {
    res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: err.issues[0]?.message ?? 'Invalid request input.',
        issues: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
      },
    });
    return;
  }

  const statusObj = err as { statusCode?: number; code?: string; message?: string };
  const statusCode =
    typeof statusObj?.statusCode === 'number' && statusObj.statusCode >= 400
      ? statusObj.statusCode
      : 500;
  const code = statusObj?.code ?? (statusCode === 500 ? 'INTERNAL_ERROR' : 'REQUEST_ERROR');
  const message =
    statusCode === 500
      ? 'An unexpected server error occurred. Please try again.'
      : statusObj?.message ?? 'Request could not be completed.';

  if (statusCode === 500 && process.env.NODE_ENV !== 'test') {
    console.error('[SpeakUI Error]', err);
  }

  res.status(statusCode).json({ error: { code, message } });
}

/** Where the public library is read from: the database, or the seed files when there is none (server/catalogue.ts). */
export interface CatalogueSource {
  listDomains: () => ReturnType<typeof listDomains>;
  listPublishedConcepts: (
    filters: Parameters<typeof listPublishedConcepts>[1]
  ) => ReturnType<typeof listPublishedConcepts>;
  explorePublishedConcepts: (
    options: NonNullable<Parameters<typeof explorePublishedConcepts>[1]>
  ) => ReturnType<typeof explorePublishedConcepts>;
  getConceptDetailBySlug: (
    slug: string,
    options: Parameters<typeof getConceptDetailBySlug>[2]
  ) => ReturnType<typeof getConceptDetailBySlug>;
}

export function createBaseApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(express.json({ limit: '512kb' }));
  app.use(cookieParser());

  // Security headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  return app;
}

/** Matching looks at every word of a search, so a pasted page of text would tie the server up. */
const searchOf = (req: Request) => (typeof req.query.search === 'string' ? req.query.search.slice(0, 100) : undefined);

/** For an answer that is the same for everyone: the CDN keeps it 5 minutes, then refreshes it in the background. */
const sharedFor = (seconds: number) => `public, max-age=${seconds}, s-maxage=300, stale-while-revalidate=3600`;

/** Without accounts nothing is personal, so even answers that could carry someone's progress may be shared. */
export function addCatalogueRoutes(app: Express, source: CatalogueSource, { accounts = true } = {}): void {
  const setPersonalCaching = (req: Request, res: Response) => {
    if (!accounts) {
      res.setHeader('Cache-Control', sharedFor(30));
      return;
    }
    res.vary('Cookie'); // a copy cached before signing in lacks the person's progress
    res.setHeader('Cache-Control', req.user ? 'no-store, private' : 'public, max-age=30');
  };

  // ================= PUBLIC DOMAINS & CONCEPTS =================
  app.get('/api/domains', async (_req, res, next) => {
    try {
      res.setHeader('Cache-Control', sharedFor(60));
      const domains = await source.listDomains();
      res.json({ domains });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/concepts', async (req, res, next) => {
    try {
      res.setHeader('Cache-Control', sharedFor(30));
      const domainParam = typeof req.query.domain === 'string' ? req.query.domain : undefined;
      const domainSlug = domainParam ? DomainSlugSchema.parse(domainParam) : undefined;
      const limit =
        req.query.limit !== undefined
          ? z.coerce.number().int().min(1).max(500).parse(req.query.limit)
          : 60;
      const offset =
        req.query.offset !== undefined
          ? z.coerce.number().int().min(0).max(10000).parse(req.query.offset)
          : 0;

      const result = await source.listPublishedConcepts({ domainSlug, limit, offset });
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/explore', async (req, res, next) => {
    try {
      setPersonalCaching(req, res);

      const search = searchOf(req);
      const rawDomain = typeof req.query.domain === 'string' ? req.query.domain : 'all';
      const domain = rawDomain === 'all' ? 'all' : DomainSlugSchema.parse(rawDomain);
      const rawDifficulty =
        typeof req.query.difficulty === 'string' ? req.query.difficulty : 'all';
      const difficulty =
        rawDifficulty === 'all' ? 'all' : DifficultySchema.parse(rawDifficulty);
      const rawStatus = typeof req.query.status === 'string' ? req.query.status : 'all';
      const status = ExploreStatusFilterSchema.parse(rawStatus);
      const rawSort = typeof req.query.sort === 'string' ? req.query.sort : 'featured';
      const sort = ExploreSortSchema.parse(rawSort);
      const page =
        req.query.page !== undefined
          ? z.coerce.number().int().min(1).max(10000).parse(req.query.page)
          : 1;
      const pageSize =
        req.query.pageSize !== undefined
          ? z.coerce.number().int().min(1).max(500).parse(req.query.pageSize)
          : 18;

      const payload = await source.explorePublishedConcepts({
        userId: req.user?.id ?? null,
        search,
        domain,
        difficulty,
        status,
        sort,
        page,
        pageSize,
      });
      res.json(payload);
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/concepts/:slug', async (req, res, next) => {
    try {
      setPersonalCaching(req, res);
      const slug = z.string().min(1).max(100).parse(req.params.slug);
      const concept = await source.getConceptDetailBySlug(slug, {
        userId: req.user?.id ?? null,
        allowUnpublished: req.user?.role === 'admin',
      });
      if (!concept) {
        res.setHeader('Cache-Control', 'no-store'); // it may be published a minute from now
        res.status(404).json({
          error: { code: 'NOT_FOUND', message: 'Concept not found or unpublished.' },
        });
        return;
      }
      res.json({ concept });
    } catch (err) {
      next(err);
    }
  });
}

export function createApp(db: DatabaseAdapter) {
  const app = createBaseApp();

  // Attach authenticated user if session exists
  app.use(async (req, _res, next) => {
    try {
      const token = extractToken(req);
      req.sessionToken = token;
      req.user = token ? await getUserBySessionToken(db, token) : null;
      next();
    } catch (err) {
      next(err);
    }
  });

  const requireAuth = (req: Request, res: Response, next: NextFunction): void => {
    res.setHeader('Cache-Control', 'no-store, private');
    if (!req.user) {
      res.status(401).json({
        error: { code: 'UNAUTHORIZED', message: 'Please sign in to continue.' },
      });
      return;
    }
    next();
  };

  const requireAdmin = (req: Request, res: Response, next: NextFunction): void => {
    res.setHeader('Cache-Control', 'no-store, private');
    if (!req.user) {
      res.status(401).json({
        error: { code: 'UNAUTHORIZED', message: 'Authentication required.' },
      });
      return;
    }
    if (req.user.role !== 'admin') {
      res.status(403).json({
        error: { code: 'FORBIDDEN', message: 'Administrator privileges are required.' },
      });
      return;
    }
    next();
  };

  const authRateLimit = createRateLimiter(35, 60_000);

  // Healthcheck
  app.get('/api/health', async (_req, res, next) => {
    try {
      await db.query('SELECT 1 AS ok');
      res.json({ status: 'ok', accounts: true, timestamp: new Date().toISOString() });
    } catch (err) {
      next(err);
    }
  });

  // ================= AUTHENTICATION =================
  app.post('/api/auth/register', authRateLimit, async (req, res, next) => {
    try {
      res.setHeader('Cache-Control', 'no-store, private');
      const input = RegisterInputSchema.parse(req.body);
      const { user, sessionToken, verificationToken } = await registerUser(db, input);
      setSessionCookie(res, sessionToken);
      res.status(201).json({
        user,
        verificationPreviewToken:
          process.env.EXPOSE_AUTH_PREVIEW_TOKENS === 'true' ? verificationToken : undefined,
      });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/auth/login', authRateLimit, async (req, res, next) => {
    try {
      res.setHeader('Cache-Control', 'no-store, private');
      const input = LoginInputSchema.parse(req.body);
      const { user, sessionToken } = await loginUser(db, input);
      setSessionCookie(res, sessionToken);
      res.json({ user });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/auth/logout', async (req, res, next) => {
    try {
      res.setHeader('Cache-Control', 'no-store, private');
      await logoutSession(db, req.sessionToken);
      clearSessionCookie(res);
      res.json({ loggedOut: true });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/auth/me', (req, res) => {
    res.setHeader('Cache-Control', 'no-store, private');
    res.json({ user: req.user ?? null, accounts: true });
  });

  app.post('/api/auth/onboarding', requireAuth, async (req, res, next) => {
    try {
      const input = OnboardingInputSchema.parse(req.body);
      const user = await completeUserOnboarding(db, req.user!.id, input);
      res.json({ user });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/auth/verify-email', authRateLimit, async (req, res, next) => {
    try {
      const { token } = z.object({ token: z.string().min(10).max(200) }).parse(req.body);
      const user = await verifyEmailWithToken(db, token);
      res.json({ user });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/auth/resend-verification', requireAuth, authRateLimit, async (req, res, next) => {
    try {
      const token = await issueEmailVerificationToken(db, req.user!.id);
      res.json({
        sent: true,
        verificationPreviewToken:
          process.env.EXPOSE_AUTH_PREVIEW_TOKENS === 'true' ? token : undefined,
      });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/auth/forgot-password', authRateLimit, async (req, res, next) => {
    try {
      const { email } = RequestPasswordResetSchema.parse(req.body);
      const result = await createPasswordResetToken(db, email);
      res.json({
        issued: result.issued,
        resetPreviewToken:
          process.env.EXPOSE_AUTH_PREVIEW_TOKENS === 'true' ? result.resetToken : undefined,
      });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/auth/reset-password', authRateLimit, async (req, res, next) => {
    try {
      const input = ConfirmPasswordResetSchema.parse(req.body);
      await confirmPasswordReset(db, input.token, input.newPassword);
      res.json({ reset: true });
    } catch (err) {
      next(err);
    }
  });

  app.patch('/api/auth/profile', requireAuth, async (req, res, next) => {
    try {
      const input = UpdateProfileInputSchema.parse(req.body);
      const user = await updateUserProfile(db, req.user!.id, input);
      res.json({ user });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/auth/change-password', requireAuth, async (req, res, next) => {
    try {
      const input = ChangePasswordInputSchema.parse(req.body);
      await changeUserPassword(
        db,
        req.user!.id,
        input.currentPassword,
        input.newPassword,
        req.sessionToken
      );
      res.json({ updated: true });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/auth/export', requireAuth, async (req, res, next) => {
    try {
      const payload = await exportUserData(db, req.user!.id);
      res.json(payload);
    } catch (err) {
      next(err);
    }
  });

  app.delete('/api/auth/account', requireAuth, async (req, res, next) => {
    try {
      const { confirmText } = z.object({ confirmText: z.literal('DELETE') }).parse(req.body);
      void confirmText;
      await deleteUserAccount(db, req.user!.id);
      clearSessionCookie(res);
      res.json({ deleted: true });
    } catch (err) {
      next(err);
    }
  });

  addCatalogueRoutes(app, {
    listDomains: () => listDomains(db),
    listPublishedConcepts: (filters) => listPublishedConcepts(db, filters),
    explorePublishedConcepts: (options) => explorePublishedConcepts(db, options),
    getConceptDetailBySlug: (slug, options) => getConceptDetailBySlug(db, slug, options),
  });

  // ================= DISCOVERY ENGINE =================
  app.get('/api/discovery/current', requireAuth, async (req, res, next) => {
    try {
      const timezone = typeof req.query.timezone === 'string' ? req.query.timezone : 'UTC';
      const discovery = await getCurrentDiscovery(db, req.user!.id, timezone);
      res.json(discovery);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/discovery/acknowledge', requireAuth, async (req, res, next) => {
    try {
      const headerKey =
        typeof req.headers['idempotency-key'] === 'string'
          ? req.headers['idempotency-key']
          : undefined;
      const parsed = AcknowledgeConceptInputSchema.parse({
        ...req.body,
        idempotencyKey: req.body?.idempotencyKey ?? headerKey,
      });
      const result = await acknowledgeDiscoveryConcept(db, {
        userId: req.user!.id,
        conceptId: parsed.conceptId,
        action: parsed.action,
        timezone: parsed.timezone,
        idempotencyKey: parsed.idempotencyKey,
      });
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  // ================= INVENTORY =================
  app.get('/api/inventory', requireAuth, async (req, res, next) => {
    try {
      const search = searchOf(req);
      const rawStatus = typeof req.query.status === 'string' ? req.query.status : 'all';
      const status =
        rawStatus === 'all' ? 'all' : ProgressStatusSchema.parse(rawStatus);
      const rawDomain = typeof req.query.domain === 'string' ? req.query.domain : 'all';
      const domain = rawDomain === 'all' ? 'all' : DomainSlugSchema.parse(rawDomain);
      const rawSort = typeof req.query.sort === 'string' ? req.query.sort : 'recent';
      const sort = z.enum(['recent', 'alphabetical', 'importance']).parse(rawSort);
      const page =
        req.query.page !== undefined
          ? z.coerce.number().int().min(1).max(10000).parse(req.query.page)
          : 1;
      const pageSize =
        req.query.pageSize !== undefined
          ? z.coerce.number().int().min(1).max(60).parse(req.query.pageSize)
          : 18;

      const payload = await getUserInventory(db, req.user!.id, {
        search,
        status,
        domain,
        sort,
        page,
        pageSize,
      });
      res.json(payload);
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/inventory/:slug', requireAuth, async (req, res, next) => {
    try {
      const slug = z.string().min(1).max(100).parse(req.params.slug);
      const detail = await getInventoryConceptBySlug(db, req.user!.id, slug);
      if (!detail) {
        res.status(404).json({
          error: {
            code: 'INVENTORY_ITEM_NOT_FOUND',
            message: 'This concept has not been added to your inventory yet.',
          },
        });
        return;
      }
      res.json(detail);
    } catch (err) {
      next(err);
    }
  });

  app.patch('/api/inventory/:slug/status', requireAuth, async (req, res, next) => {
    try {
      const slug = z.string().min(1).max(100).parse(req.params.slug);
      const input = UpdateInventoryStatusSchema.parse(req.body);
      const result = await updateInventoryItemStatus(
        db,
        req.user!.id,
        slug,
        input.status,
        input.timezone
      );
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  // ================= CALENDAR & STATISTICS =================
  app.get('/api/calendar', requireAuth, async (req, res, next) => {
    try {
      const now = new Date();
      const year = req.query.year
        ? z.number().int().min(2020).max(2100).parse(Number(req.query.year))
        : now.getUTCFullYear();
      const month = req.query.month
        ? z.number().int().min(1).max(12).parse(Number(req.query.month))
        : now.getUTCMonth() + 1;
      const timezone = typeof req.query.timezone === 'string' ? req.query.timezone : 'UTC';

      const payload = await getMonthlyCalendarActivity(db, req.user!.id, year, month, timezone);
      res.json(payload);
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/statistics', requireAuth, async (req, res, next) => {
    try {
      const timezone = typeof req.query.timezone === 'string' ? req.query.timezone : 'UTC';
      const stats = await getUserStatistics(db, req.user!.id, timezone);
      res.json(stats);
    } catch (err) {
      next(err);
    }
  });

  // ================= ADMINISTRATION =================
  app.get('/api/admin/concepts', requireAdmin, async (_req, res, next) => {
    try {
      const concepts = await listAllConceptsForAdmin(db);
      res.json({ concepts });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/admin/concepts/:slug', requireAdmin, async (req, res, next) => {
    try {
      const slug = z.string().min(1).max(100).parse(req.params.slug);
      const concept = await getConceptDetailBySlug(db, slug, {
        userId: req.user!.id,
        allowUnpublished: true,
      });
      if (!concept) {
        res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Concept not found.' } });
        return;
      }
      res.json({ concept });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/admin/validate-playground', requireAdmin, (req, res) => {
    const parsed = PlaygroundConfigurationInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        valid: false,
        issues: parsed.error.issues.map((i) => ({
          path: i.path.join('.'),
          message: i.message,
        })),
      });
      return;
    }
    res.json({ valid: true, normalized: parsed.data });
  });

  app.post('/api/admin/concepts', requireAdmin, async (req, res, next) => {
    try {
      const input = AdminConceptUpsertSchema.parse(req.body);
      const conceptId = await db.withTransaction(async (tx) => upsertConceptRecord(tx, input));
      const concept = await getConceptDetailBySlug(db, input.slug, {
        userId: req.user!.id,
        allowUnpublished: true,
      });
      res.status(201).json({ conceptId, concept });
    } catch (err) {
      next(err);
    }
  });

  app.put('/api/admin/concepts/:slug', requireAdmin, async (req, res, next) => {
    try {
      const slugParam = z.string().min(1).max(100).parse(req.params.slug);
      const input = AdminConceptUpsertSchema.parse({ ...req.body, slug: slugParam });
      const conceptId = await db.withTransaction(async (tx) => upsertConceptRecord(tx, input));
      const concept = await getConceptDetailBySlug(db, input.slug, {
        userId: req.user!.id,
        allowUnpublished: true,
      });
      res.json({ conceptId, concept });
    } catch (err) {
      next(err);
    }
  });

  app.patch('/api/admin/concepts/:id/publish', requireAdmin, async (req, res, next) => {
    try {
      const id = z.string().uuid().parse(req.params.id);
      const { isPublished } = z.object({ isPublished: z.boolean() }).parse(req.body);
      await db.withTransaction(async (tx) => {
        await tx.query(`UPDATE concepts SET is_published = $2, updated_at = NOW() WHERE id = $1`, [
          id,
          isPublished,
        ]);
        if (!isPublished) {
          await tx.query(
            `UPDATE discovery_state SET current_concept_id = NULL, updated_at = NOW() WHERE current_concept_id = $1`,
            [id]
          );
        }
      });
      res.json({ id, isPublished });
    } catch (err) {
      next(err);
    }
  });

  app.patch('/api/admin/concepts/:id/archive', requireAdmin, async (req, res, next) => {
    try {
      const id = z.string().uuid().parse(req.params.id);
      const { isArchived } = z.object({ isArchived: z.boolean() }).parse(req.body);
      await db.withTransaction(async (tx) => {
        await tx.query(
          `UPDATE concepts
           SET is_archived = $2,
               is_published = CASE WHEN $2 = TRUE THEN FALSE ELSE is_published END,
               updated_at = NOW()
           WHERE id = $1`,
          [id, isArchived]
        );
        if (isArchived) {
          await tx.query(
            `UPDATE discovery_state SET current_concept_id = NULL, updated_at = NOW() WHERE current_concept_id = $1`,
            [id]
          );
        }
      });
      res.json({ id, isArchived });
    } catch (err) {
      next(err);
    }
  });

  app.patch('/api/admin/concepts/:id/importance', requireAdmin, async (req, res, next) => {
    try {
      const id = z.string().uuid().parse(req.params.id);
      const { importanceScore } = z
        .object({ importanceScore: z.number().int().min(1).max(100) })
        .parse(req.body);
      await db.query(
        `UPDATE concepts SET importance_score = $2, updated_at = NOW() WHERE id = $1`,
        [id, importanceScore]
      );
      res.json({ id, importanceScore });
    } catch (err) {
      next(err);
    }
  });

  // Serve built SPA in production / E2E mode
  const distPath = path.resolve(__dirname, '../dist');
  if (fs.existsSync(distPath)) {
    app.use(express.static(distPath, { redirect: false }));
    app.get(/^\/(?!api|assets\/).*/, (req, res) => {
      // A lesson or path has a file of its own (scripts/prerender.ts); every other address gets the app's.
      res.sendFile(path.posix.join(req.path, 'index.html'), { root: distPath }, (err) => {
        if (err && !res.headersSent) res.sendFile(path.join(distPath, 'index.html'));
      });
    });
  }

  app.use(handleError);

  return app;
}
