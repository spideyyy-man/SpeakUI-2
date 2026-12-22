import {
  type ConceptDetailDTO,
  type Difficulty,
  type DomainSlug,
  type ProgressStatus,
  type RendererType,
} from '../../shared/types.js';
import type { DatabaseAdapter } from '../db/client.js';
import { getConceptDetailById } from './conceptService.js';
import { sanitizeTimezone } from './discoveryEngine.js';

export interface InventoryItemSummaryDTO {
  conceptId: string;
  slug: string;
  title: string;
  shortDescription: string;
  plainIntent: string;
  domainSlug: DomainSlug;
  domainName: string;
  difficulty: Difficulty;
  importanceScore: number;
  rendererType: RendererType;
  status: ProgressStatus;
  firstAcknowledgedAt: string;
  lastAcknowledgedAt: string;
  acknowledgedContentVersion: number;
  latestContentVersion: number;
  isArchived: boolean;
}

export interface InventoryResponseDTO {
  items: InventoryItemSummaryDTO[];
  pagination: {
    page: number;
    pageSize: number;
    totalFiltered: number;
    totalPages: number;
  };
  summary: {
    totalConcepts: number;
    learnedCount: number;
    alreadyKnownCount: number;
    byDomain: Array<{
      domainSlug: DomainSlug;
      domainName: string;
      count: number;
    }>;
  };
}

export async function getUserInventory(
  db: DatabaseAdapter,
  userId: string,
  filters?: {
    search?: string;
    status?: 'all' | ProgressStatus;
    domain?: 'all' | DomainSlug;
    sort?: 'recent' | 'alphabetical' | 'importance';
    page?: number;
    pageSize?: number;
  }
): Promise<InventoryResponseDTO> {
  return db.withTransaction(
    async (tx) => {
      const page = Math.max(filters?.page ?? 1, 1);
      const pageSize = Math.min(Math.max(filters?.pageSize ?? 18, 1), 60);
      const offset = (page - 1) * pageSize;

      const params: unknown[] = [userId];
      let where = `WHERE ucp.user_id = $1`;

      if (filters?.status && filters.status !== 'all') {
        params.push(filters.status);
        where += ` AND ucp.status = $${params.length}`;
      }

      if (filters?.domain && filters.domain !== 'all') {
        params.push(filters.domain);
        where += ` AND d.slug = $${params.length}`;
      }

      const q = filters?.search?.trim();
      if (q && q.length > 0) {
        const escaped = q.replace(/[\\%_]/g, '\\$&');
        params.push(`%${escaped}%`);
        const idx = params.length;
        where += ` AND (
          c.title ILIKE $${idx} ESCAPE '\\'
          OR c.short_description ILIKE $${idx} ESCAPE '\\'
          OR c.plain_intent ILIKE $${idx} ESCAPE '\\'
          OR c.vocabulary::text ILIKE $${idx} ESCAPE '\\'
        )`;
      }

      let orderBy = `ucp.last_acknowledged_at DESC`;
      if (filters?.sort === 'alphabetical') {
        // Dictionary order: "Card", "Color", "CSS Grid" (byte order would put every capital first)
        orderBy = `LOWER(c.title) ASC, c.title ASC`;
      } else if (filters?.sort === 'importance') {
        orderBy = `c.importance_score DESC, ucp.last_acknowledged_at DESC`;
      }

      const countRes = await tx.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count
         FROM user_concept_progress ucp
         JOIN concepts c ON c.id = ucp.concept_id
         JOIN domains d ON d.id = c.domain_id
         ${where}`,
        params
      );
      const totalFiltered = Number(countRes.rows[0]?.count ?? 0);

      const listParams = [...params, pageSize, offset];
      const itemsRes = await tx.query<{
        concept_id: string;
        slug: string;
        title: string;
        short_description: string;
        plain_intent: string;
        domain_slug: DomainSlug;
        domain_name: string;
        difficulty: Difficulty;
        importance_score: number;
        renderer_type: RendererType;
        status: ProgressStatus;
        first_acknowledged_at: string | Date;
        last_acknowledged_at: string | Date;
        ack_version: number;
        latest_version: number;
        is_archived: boolean;
      }>(
        `SELECT
           c.id AS concept_id,
           c.slug,
           c.title,
           c.short_description,
           c.plain_intent,
           d.slug AS domain_slug,
           d.name AS domain_name,
           c.difficulty,
           c.importance_score,
           pg.renderer_type,
           ucp.status,
           ucp.first_acknowledged_at,
           ucp.last_acknowledged_at,
           ucp.content_version AS ack_version,
           c.content_version AS latest_version,
           c.is_archived
         FROM user_concept_progress ucp
         JOIN concepts c ON c.id = ucp.concept_id
         JOIN domains d ON d.id = c.domain_id
         JOIN playground_configurations pg ON pg.concept_id = c.id
         ${where}
         ORDER BY ${orderBy}
         LIMIT $${listParams.length - 1} OFFSET $${listParams.length}`,
        listParams
      );

      // Summary totals (unfiltered across user's entire inventory)
      const summaryRes = await tx.query<{
        total_count: string;
        learned_count: string;
        known_count: string;
      }>(
        `SELECT
           COUNT(*)::text AS total_count,
           COUNT(*) FILTER (WHERE status = 'learned')::text AS learned_count,
           COUNT(*) FILTER (WHERE status = 'already_known')::text AS known_count
         FROM user_concept_progress
         WHERE user_id = $1`,
        [userId]
      );

      const domainBreakdownRes = await tx.query<{
        slug: DomainSlug;
        name: string;
        cnt: string;
      }>(
        `SELECT d.slug, d.name, COUNT(ucp.id)::text AS cnt
         FROM domains d
         LEFT JOIN concepts c ON c.domain_id = d.id
         LEFT JOIN user_concept_progress ucp ON ucp.concept_id = c.id AND ucp.user_id = $1
         WHERE d.is_active = TRUE
         GROUP BY d.id
         ORDER BY d.display_order ASC`,
        [userId]
      );

      const sRow = summaryRes.rows[0];

      return {
        items: itemsRes.rows.map((r) => ({
          conceptId: r.concept_id,
          slug: r.slug,
          title: r.title,
          shortDescription: r.short_description,
          plainIntent: r.plain_intent,
          domainSlug: r.domain_slug,
          domainName: r.domain_name,
          difficulty: r.difficulty,
          importanceScore: Number(r.importance_score),
          rendererType: r.renderer_type,
          status: r.status,
          firstAcknowledgedAt: new Date(r.first_acknowledged_at).toISOString(),
          lastAcknowledgedAt: new Date(r.last_acknowledged_at).toISOString(),
          acknowledgedContentVersion: Number(r.ack_version),
          latestContentVersion: Number(r.latest_version),
          isArchived: Boolean(r.is_archived),
        })),
        pagination: {
          page,
          pageSize,
          totalFiltered,
          totalPages: Math.max(1, Math.ceil(totalFiltered / pageSize)),
        },
        summary: {
          totalConcepts: Number(sRow?.total_count ?? 0),
          learnedCount: Number(sRow?.learned_count ?? 0),
          alreadyKnownCount: Number(sRow?.known_count ?? 0),
          byDomain: domainBreakdownRes.rows.map((d) => ({
            domainSlug: d.slug,
            domainName: d.name,
            count: Number(d.cnt),
          })),
        },
      };
    },
    { userId, role: 'member' }
  );
}

/**
 * Retrieves an inventory item for revisiting & interactive experimentation.
 * Explicitly read-only: NEVER records a new activity_history row when opened!
 */
export async function getInventoryConceptBySlug(
  db: DatabaseAdapter,
  userId: string,
  slug: string
): Promise<{
  concept: ConceptDetailDTO;
  inventoryMeta: {
    status: ProgressStatus;
    firstAcknowledgedAt: string;
    lastAcknowledgedAt: string;
    acknowledgedContentVersion: number;
    latestContentVersion: number;
    contentUpdatedSinceAck: boolean;
  };
} | null> {
  return db.withTransaction(
    async (tx) => {
      const lookup = await tx.query<{
        concept_id: string;
        status: ProgressStatus;
        first_acknowledged_at: string | Date;
        last_acknowledged_at: string | Date;
        ack_version: number;
        latest_version: number;
      }>(
        `SELECT
           c.id AS concept_id,
           ucp.status,
           ucp.first_acknowledged_at,
           ucp.last_acknowledged_at,
           ucp.content_version AS ack_version,
           c.content_version AS latest_version
         FROM user_concept_progress ucp
         JOIN concepts c ON c.id = ucp.concept_id
         WHERE ucp.user_id = $1 AND c.slug = $2`,
        [userId, slug]
      );

      const meta = lookup.rows[0];
      if (!meta) return null;

      const concept = await getConceptDetailById(tx, meta.concept_id, userId);
      if (!concept) return null;

      return {
        concept,
        inventoryMeta: {
          status: meta.status,
          firstAcknowledgedAt: new Date(meta.first_acknowledged_at).toISOString(),
          lastAcknowledgedAt: new Date(meta.last_acknowledged_at).toISOString(),
          acknowledgedContentVersion: Number(meta.ack_version),
          latestContentVersion: Number(meta.latest_version),
          contentUpdatedSinceAck: Number(meta.latest_version) > Number(meta.ack_version),
        },
      };
    },
    { userId, role: 'member' }
  );
}

/**
 * Explicit status correction mechanism (Part 8.7 & Part 12):
 * Updates user_concept_progress.status without deleting prior activity_history rows,
 * while recording the new acknowledgement event cleanly.
 */
export async function updateInventoryItemStatus(
  db: DatabaseAdapter,
  userId: string,
  slug: string,
  newStatus: ProgressStatus,
  timezone = 'UTC'
): Promise<{ status: ProgressStatus; lastAcknowledgedAt: string }> {
  const safeTz = sanitizeTimezone(timezone);
  return db.withTransaction(
    async (tx) => {
      const lookup = await tx.query<{
        concept_id: string;
        content_version: number;
        current_status: ProgressStatus;
        last_acknowledged_at: string | Date;
      }>(
        `SELECT c.id AS concept_id, c.content_version, ucp.status AS current_status, ucp.last_acknowledged_at
         FROM user_concept_progress ucp
         JOIN concepts c ON c.id = ucp.concept_id
         WHERE ucp.user_id = $1 AND c.slug = $2`,
        [userId, slug]
      );

      const item = lookup.rows[0];
      if (!item) {
        throw Object.assign(new Error('Concept is not in your inventory'), { statusCode: 404 });
      }

      if (item.current_status === newStatus) {
        return {
          status: item.current_status,
          lastAcknowledgedAt: new Date(item.last_acknowledged_at).toISOString(),
        };
      }

      const upd = await tx.query<{ last_acknowledged_at: string | Date }>(
        `UPDATE user_concept_progress
         SET status = $3,
             last_acknowledged_at = NOW(),
             content_version = $4,
             updated_at = NOW()
         WHERE user_id = $1 AND concept_id = $2
         RETURNING last_acknowledged_at`,
        [userId, item.concept_id, newStatus, item.content_version]
      );

      await tx.query(
        `INSERT INTO activity_history (user_id, concept_id, action, event_kind, occurred_at, timezone, content_version)
         VALUES ($1, $2, $3, 'status_correction', NOW(), $4, $5)`,
        [userId, item.concept_id, newStatus, safeTz, item.content_version]
      );

      return {
        status: newStatus,
        lastAcknowledgedAt: new Date(upd.rows[0]!.last_acknowledged_at).toISOString(),
      };
    },
    { userId, role: 'member' }
  );
}

export async function getMonthlyCalendarActivity(
  db: DatabaseAdapter,
  userId: string,
  year: number,
  month: number, // 1..12
  timezone = 'UTC'
): Promise<{
  year: number;
  month: number;
  timezone: string;
  days: Array<{
    date: string; // YYYY-MM-DD in user's timezone
    totalEvents: number;
    learnedCount: number;
    alreadyKnownCount: number;
    concepts: Array<{
      id: string;
      conceptId: string;
      slug: string;
      title: string;
      domainSlug: DomainSlug;
      domainName: string;
      action: ProgressStatus;
      occurredAt: string;
    }>;
  }>;
}> {
  const safeTz = sanitizeTimezone(timezone);
  const startMonthStr = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-01`;
  const nextMonthYear = month === 12 ? year + 1 : year;
  const nextMonth = month === 12 ? 1 : month + 1;
  const endMonthStr = `${String(nextMonthYear).padStart(4, '0')}-${String(nextMonth).padStart(2, '0')}-01`;

  return db.withTransaction(
    async (tx) => {
      const res = await tx.query<{
        event_id: string;
        local_date: string;
        concept_id: string;
        slug: string;
        title: string;
        domain_slug: DomainSlug;
        domain_name: string;
        action: ProgressStatus;
        occurred_at: string | Date;
      }>(
        `SELECT * FROM (
           SELECT DISTINCT ON ((ah.occurred_at AT TIME ZONE $2)::date, ah.concept_id)
             ah.id AS event_id,
             to_char(ah.occurred_at AT TIME ZONE $2, 'YYYY-MM-DD') AS local_date,
             c.id AS concept_id,
             c.slug,
             c.title,
             d.slug AS domain_slug,
             d.name AS domain_name,
             ah.action,
             ah.occurred_at
           FROM activity_history ah
           JOIN concepts c ON c.id = ah.concept_id
           JOIN domains d ON d.id = c.domain_id
           WHERE ah.user_id = $1
             AND (ah.occurred_at AT TIME ZONE $2)::date >= $3::date
             AND (ah.occurred_at AT TIME ZONE $2)::date < $4::date
           ORDER BY (ah.occurred_at AT TIME ZONE $2)::date ASC, ah.concept_id, ah.occurred_at DESC
         ) deduped
         ORDER BY occurred_at ASC`,
        [userId, safeTz, startMonthStr, endMonthStr]
      );

      const dayMap = new Map<
        string,
        {
          date: string;
          totalEvents: number;
          learnedCount: number;
          alreadyKnownCount: number;
          concepts: Array<{
            id: string;
            conceptId: string;
            slug: string;
            title: string;
            domainSlug: DomainSlug;
            domainName: string;
            action: ProgressStatus;
            occurredAt: string;
          }>;
        }
      >();

      for (const r of res.rows) {
        let entry = dayMap.get(r.local_date);
        if (!entry) {
          entry = {
            date: r.local_date,
            totalEvents: 0,
            learnedCount: 0,
            alreadyKnownCount: 0,
            concepts: [],
          };
          dayMap.set(r.local_date, entry);
        }
        entry.totalEvents += 1;
        if (r.action === 'learned') entry.learnedCount += 1;
        else entry.alreadyKnownCount += 1;
        entry.concepts.push({
          id: r.event_id,
          conceptId: r.concept_id,
          slug: r.slug,
          title: r.title,
          domainSlug: r.domain_slug,
          domainName: r.domain_name,
          action: r.action,
          occurredAt: new Date(r.occurred_at).toISOString(),
        });
      }

      return {
        year,
        month,
        timezone: safeTz,
        days: Array.from(dayMap.values()),
      };
    },
    { userId, role: 'member' }
  );
}

export async function getUserStatistics(
  db: DatabaseAdapter,
  userId: string,
  timezone = 'UTC'
): Promise<{
  totalAcknowledged: number;
  totalLearned: number;
  totalAlreadyKnown: number;
  totalPublishedLibrary: number;
  mostExploredDomain: { domainSlug: DomainSlug; domainName: string; count: number } | null;
  domainBreakdown: Array<{
    domainSlug: DomainSlug;
    domainName: string;
    learnedCount: number;
    alreadyKnownCount: number;
    totalAcknowledged: number;
    publishedInDomain: number;
  }>;
  weeklyActivity: Array<{
    date: string;
    learnedCount: number;
    alreadyKnownCount: number;
  }>;
  monthlyActivity: Array<{
    month: string;
    learnedCount: number;
    alreadyKnownCount: number;
  }>;
  recentActivity: Array<{
    id: string;
    slug: string;
    title: string;
    domainName: string;
    action: ProgressStatus;
    occurredAt: string;
  }>;
}> {
  const safeTz = sanitizeTimezone(timezone);

  return db.withTransaction(
    async (tx) => {
      const totalsRes = await tx.query<{
        total_ack: string;
        learned: string;
        known: string;
        pub_total: string;
      }>(
        `SELECT
           COUNT(ucp.id)::text AS total_ack,
           COUNT(ucp.id) FILTER (WHERE ucp.status = 'learned')::text AS learned,
           COUNT(ucp.id) FILTER (WHERE ucp.status = 'already_known')::text AS known,
           (SELECT COUNT(*) FROM concepts WHERE is_published = TRUE AND is_archived = FALSE)::text AS pub_total
         FROM user_concept_progress ucp
         WHERE ucp.user_id = $1`,
        [userId]
      );

      const domainsRes = await tx.query<{
        slug: DomainSlug;
        name: string;
        learned_cnt: string;
        known_cnt: string;
        total_cnt: string;
        pub_cnt: string;
      }>(
        `SELECT
           d.slug,
           d.name,
           COUNT(ucp.id) FILTER (WHERE ucp.status = 'learned')::text AS learned_cnt,
           COUNT(ucp.id) FILTER (WHERE ucp.status = 'already_known')::text AS known_cnt,
           COUNT(ucp.id)::text AS total_cnt,
           COUNT(DISTINCT c.id) FILTER (WHERE c.is_published = TRUE AND c.is_archived = FALSE)::text AS pub_cnt
         FROM domains d
         LEFT JOIN concepts c ON c.domain_id = d.id
         LEFT JOIN user_concept_progress ucp ON ucp.concept_id = c.id AND ucp.user_id = $1
         WHERE d.is_active = TRUE
         GROUP BY d.id
         ORDER BY d.display_order ASC`,
        [userId]
      );

      const domainBreakdown = domainsRes.rows.map((d) => ({
        domainSlug: d.slug,
        domainName: d.name,
        learnedCount: Number(d.learned_cnt),
        alreadyKnownCount: Number(d.known_cnt),
        totalAcknowledged: Number(d.total_cnt),
        publishedInDomain: Number(d.pub_cnt),
      }));

      const sortedDomains = [...domainBreakdown]
        .filter((d) => d.totalAcknowledged > 0)
        .sort((a, b) => b.totalAcknowledged - a.totalAcknowledged);
      const topDomain = sortedDomains[0]
        ? {
            domainSlug: sortedDomains[0].domainSlug,
            domainName: sortedDomains[0].domainName,
            count: sortedDomains[0].totalAcknowledged,
          }
        : null;

      const weeklyRes = await tx.query<{
        day_str: string;
        learned_cnt: string;
        known_cnt: string;
      }>(
        `WITH days AS (
           SELECT generate_series(
             ((NOW() AT TIME ZONE $2)::date - INTERVAL '6 days')::date,
             (NOW() AT TIME ZONE $2)::date,
             INTERVAL '1 day'
           )::date AS d
         )
         SELECT
           to_char(days.d, 'YYYY-MM-DD') AS day_str,
           COUNT(ah.id) FILTER (WHERE ah.action = 'learned')::text AS learned_cnt,
           COUNT(ah.id) FILTER (WHERE ah.action = 'already_known')::text AS known_cnt
         FROM days
         LEFT JOIN activity_history ah
           ON ah.user_id = $1
          AND ah.event_kind = 'discovery'
          AND (ah.occurred_at AT TIME ZONE $2)::date = days.d
         GROUP BY days.d
         ORDER BY days.d ASC`,
        [userId, safeTz]
      );

      const monthlyRes = await tx.query<{
        month_str: string;
        learned_cnt: string;
        known_cnt: string;
      }>(
        `WITH months AS (
           SELECT date_trunc('month', (NOW() AT TIME ZONE $2) - (n || ' months')::interval)::date AS m
           FROM generate_series(5, 0, -1) AS n
         )
         SELECT
           to_char(months.m, 'YYYY-MM') AS month_str,
           COUNT(ah.id) FILTER (WHERE ah.action = 'learned')::text AS learned_cnt,
           COUNT(ah.id) FILTER (WHERE ah.action = 'already_known')::text AS known_cnt
         FROM months
         LEFT JOIN activity_history ah
           ON ah.user_id = $1
          AND ah.event_kind = 'discovery'
          AND date_trunc('month', ah.occurred_at AT TIME ZONE $2)::date = months.m
         GROUP BY months.m
         ORDER BY months.m ASC`,
        [userId, safeTz]
      );

      const recentRes = await tx.query<{
        id: string;
        slug: string;
        title: string;
        domain_name: string;
        action: ProgressStatus;
        occurred_at: string | Date;
      }>(
        `SELECT ah.id, c.slug, c.title, d.name AS domain_name, ah.action, ah.occurred_at
         FROM activity_history ah
         JOIN concepts c ON c.id = ah.concept_id
         JOIN domains d ON d.id = c.domain_id
         WHERE ah.user_id = $1 AND ah.event_kind = 'discovery'
         ORDER BY ah.occurred_at DESC
         LIMIT 12`,
        [userId]
      );

      const t = totalsRes.rows[0];
      return {
        totalAcknowledged: Number(t?.total_ack ?? 0),
        totalLearned: Number(t?.learned ?? 0),
        totalAlreadyKnown: Number(t?.known ?? 0),
        totalPublishedLibrary: Number(t?.pub_total ?? 0),
        mostExploredDomain: topDomain,
        domainBreakdown,
        weeklyActivity: weeklyRes.rows.map((w) => ({
          date: w.day_str,
          learnedCount: Number(w.learned_cnt),
          alreadyKnownCount: Number(w.known_cnt),
        })),
        monthlyActivity: monthlyRes.rows.map((m) => ({
          month: m.month_str,
          learnedCount: Number(m.learned_cnt),
          alreadyKnownCount: Number(m.known_cnt),
        })),
        recentActivity: recentRes.rows.map((r) => ({
          id: r.id,
          slug: r.slug,
          title: r.title,
          domainName: r.domain_name,
          action: r.action,
          occurredAt: new Date(r.occurred_at).toISOString(),
        })),
      };
    },
    { userId, role: 'member' }
  );
}
