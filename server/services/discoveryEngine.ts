import {
  type ConceptDetailDTO,
  type DiscoveryPayloadDTO,
  type DomainSlug,
  type ProgressStatus,
} from '../../shared/types.js';
import {
  type CandidateConcept,
  sanitizeTimezone,
  selectWeightedConcept,
} from '../../shared/discovery.js';
import type { DatabaseAdapter, DbExecutor } from '../db/client.js';
import { getConceptDetailById } from './conceptService.js';

export { selectWeightedConcept, sanitizeTimezone };

export async function getEligibleCandidates(
  tx: DbExecutor,
  userId: string
): Promise<CandidateConcept[]> {
  const res = await tx.query<{
    id: string;
    slug: string;
    domain_slug: DomainSlug;
    importance_score: number;
  }>(
    `SELECT c.id, c.slug, d.slug AS domain_slug, c.importance_score
     FROM concepts c
     JOIN domains d ON d.id = c.domain_id
     LEFT JOIN user_concept_progress ucp
       ON ucp.concept_id = c.id AND ucp.user_id = $1
     WHERE c.is_published = TRUE
       AND c.is_archived = FALSE
       AND d.is_active = TRUE
       AND ucp.id IS NULL
     ORDER BY c.importance_score DESC, c.slug ASC`,
    [userId]
  );

  return res.rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    domainSlug: r.domain_slug,
    importanceScore: Number(r.importance_score),
  }));
}

async function getProgressSummary(
  tx: DbExecutor,
  userId: string,
  timezone = 'UTC'
): Promise<DiscoveryPayloadDTO['progressSummary']> {
  const SafeTz = sanitizeTimezone(timezone);

  const publishedRes = await tx.query<{ count: string }>(
    `SELECT COUNT(*)::text AS count
     FROM concepts
     WHERE is_published = TRUE AND is_archived = FALSE`
  );
  const totalPublished = Number(publishedRes.rows[0]?.count ?? 0);

  const progressRes = await tx.query<{
    total_ack: string;
    learned_count: string;
    known_count: string;
    remaining_published: string;
  }>(
    `SELECT
       COUNT(ucp.id)::text AS total_ack,
       COUNT(ucp.id) FILTER (WHERE ucp.status = 'learned')::text AS learned_count,
       COUNT(ucp.id) FILTER (WHERE ucp.status = 'already_known')::text AS known_count,
       (
         SELECT COUNT(*)
         FROM concepts c2
         LEFT JOIN user_concept_progress ucp2
           ON ucp2.concept_id = c2.id AND ucp2.user_id = $1
         WHERE c2.is_published = TRUE AND c2.is_archived = FALSE AND ucp2.id IS NULL
       )::text AS remaining_published
     FROM user_concept_progress ucp
     WHERE ucp.user_id = $1`,
    [userId]
  );

  const todayRes = await tx.query<{ today_count: string }>(
    `SELECT COUNT(DISTINCT concept_id)::text AS today_count
     FROM activity_history
     WHERE user_id = $1
       AND (occurred_at AT TIME ZONE $2)::date = (NOW() AT TIME ZONE $2)::date`,
    [userId, SafeTz]
  );

  const row = progressRes.rows[0];
  return {
    totalPublished,
    totalAcknowledged: Number(row?.total_ack ?? 0),
    learnedCount: Number(row?.learned_count ?? 0),
    alreadyKnownCount: Number(row?.known_count ?? 0),
    acknowledgedToday: Number(todayRes.rows[0]?.today_count ?? 0),
    remainingCount: Number(row?.remaining_published ?? 0),
  };
}

async function resolveOrSelectActiveConceptId(
  tx: DbExecutor,
  userId: string
): Promise<string | null> {
  // Check existing discovery_state
  const stateRes = await tx.query<{ current_concept_id: string | null }>(
    `SELECT current_concept_id FROM discovery_state WHERE user_id = $1`,
    [userId]
  );

  const existingId = stateRes.rows[0]?.current_concept_id ?? null;

  if (existingId) {
    // Verify existing concept is still published, not archived, and NOT yet acknowledged by this user
    const validRes = await tx.query<{ id: string }>(
      `SELECT c.id
       FROM concepts c
       LEFT JOIN user_concept_progress ucp
         ON ucp.concept_id = c.id AND ucp.user_id = $2
       WHERE c.id = $1
         AND c.is_published = TRUE
         AND c.is_archived = FALSE
         AND ucp.id IS NULL`,
      [existingId, userId]
    );
    if (validRes.rows[0]?.id) {
      return existingId;
    }
  }

  // Otherwise select a fresh eligible concept using priority-weighted selection
  const userRes = await tx.query<{ interests: DomainSlug[] }>(
    `SELECT interests FROM users WHERE id = $1`,
    [userId]
  );
  const lastActivityRes = await tx.query<{ slug: DomainSlug }>(
    `SELECT d.slug
     FROM activity_history ah
     JOIN concepts c ON c.id = ah.concept_id
     JOIN domains d ON d.id = c.domain_id
     WHERE ah.user_id = $1
     ORDER BY ah.occurred_at DESC
     LIMIT 1`,
    [userId]
  );

  const candidates = await getEligibleCandidates(tx, userId);
  const chosen = selectWeightedConcept(candidates, {
    preferredDomains: Array.isArray(userRes.rows[0]?.interests) ? userRes.rows[0]!.interests : [],
    lastDomainSlug: lastActivityRes.rows[0]?.slug ?? null,
  });

  const chosenId = chosen?.id ?? null;

  await tx.query(
    `INSERT INTO discovery_state (user_id, current_concept_id, selection_timestamp, selection_algorithm_version, updated_at)
     VALUES ($1, $2, NOW(), 1, NOW())
     ON CONFLICT (user_id)
     DO UPDATE SET
       current_concept_id = EXCLUDED.current_concept_id,
       selection_timestamp = NOW(),
       updated_at = NOW()`,
    [userId, chosenId]
  );

  return chosenId;
}

export async function getCurrentDiscovery(
  db: DatabaseAdapter,
  userId: string,
  timezone = 'UTC'
): Promise<DiscoveryPayloadDTO> {
  return db.withTransaction(
    async (tx) => {
      const conceptId = await resolveOrSelectActiveConceptId(tx, userId);
      let concept: ConceptDetailDTO | null = null;
      if (conceptId) {
        concept = await getConceptDetailById(tx, conceptId, userId);
      }
      const progressSummary = await getProgressSummary(tx, userId, timezone);
      return {
        currentDateIso: new Date().toISOString(),
        completedAll: concept === null,
        concept,
        progressSummary,
      };
    },
    { userId, role: 'member' }
  );
}

export async function acknowledgeDiscoveryConcept(
  db: DatabaseAdapter,
  params: {
    userId: string;
    conceptId: string;
    action: ProgressStatus;
    timezone?: string;
    idempotencyKey?: string;
  }
): Promise<{
  acknowledgedConceptId: string;
  status: ProgressStatus;
  idempotentReplay: boolean;
  nextDiscovery: DiscoveryPayloadDTO;
}> {
  const safeTz = sanitizeTimezone(params.timezone);

  return db.withTransaction(
    async (tx) => {
      // 1. Validate user exists
      const userCheck = await tx.query<{ id: string }>(`SELECT id FROM users WHERE id = $1`, [
        params.userId,
      ]);
      if (!userCheck.rows[0]) {
        throw Object.assign(new Error('Authenticated user not found'), { statusCode: 401 });
      }

      // 2. Validate published, non-archived concept
      const conceptCheck = await tx.query<{
        id: string;
        content_version: number;
        is_published: boolean;
        is_archived: boolean;
      }>(
        `SELECT id, content_version, is_published, is_archived
         FROM concepts
         WHERE id = $1`,
        [params.conceptId]
      );
      const conceptRow = conceptCheck.rows[0];
      if (!conceptRow || !conceptRow.is_published || conceptRow.is_archived) {
        throw Object.assign(new Error('Concept is unavailable or no longer published'), {
          statusCode: 404,
          code: 'CONCEPT_UNAVAILABLE',
        });
      }

      // 3. Idempotency check (network retry / double submit)
      if (params.idempotencyKey) {
        const dupCheck = await tx.query<{ action: ProgressStatus }>(
          `SELECT action FROM activity_history WHERE user_id = $1 AND idempotency_key = $2`,
          [params.userId, params.idempotencyKey]
        );
        if (dupCheck.rows[0]) {
          const nextConceptId = await resolveOrSelectActiveConceptId(tx, params.userId);
          const nextConcept = nextConceptId
            ? await getConceptDetailById(tx, nextConceptId, params.userId)
            : null;
          const progressSummary = await getProgressSummary(tx, params.userId, safeTz);
          return {
            acknowledgedConceptId: params.conceptId,
            status: dupCheck.rows[0].action,
            idempotentReplay: true,
            nextDiscovery: {
              currentDateIso: new Date().toISOString(),
              completedAll: nextConcept === null,
              concept: nextConcept,
              progressSummary,
            },
          };
        }
      }

      // Guard rapid duplicate clicks without an explicit idempotency key (within 3 seconds for identical concept & action)
      const recentCheck = await tx.query<{ id: string }>(
        `SELECT id
         FROM activity_history
         WHERE user_id = $1
           AND concept_id = $2
           AND action = $3
           AND occurred_at > NOW() - INTERVAL '3 seconds'
         LIMIT 1`,
        [params.userId, params.conceptId, params.action]
      );

      if (!recentCheck.rows[0]) {
        // A word is discovered once; a second answer changes it and must not count towards another day.
        const known = await tx.query(
          `SELECT 1 FROM user_concept_progress WHERE user_id = $1 AND concept_id = $2`,
          [params.userId, params.conceptId]
        );

        // 4. Insert or update user_concept_progress (unique on user_id, concept_id)
        await tx.query(
          `INSERT INTO user_concept_progress (
             user_id, concept_id, status, first_acknowledged_at, last_acknowledged_at, content_version, created_at, updated_at
           )
           VALUES ($1, $2, $3, NOW(), NOW(), $4, NOW(), NOW())
           ON CONFLICT (user_id, concept_id)
           DO UPDATE SET
             status = EXCLUDED.status,
             last_acknowledged_at = NOW(),
             content_version = EXCLUDED.content_version,
             updated_at = NOW()`,
          [params.userId, params.conceptId, params.action, conceptRow.content_version]
        );

        // 5. Append activity_history record (never delete historical activity)
        await tx.query(
          `INSERT INTO activity_history (
             user_id, concept_id, action, occurred_at, timezone, content_version, idempotency_key, event_kind
           )
           VALUES ($1, $2, $3, NOW(), $4, $5, $6, $7)`,
          [
            params.userId,
            params.conceptId,
            params.action,
            safeTz,
            conceptRow.content_version,
            params.idempotencyKey ?? null,
            known.rows[0] ? 'status_correction' : 'discovery',
          ]
        );
      }

      // 6. Clear discovery_state if it pointed to this concept, then select the next eligible concept
      await tx.query(
        `UPDATE discovery_state
         SET current_concept_id = NULL, updated_at = NOW()
         WHERE user_id = $1 AND current_concept_id = $2`,
        [params.userId, params.conceptId]
      );

      const nextConceptId = await resolveOrSelectActiveConceptId(tx, params.userId);
      const nextConcept = nextConceptId
        ? await getConceptDetailById(tx, nextConceptId, params.userId)
        : null;
      const progressSummary = await getProgressSummary(tx, params.userId, safeTz);

      return {
        acknowledgedConceptId: params.conceptId,
        status: params.action,
        idempotentReplay: Boolean(recentCheck.rows[0]),
        nextDiscovery: {
          currentDateIso: new Date().toISOString(),
          completedAll: nextConcept === null,
          concept: nextConcept,
          progressSummary,
        },
      };
    },
    { userId: params.userId, role: 'member' }
  );
}
