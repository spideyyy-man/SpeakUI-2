import { z } from 'zod';
import {
  AcknowledgeConceptInputSchema,
  type ConceptDetailDTO,
  type DiscoveryPayloadDTO,
  DomainSlugSchema,
  type DomainDTO,
  ExperienceLevelSchema,
  type ExploreResponseDTO,
  ExploreStatusFilterSchema,
  OnboardingInputSchema,
  type ProgressStatus,
  ProgressStatusSchema,
  UpdateInventoryStatusSchema,
  UpdateProfileInputSchema,
  type UserDTO,
  UserPreferencesSchema,
} from '@shared/types';
import { sanitizeTimezone, selectWeightedConcept } from '@shared/discovery';
// Types only: they hold every answer below to the exact shape of the server's.
import type { acknowledgeDiscoveryConcept } from '../../server/services/discoveryEngine';
import type {
  getInventoryConceptBySlug,
  getMonthlyCalendarActivity,
  getUserInventory,
  getUserStatistics,
  updateInventoryItemStatus,
} from '../../server/services/inventoryAndStatsService';
import { ApiRequestError, getBrowserTimezone } from './api';
import { type Backup, mergePractice, parseBackup } from './backup';
import { parseLog } from './practice';
import { PRACTICE_KEY } from './storage';

/**
 * Learning without an account: the visitor's progress is kept in this browser and answered here, in the server's
 * shapes and by its rules (server/services/discoveryEngine.ts, inventoryAndStatsService.ts). Lessons come from the
 * public API. Progress is keyed by slug, because concept ids differ between servers.
 */

type Answer<T extends (...args: never[]) => Promise<unknown>> = NonNullable<Awaited<ReturnType<T>>>;

export const GUEST_STORAGE_KEY = 'speakui_guest_v1';
const CATALOGUE_TTL_MS = 5 * 60_000;

const Timestamp = z.string().refine((s) => !Number.isNaN(Date.parse(s)));
const ProgressSchema = z.object({
  status: ProgressStatusSchema,
  first: Timestamp,
  last: Timestamp,
  version: z.number().int().catch(1),
});
const EventSchema = z.object({
  id: z.string(),
  slug: z.string(),
  action: ProgressStatusSchema,
  kind: z.enum(['discovery', 'status_correction']),
  at: Timestamp,
  timezone: z.string().catch('UTC'),
  version: z.number().int().catch(1),
  key: z.string().optional(),
});
type GuestProgress = z.infer<typeof ProgressSchema>;
type GuestEvent = z.infer<typeof EventSchema>;

interface GuestState {
  createdAt: string;
  displayName: string;
  experienceLevel: UserDTO['experienceLevel'];
  interests: UserDTO['interests'];
  preferences: UserDTO['preferences'];
  currentSlug: string | null;
  progress: Record<string, GuestProgress>;
  history: GuestEvent[];
  /** The account this progress is moving to, so an interrupted move can finish on the next visit. */
  movingTo: string | null;
}

/** One damaged entry is dropped on its own, so it never costs the rest of someone's progress. */
const valid = <T>(schema: z.ZodType<T, z.ZodTypeDef, any>, values: unknown[]): T[] =>
  values.flatMap((value) => {
    const parsed = schema.safeParse(value);
    return parsed.success ? [parsed.data] : [];
  });

function parseState(raw: string | null, now: () => Date): GuestState {
  let stored: unknown = null;
  try {
    stored = JSON.parse(raw ?? 'null');
  } catch {
    // Unreadable text: start afresh.
  }
  const s = (stored && typeof stored === 'object' ? stored : {}) as Record<string, unknown>;
  const progress = s.progress && typeof s.progress === 'object' ? Object.entries(s.progress) : [];
  const pick = <T>(schema: z.ZodType<T, z.ZodTypeDef, any>, value: unknown, fallback: T): T =>
    valid(schema, [value])[0] ?? fallback;
  return {
    createdAt: pick(Timestamp, s.createdAt, now().toISOString()),
    displayName: pick(z.string().trim().min(1).max(80), s.displayName, 'Guest'),
    experienceLevel: pick(ExperienceLevelSchema.nullable(), s.experienceLevel, null),
    interests: valid(DomainSlugSchema, Array.isArray(s.interests) ? s.interests : []),
    preferences: pick(UserPreferencesSchema, s.preferences, {
      theme: 'light',
      reducedMotion: false,
      timezone: getBrowserTimezone(),
    }),
    currentSlug: pick(z.string().nullable(), s.currentSlug, null),
    progress: Object.fromEntries(
      progress.flatMap(([slug, value]) => valid(ProgressSchema, [value]).map((p) => [slug, p]))
    ),
    history: valid(EventSchema, Array.isArray(s.history) ? s.history : []),
    movingTo: pick(z.string().nullable(), s.movingTo, null),
  };
}

const dayFormats = new Map<string, Intl.DateTimeFormat>();
/** The calendar day (YYYY-MM-DD) a moment falls on in a time zone. */
function localDay(at: string | Date, timeZone: string): string {
  let format = dayFormats.get(timeZone);
  if (!format) {
    // Swedish writes dates as YYYY-MM-DD. Kept, because making one costs far more than using it.
    format = new Intl.DateTimeFormat('sv-SE', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' });
    dayFormats.set(timeZone, format);
  }
  return format.format(new Date(at));
}

/** Two copies of one person's progress as one: for a word in both the newer answer counts, and no event is lost. */
function combine(mine: GuestState, theirs: GuestState): GuestState {
  const progress = { ...theirs.progress };
  for (const [slug, p] of Object.entries(mine.progress)) {
    const other = progress[slug];
    if (!other) {
      progress[slug] = p;
      continue;
    }
    progress[slug] = {
      ...(Date.parse(other.last) > Date.parse(p.last) ? other : p),
      first: Date.parse(other.first) < Date.parse(p.first) ? other.first : p.first,
    };
  }
  const seen = new Set(theirs.history.map((e) => `${e.slug} ${Date.parse(e.at)}`));
  const history = [...theirs.history, ...mine.history.filter((e) => !seen.has(`${e.slug} ${Date.parse(e.at)}`))];
  return { ...mine, progress, history: history.sort((a, b) => newestFirst(b.at, a.at)) };
}

const newestFirst = (a: string, b: string) => Date.parse(b) - Date.parse(a);
const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

export function createGuest(deps: {
  /** Called each time, because reading `window.localStorage` itself can throw. */
  storage: () => Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
  /** The real API. */
  fetchJson: <T>(path: string, init?: RequestInit) => Promise<T>;
  now?: () => Date;
  rng?: () => number;
}) {
  const now = deps.now ?? (() => new Date());
  // Holds the progress when the browser refuses to store it, until the tab closes, and what was stored at that moment.
  let unsaved: { state: GuestState; stored: string | null } | null = null;
  // The last library that arrived, for when a refresh fails: learning goes on without a connection.
  let lastLibrary: Map<string, ConceptDetailDTO> | null = null;
  let catalogue: { at: number; load: Promise<Map<string, ConceptDetailDTO>> } | null = null;

  function stored(): string | null {
    try {
      return deps.storage().getItem(GUEST_STORAGE_KEY);
    } catch {
      return null; // Storage is blocked: a new guest each visit.
    }
  }

  function read(): GuestState {
    const raw = stored();
    if (unsaved && raw !== unsaved.stored) {
      // Another tab has saved since: keep both tabs' words. Nothing there now means they were deleted on purpose.
      unsaved = raw === null ? null : { state: combine(unsaved.state, parseState(raw, now)), stored: raw };
    }
    return unsaved ? unsaved.state : parseState(raw, now);
  }

  function write(state: GuestState): void {
    try {
      deps.storage().setItem(GUEST_STORAGE_KEY, JSON.stringify(state));
      unsaved = null;
    } catch {
      unsaved = { state, stored: stored() };
    }
  }

  function clear(): void {
    unsaved = null;
    try {
      deps.storage().removeItem(GUEST_STORAGE_KEY);
    } catch {
      // Nothing was stored.
    }
  }

  /** Every published lesson by slug, in the server's importance order. */
  function loadCatalogue(): Promise<Map<string, ConceptDetailDTO>> {
    if (catalogue && now().getTime() - catalogue.at < CATALOGUE_TTL_MS) return catalogue.load;
    type Page = { items: ConceptDetailDTO[]; total: number };
    const page = (offset: number) => deps.fetchJson<Page>(`/api/concepts?limit=500&offset=${offset}`);
    const fresh = (async () => {
      const first = await page(0);
      const offsets = Array.from({ length: Math.ceil(first.total / 500) - 1 }, (_, i) => (i + 1) * 500);
      const rest = await Promise.all(offsets.map(page));
      return new Map([first, ...rest].flatMap((p) => p.items).map((c) => [c.slug, c] as const));
    })();
    const load = fresh.then(
      (library) => (lastLibrary = library),
      (err: unknown) => {
        catalogue = null; // try again on the next request
        if (lastLibrary) return lastLibrary;
        throw err;
      }
    );
    catalogue = { at: now().getTime(), load };
    return load;
  }

  function user(): UserDTO {
    const s = read();
    return {
      id: 'guest',
      email: '',
      displayName: s.displayName,
      avatarUrl: null,
      experienceLevel: s.experienceLevel,
      interests: s.interests,
      onboardingCompleted: true,
      emailVerified: false,
      role: 'member',
      preferences: s.preferences,
      createdAt: s.createdAt,
    };
  }

  /** Progress on lessons that are still published, which is all a guest can open. */
  function known(state: GuestState, lessons: Map<string, ConceptDetailDTO>) {
    return Object.entries(state.progress).flatMap(([slug, progress]) => {
      const concept = lessons.get(slug);
      return concept ? [{ concept, progress }] : [];
    });
  }

  function withProgress(
    concept: ConceptDetailDTO,
    state: GuestState,
    lessons: Map<string, ConceptDetailDTO>
  ): ConceptDetailDTO {
    const mine = state.progress[concept.slug];
    const relatedSlug = concept.relatedConceptSlug;
    const related = relatedSlug ? lessons.get(relatedSlug) : undefined;
    const relatedMine = relatedSlug ? state.progress[relatedSlug] : undefined;
    return {
      ...concept,
      userProgress: mine
        ? {
            status: mine.status,
            firstAcknowledgedAt: mine.first,
            lastAcknowledgedAt: mine.last,
            acknowledgedContentVersion: mine.version,
          }
        : null,
      relatedAcknowledged:
        related && relatedMine
          ? {
              slug: related.slug,
              title: related.title,
              acknowledgedStatus: relatedMine.status,
              firstAcknowledgedAt: relatedMine.first,
            }
          : null,
    };
  }

  /** Today's concept: the one already waiting, or a new pick saved at once, so a refresh never changes it. */
  function discovery(state: GuestState, lessons: Map<string, ConceptDetailDTO>, timezone: string): DiscoveryPayloadDTO {
    const waiting = [...lessons.values()].filter((c) => !state.progress[c.slug]);
    let concept = waiting.find((c) => c.slug === state.currentSlug) ?? null;
    if (!concept) {
      const last = state.history.at(-1);
      const chosen = selectWeightedConcept(
        waiting
          .map((c) => ({ id: c.id, slug: c.slug, domainSlug: c.domain.slug, importanceScore: c.importanceScore }))
          .sort((a, b) => b.importanceScore - a.importanceScore || compare(a.slug, b.slug)),
        {
          preferredDomains: state.interests,
          lastDomainSlug: (last && lessons.get(last.slug)?.domain.slug) ?? null,
          rng: deps.rng,
        }
      );
      concept = (chosen && lessons.get(chosen.slug)) ?? null;
      state.currentSlug = concept?.slug ?? null;
      write(state);
    }

    const mine = known(state, lessons);
    const learned = mine.filter((k) => k.progress.status === 'learned').length;
    const tz = sanitizeTimezone(timezone);
    const today = localDay(now(), tz);
    return {
      currentDateIso: now().toISOString(),
      completedAll: concept === null,
      concept: concept && withProgress(concept, state, lessons),
      progressSummary: {
        totalPublished: lessons.size,
        totalAcknowledged: mine.length,
        learnedCount: learned,
        alreadyKnownCount: mine.length - learned,
        acknowledgedToday: new Set(state.history.filter((e) => localDay(e.at, tz) === today).map((e) => e.slug)).size,
        remainingCount: waiting.length,
      },
    };
  }

  function record(state: GuestState, concept: ConceptDetailDTO, event: Pick<GuestEvent, 'action' | 'kind' | 'timezone' | 'key'>) {
    const at = now().toISOString();
    state.progress[concept.slug] = {
      status: event.action,
      first: state.progress[concept.slug]?.first ?? at,
      last: at,
      version: concept.contentVersion,
    };
    state.history.push({
      ...event,
      id: `guest-${state.history.length}-${Date.parse(at)}`,
      slug: concept.slug,
      at,
      version: concept.contentVersion,
    });
  }

  async function acknowledge(body: unknown): Promise<Answer<typeof acknowledgeDiscoveryConcept>> {
    const input = AcknowledgeConceptInputSchema.parse(body);
    const lessons = await loadCatalogue();
    const concept = [...lessons.values()].find((c) => c.id === input.conceptId);
    if (!concept) {
      throw new ApiRequestError('Concept is unavailable or no longer published', 404, 'CONCEPT_UNAVAILABLE');
    }

    // Nothing is awaited from here on, so two tabs cannot overwrite each other's answers.
    const state = read();
    const sameKey = input.idempotencyKey && state.history.find((e) => e.key === input.idempotencyKey);
    const justNow = state.history.some(
      (e) => e.slug === concept.slug && e.action === input.action && now().getTime() - Date.parse(e.at) < 3000
    );
    const repeated = Boolean(sameKey) || justNow;
    if (!repeated) {
      // The first word saved is the moment to ask the browser not to tidy this away; a refusal changes nothing.
      if (Object.keys(state.progress).length === 0) {
        void globalThis.navigator?.storage?.persist?.().catch(() => false);
      }
      record(state, concept, {
        action: input.action,
        // A word is discovered once; a second answer changes it and must not count towards another day.
        kind: state.progress[concept.slug] ? 'status_correction' : 'discovery',
        timezone: sanitizeTimezone(input.timezone),
        key: input.idempotencyKey,
      });
      write(state);
    }
    return {
      acknowledgedConceptId: concept.id,
      status: sameKey ? sameKey.action : input.action,
      idempotentReplay: repeated,
      nextDiscovery: discovery(state, lessons, input.timezone),
    };
  }

  async function correctStatus(slug: string, body: unknown): Promise<Answer<typeof updateInventoryItemStatus>> {
    const input = UpdateInventoryStatusSchema.parse(body);
    const concept = (await loadCatalogue()).get(slug);
    const state = read();
    const mine = state.progress[slug];
    if (!concept || !mine) throw new ApiRequestError('Concept is not in your inventory', 404);
    if (mine.status !== input.status) {
      record(state, concept, {
        action: input.status,
        kind: 'status_correction',
        timezone: sanitizeTimezone(input.timezone),
      });
      write(state);
    }
    return { status: input.status, lastAcknowledgedAt: state.progress[slug]!.last };
  }

  async function inventory(q: URLSearchParams): Promise<Answer<typeof getUserInventory>> {
    const [lessons, domains] = await Promise.all([loadCatalogue(), loadDomains()]);
    const { page, pageSize } = pageOf(q);
    const all = known(read(), lessons);
    const status = q.get('status') ?? 'all';
    const domain = q.get('domain') ?? 'all';
    const search = q.get('search')?.trim().toLowerCase() ?? '';
    const recent = (a: (typeof all)[number], b: (typeof all)[number]) => newestFirst(a.progress.last, b.progress.last);

    const found = all
      .filter(
        ({ concept: c, progress: p }) =>
          (status === 'all' || p.status === status) &&
          (domain === 'all' || c.domain.slug === domain) &&
          [c.title, c.shortDescription, c.plainIntent, ...c.vocabulary.flatMap((v) => [v.term, v.definition, v.aiPromptCue])]
            .some((text) => text.toLowerCase().includes(search))
      )
      .sort((a, b) => {
        if (q.get('sort') === 'alphabetical') return compare(a.concept.title.toLowerCase(), b.concept.title.toLowerCase());
        if (q.get('sort') === 'importance') return b.concept.importanceScore - a.concept.importanceScore || recent(a, b);
        return recent(a, b);
      });

    const learnedCount = all.filter((k) => k.progress.status === 'learned').length;
    return {
      items: found.slice((page - 1) * pageSize, page * pageSize).map(({ concept: c, progress: p }) => ({
        conceptId: c.id,
        slug: c.slug,
        title: c.title,
        shortDescription: c.shortDescription,
        plainIntent: c.plainIntent,
        domainSlug: c.domain.slug,
        domainName: c.domain.name,
        difficulty: c.difficulty,
        importanceScore: c.importanceScore,
        rendererType: c.playground.rendererType,
        status: p.status,
        firstAcknowledgedAt: p.first,
        lastAcknowledgedAt: p.last,
        acknowledgedContentVersion: p.version,
        latestContentVersion: c.contentVersion,
        isArchived: c.isArchived,
      })),
      pagination: {
        page,
        pageSize,
        totalFiltered: found.length,
        totalPages: Math.max(1, Math.ceil(found.length / pageSize)),
      },
      summary: {
        totalConcepts: all.length,
        learnedCount,
        alreadyKnownCount: all.length - learnedCount,
        byDomain: domains.map((d) => ({
          domainSlug: d.slug,
          domainName: d.name,
          count: all.filter((k) => k.concept.domain.slug === d.slug).length,
        })),
      },
    };
  }

  async function inventoryItem(slug: string): Promise<Answer<typeof getInventoryConceptBySlug>> {
    const lessons = await loadCatalogue();
    const state = read();
    const concept = lessons.get(slug);
    const mine = state.progress[slug];
    if (!concept || !mine) {
      throw new ApiRequestError(
        'This concept has not been added to your inventory yet.',
        404,
        'INVENTORY_ITEM_NOT_FOUND'
      );
    }
    return {
      concept: withProgress(concept, state, lessons),
      inventoryMeta: {
        status: mine.status,
        firstAcknowledgedAt: mine.first,
        lastAcknowledgedAt: mine.last,
        acknowledgedContentVersion: mine.version,
        latestContentVersion: concept.contentVersion,
        contentUpdatedSinceAck: concept.contentVersion > mine.version,
      },
    };
  }

  async function calendar(q: URLSearchParams): Promise<Answer<typeof getMonthlyCalendarActivity>> {
    const today = now();
    const year = z.coerce.number().int().min(2020).max(2100).parse(q.get('year') ?? today.getUTCFullYear());
    const month = z.coerce.number().int().min(1).max(12).parse(q.get('month') ?? today.getUTCMonth() + 1);
    const timezone = sanitizeTimezone(q.get('timezone') ?? undefined);
    const lessons = await loadCatalogue();

    // Each concept counts once a day, by its latest answer that day.
    const latest = new Map<string, { day: string; event: GuestEvent; concept: ConceptDetailDTO }>();
    for (const event of read().history) {
      const concept = lessons.get(event.slug);
      const day = localDay(event.at, timezone);
      if (concept && day.startsWith(`${year}-${String(month).padStart(2, '0')}-`)) {
        latest.set(`${day} ${event.slug}`, { day, event, concept });
      }
    }

    type Day = Answer<typeof getMonthlyCalendarActivity>['days'][number];
    const days = new Map<string, Day>();
    for (const { day, event, concept } of [...latest.values()].sort((a, b) => newestFirst(b.event.at, a.event.at))) {
      const entry = days.get(day) ?? { date: day, totalEvents: 0, learnedCount: 0, alreadyKnownCount: 0, concepts: [] };
      days.set(day, entry);
      entry.totalEvents += 1;
      entry[event.action === 'learned' ? 'learnedCount' : 'alreadyKnownCount'] += 1;
      entry.concepts.push({
        id: event.id,
        conceptId: concept.id,
        slug: concept.slug,
        title: concept.title,
        domainSlug: concept.domain.slug,
        domainName: concept.domain.name,
        action: event.action,
        occurredAt: event.at,
      });
    }
    return { year, month, timezone, days: [...days.values()] };
  }

  async function statistics(q: URLSearchParams): Promise<Answer<typeof getUserStatistics>> {
    const timezone = sanitizeTimezone(q.get('timezone') ?? undefined);
    const [lessons, domains] = await Promise.all([loadCatalogue(), loadDomains()]);
    const state = read();
    const mine = known(state, lessons);
    const count = (list: Array<{ status: ProgressStatus }>, status: ProgressStatus) =>
      list.filter((item) => item.status === status).length;

    const domainBreakdown = domains.map((d) => {
      const here = mine.filter((k) => k.concept.domain.slug === d.slug).map((k) => k.progress);
      return {
        domainSlug: d.slug,
        domainName: d.name,
        learnedCount: count(here, 'learned'),
        alreadyKnownCount: count(here, 'already_known'),
        totalAcknowledged: here.length,
        publishedInDomain: [...lessons.values()].filter((c) => c.domain.slug === d.slug).length,
      };
    });
    const top = [...domainBreakdown].sort((a, b) => b.totalAcknowledged - a.totalAcknowledged)[0];

    // Corrections change a status, not how much was discovered, so they never count here.
    const discoveries = state.history
      .filter((e) => e.kind === 'discovery' && lessons.has(e.slug))
      .map((e) => ({ ...e, status: e.action, day: localDay(e.at, timezone) }));
    const totals = (prefix: string) => {
      const within = discoveries.filter((e) => e.day.startsWith(prefix));
      return { learnedCount: count(within, 'learned'), alreadyKnownCount: count(within, 'already_known') };
    };
    const [y, m, d] = localDay(now(), timezone).split('-').map(Number) as [number, number, number];

    return {
      totalAcknowledged: mine.length,
      totalLearned: count(mine.map((k) => k.progress), 'learned'),
      totalAlreadyKnown: count(mine.map((k) => k.progress), 'already_known'),
      totalPublishedLibrary: lessons.size,
      mostExploredDomain:
        top && top.totalAcknowledged > 0
          ? { domainSlug: top.domainSlug, domainName: top.domainName, count: top.totalAcknowledged }
          : null,
      domainBreakdown,
      weeklyActivity: [6, 5, 4, 3, 2, 1, 0].map((back) => {
        const date = new Date(Date.UTC(y, m - 1, d - back)).toISOString().slice(0, 10);
        return { date, ...totals(date) };
      }),
      monthlyActivity: [5, 4, 3, 2, 1, 0].map((back) => {
        const month = new Date(Date.UTC(y, m - 1 - back, 1)).toISOString().slice(0, 7);
        return { month, ...totals(month) };
      }),
      recentActivity: discoveries
        .sort((a, b) => newestFirst(a.at, b.at))
        .slice(0, 12)
        .map((e) => {
          const concept = lessons.get(e.slug)!;
          return {
            id: e.id,
            slug: e.slug,
            title: concept.title,
            domainName: concept.domain.name,
            action: e.action,
            occurredAt: e.at,
          };
        }),
    };
  }

  async function explore(q: URLSearchParams): Promise<ExploreResponseDTO> {
    const status = ExploreStatusFilterSchema.parse(q.get('status') ?? 'all');
    const lessons = await loadCatalogue();
    const state = read();
    const query = new URLSearchParams(q);
    query.set('status', 'all');
    let answer: ExploreResponseDTO;
    if (status === 'all') {
      answer = await deps.fetchJson<ExploreResponseDTO>(`/api/explore?${query}`);
    } else {
      // The server cannot filter by progress it does not hold: take every match in its order and filter here.
      const all = async (page: number) => {
        query.set('page', String(page));
        query.set('pageSize', '60');
        return deps.fetchJson<ExploreResponseDTO>(`/api/explore?${query}`);
      };
      answer = await all(1);
      const rest = await Promise.all(
        Array.from({ length: answer.pagination.totalPages - 1 }, (_, i) => all(i + 2))
      );
      const items = [answer, ...rest]
        .flatMap((r) => r.items)
        .filter((i) => (state.progress[i.slug]?.status ?? 'unacknowledged') === status);
      const { page, pageSize } = pageOf(q);
      const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
      answer = {
        ...answer,
        items: items.slice((page - 1) * pageSize, page * pageSize),
        pagination: { page, pageSize, totalFiltered: items.length, totalPages, hasMore: page < totalPages },
      };
    }

    const mine = known(state, lessons);
    const learned = mine.filter((k) => k.progress.status === 'learned').length;
    return {
      ...answer,
      items: answer.items.map((item) => ({
        ...item,
        userProgressStatus: state.progress[item.slug]?.status ?? null,
        lastAcknowledgedAt: state.progress[item.slug]?.last ?? null,
      })),
      facets: {
        ...answer.facets,
        byStatus: {
          learned,
          alreadyKnown: mine.length - learned,
          unacknowledged: Math.max(0, answer.facets.totalPublished - mine.length),
        },
      },
    };
  }

  async function exportData() {
    const lessons = await loadCatalogue();
    const s = read();
    return {
      exportedAt: now().toISOString(),
      platform: 'Speak UI',
      profile: user(),
      inventory: Object.entries(s.progress)
        .sort(([, a], [, b]) => newestFirst(a.last, b.last))
        .map(([slug, p]) => ({
          slug,
          title: lessons.get(slug)?.title ?? slug,
          domain: lessons.get(slug)?.domain.name ?? null,
          status: p.status,
          first_acknowledged_at: p.first,
          last_acknowledged_at: p.last,
          content_version: p.version,
        })),
      activityHistory: [...s.history].reverse().map((e) => ({
        slug: e.slug,
        title: lessons.get(e.slug)?.title ?? e.slug,
        action: e.action,
        kind: e.kind,
        occurred_at: e.at,
        timezone: e.timezone,
        content_version: e.version,
      })),
      practice: readPractice(),
    };
  }

  function readPractice() {
    try {
      return parseLog(deps.storage().getItem(PRACTICE_KEY));
    } catch {
      return {};
    }
  }

  /** This browser's progress with the file's added: for a word in both, the newer answer counts. Nothing is saved. */
  function merged(file: Backup) {
    const state = structuredClone(read());
    // The file's name and settings are for a browser that has none of its own yet.
    if (file.profile && Object.keys(state.progress).length === 0) {
      const { displayName, experienceLevel, interests, preferences } = file.profile;
      Object.assign(state, { displayName, experienceLevel, interests, preferences });
    }
    let added = 0;
    let updated = 0;
    for (const word of file.inventory) {
      const mine = state.progress[word.slug];
      const theirs = {
        status: word.status,
        first: word.first_acknowledged_at,
        last: word.last_acknowledged_at,
        version: word.content_version,
      };
      if (!mine) {
        added += 1;
        state.progress[word.slug] = theirs;
        continue;
      }
      const newer = Date.parse(theirs.last) > Date.parse(mine.last);
      if (newer && theirs.status !== mine.status) updated += 1;
      state.progress[word.slug] = {
        ...(newer ? theirs : mine),
        first: Date.parse(theirs.first) < Date.parse(mine.first) ? theirs.first : mine.first,
      };
    }

    const seen = new Set(state.history.map((e) => `${e.slug} ${Date.parse(e.at)}`));
    const discovered = new Set<string>();
    const oldestFirst = [...file.activityHistory].sort((a, b) => newestFirst(b.occurred_at, a.occurred_at));
    oldestFirst.forEach((e, i) => {
      const kind = e.kind ?? (discovered.has(e.slug) ? 'status_correction' : 'discovery');
      discovered.add(e.slug);
      const at = Date.parse(e.occurred_at);
      if (seen.has(`${e.slug} ${at}`)) return;
      state.history.push({
        id: `file-${i}-${at}`,
        slug: e.slug,
        action: e.action,
        kind,
        at: e.occurred_at,
        timezone: sanitizeTimezone(e.timezone),
        version: e.content_version,
      });
    });
    state.history.sort((a, b) => newestFirst(b.at, a.at));
    return { state, added, updated };
  }

  /** Checks an exported file and says what restoring it would do. Throws, with a message to show, when it cannot be used. */
  async function readBackup(text: string) {
    const file = parseBackup(text, now());
    const lessons = await loadCatalogue();
    const inventory = file.inventory.filter((w) => lessons.has(w.slug));
    if (inventory.length === 0) throw new Error('None of the words in that export are in the library.');
    const backup: Backup = {
      ...file,
      inventory,
      activityHistory: file.activityHistory.filter((e) => lessons.has(e.slug)),
      practice: Object.fromEntries(Object.entries(file.practice).filter(([slug]) => lessons.has(slug))),
    };
    const { added, updated } = merged(backup);
    return { backup, words: inventory.length, added, updated, unknown: file.inventory.length - inventory.length };
  }

  /** Adds a checked file to this browser's progress. Throws, leaving everything as it was, when it cannot be stored. */
  function restore(backup: Backup): void {
    const practice = JSON.stringify(mergePractice(readPractice(), backup.practice));
    const { state } = merged(backup);
    try {
      deps.storage().setItem(GUEST_STORAGE_KEY, JSON.stringify(state));
    } catch {
      throw new Error('This browser would not store it. Your progress is as it was.');
    }
    unsaved = null;
    try {
      deps.storage().setItem(PRACTICE_KEY, practice);
    } catch {
      // The words are in; practice results only decide what is asked first.
    }
  }

  function updateProfile(input: Partial<Pick<GuestState, 'displayName' | 'experienceLevel' | 'interests' | 'preferences'>>) {
    const state = read();
    for (const [key, value] of Object.entries(input)) {
      if (value !== undefined) Object.assign(state, { [key]: value });
    }
    write(state);
    return { user: user() };
  }

  const loadDomains = async () => (await deps.fetchJson<{ domains: DomainDTO[] }>('/api/domains')).domains;

  function pageOf(q: URLSearchParams) {
    return {
      page: z.coerce.number().int().min(1).max(10000).parse(q.get('page') ?? 1),
      pageSize: z.coerce.number().int().min(1).max(60).parse(q.get('pageSize') ?? 18),
    };
  }

  /** Answers a learning request for a guest. Only paths that `isGuestPath` accepts belong here. */
  async function request(path: string, init?: RequestInit): Promise<unknown> {
    const { pathname, searchParams: q } = new URL(path, 'http://guest.invalid');
    const body: unknown = typeof init?.body === 'string' ? JSON.parse(init.body) : {};
    const slug = decodeURIComponent(/^\/api\/(?:inventory|concepts)\/([^/]+)/.exec(pathname)?.[1] ?? '');
    try {
      switch (`${init?.method ?? 'GET'} ${slug ? pathname.replace(/^(\/api\/\w+\/)[^/]+/, '$1:slug') : pathname}`) {
        case 'GET /api/discovery/current': {
          const lessons = await loadCatalogue();
          return discovery(read(), lessons, q.get('timezone') ?? 'UTC');
        }
        case 'POST /api/discovery/acknowledge': {
          const key = new Headers(init?.headers).get('Idempotency-Key') ?? undefined;
          return await acknowledge({ idempotencyKey: key, ...(body as object) });
        }
        case 'GET /api/inventory':
          return await inventory(q);
        case 'GET /api/inventory/:slug':
          return await inventoryItem(slug);
        case 'PATCH /api/inventory/:slug/status':
          return await correctStatus(slug, body);
        case 'GET /api/calendar':
          return await calendar(q);
        case 'GET /api/statistics':
          return await statistics(q);
        case 'GET /api/explore':
          return await explore(q);
        case 'GET /api/concepts/:slug': {
          const [{ concept }, lessons] = await Promise.all([
            deps.fetchJson<{ concept: ConceptDetailDTO }>(path),
            loadCatalogue(),
          ]);
          return { concept: withProgress(concept, read(), lessons) };
        }
        case 'POST /api/auth/onboarding':
          return updateProfile(OnboardingInputSchema.parse(body));
        case 'PATCH /api/auth/profile': {
          const { displayName, experienceLevel, preferences } = UpdateProfileInputSchema.parse(body);
          return updateProfile({ displayName, experienceLevel, preferences });
        }
        case 'GET /api/auth/export':
          return await exportData();
        case 'DELETE /api/auth/account':
          z.object({ confirmText: z.literal('DELETE') }).parse(body);
          clear();
          return { deleted: true };
        default:
          throw new ApiRequestError('Not found', 404, 'NOT_FOUND');
      }
    } catch (err) {
      if (!(err instanceof z.ZodError)) throw err;
      throw new ApiRequestError(
        err.issues[0]?.message ?? 'Invalid request input.',
        400,
        'VALIDATION_ERROR',
        err.issues.map((i) => ({ path: i.path.join('.'), message: i.message }))
      );
    }
  }

  const wordCount = () => Object.keys(read().progress).length;

  let moving: Promise<boolean> | null = null;

  /**
   * Moves the progress into an account just registered, through the ordinary acknowledge endpoint, and clears this
   * browser once every lesson is saved. Fixed idempotency keys make a repeat after an interruption harmless.
   * The account records today's date: the endpoint takes no other.
   */
  function moveTo(accountId: string): Promise<boolean> {
    moving ??= (async () => {
      const state = read();
      if (Object.keys(state.progress).length === 0) return false;
      write({ ...state, movingTo: accountId });
      const lessons = await loadCatalogue();
      const sent = new Set<string>();
      // Looked up again after each one, so a word another tab saves meanwhile goes along too.
      const nextOne = () =>
        known(read(), lessons)
          .filter((k) => !sent.has(k.concept.slug))
          .sort((a, b) => newestFirst(b.progress.last, a.progress.last))[0];
      for (let word = nextOne(); word; word = nextOne()) {
        const { concept, progress } = word;
        sent.add(concept.slug);
        await deps.fetchJson('/api/discovery/acknowledge', {
          method: 'POST',
          body: JSON.stringify({
            conceptId: concept.id,
            action: progress.status,
            timezone: state.preferences.timezone,
            idempotencyKey: `guest-${concept.slug}`,
          }),
        });
      }
      clear();
      return true;
    })().finally(() => {
      moving = null;
    });
    return moving;
  }

  return {
    request,
    user,
    moveTo,
    readBackup,
    restore,
    /** The browser refused to store the progress, so it goes when this tab closes. */
    isUnsaved: () => unsaved !== null,
    hasProgress: () => wordCount() > 0,
    /** Asks for the library early, for a page that is about to need it. */
    preload: () => void loadCatalogue().catch(() => undefined),
    wordCount,
    movingTo: () => read().movingTo,
  };
}

/** The requests a guest's own browser answers; everything else goes to the server. */
export function isGuestPath(path: string): boolean {
  return /^\/api\/(discovery\/|inventory|calendar|statistics|explore|concepts\/|auth\/(onboarding|profile|export|account)\b)/.test(
    path
  );
}
