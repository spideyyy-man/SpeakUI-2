import {
  AdminConceptUpsertSchema,
  type AdminConceptUpsertInput,
  type ConceptDetailDTO,
  type ConceptVariationDTO,
  type Difficulty,
  type DomainDTO,
  type DomainSlug,
  type ExploreConceptItemDTO,
  type ExploreResponseDTO,
  type ExploreSort,
  type ExploreStatusFilter,
  type PlaygroundConfigDTO,
  type PlaygroundControl,
  type PlaygroundProperties,
  type ProgressStatus,
  type RendererType,
  type VocabularyItem,
  getPriorityBucket,
} from '../../shared/types.js';
import type { DatabaseAdapter, DbExecutor } from '../db/client.js';
import { type NamedLesson, correctSpelling, extractSearchTokens, namePoints, spellings, wordStart } from '../search.js';

interface RawConceptRow {
  id: string;
  slug: string;
  title: string;
  short_description: string;
  plain_intent: string;
  full_explanation: string;
  usage_context: string;
  vocabulary: VocabularyItem[];
  related_concept_slug: string | null;
  importance_score: number;
  difficulty: Difficulty;
  estimated_duration: number;
  content_version: number;
  is_published: boolean;
  is_archived: boolean;
  domain_id: string;
  domain_slug: DomainSlug;
  domain_name: string;
  domain_description: string;
  domain_order: number;
  domain_icon: string;
  pg_id: string;
  pg_renderer_type: RendererType;
  pg_configuration: PlaygroundProperties;
  pg_default_properties: PlaygroundProperties;
  pg_supported_controls: PlaygroundControl[];
  pg_version: number;
}

export async function listDomains(db: DbExecutor): Promise<DomainDTO[]> {
  const res = await db.query<{
    id: string;
    slug: DomainSlug;
    name: string;
    description: string;
    display_order: number;
    icon: string;
    concept_count: string;
  }>(
    `SELECT d.id, d.slug, d.name, d.description, d.display_order, d.icon,
            COUNT(c.id) FILTER (WHERE c.is_published = TRUE AND c.is_archived = FALSE)::text AS concept_count
     FROM domains d
     LEFT JOIN concepts c ON c.domain_id = d.id
     WHERE d.is_active = TRUE
     GROUP BY d.id
     ORDER BY d.display_order ASC`
  );

  return res.rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    name: r.name,
    description: r.description,
    displayOrder: Number(r.display_order),
    icon: r.icon,
    conceptCount: Number(r.concept_count),
  }));
}

async function hydrateConceptRow(
  tx: DbExecutor,
  row: RawConceptRow,
  userId?: string | null
): Promise<ConceptDetailDTO> {
  const varRes = await tx.query<{
    id: string;
    concept_id: string;
    slug: string;
    title: string;
    description: string;
    variation_order: number;
    renderer_type: RendererType;
    configuration: PlaygroundProperties;
    is_active: boolean;
  }>(
    `SELECT id, concept_id, slug, title, description, variation_order, renderer_type, configuration, is_active
     FROM concept_variations
     WHERE concept_id = $1 AND is_active = TRUE
     ORDER BY variation_order ASC`,
    [row.id]
  );

  const variations: ConceptVariationDTO[] = varRes.rows.map((v) => ({
    id: v.id,
    conceptId: v.concept_id,
    slug: v.slug,
    title: v.title,
    description: v.description,
    variationOrder: Number(v.variation_order),
    rendererType: v.renderer_type,
    configuration: v.configuration ?? {},
    isActive: v.is_active,
  }));

  const playground: PlaygroundConfigDTO = {
    id: row.pg_id,
    conceptId: row.id,
    rendererType: row.pg_renderer_type,
    configuration: row.pg_configuration ?? {},
    defaultProperties: row.pg_default_properties ?? {},
    supportedControls: Array.isArray(row.pg_supported_controls) ? row.pg_supported_controls : [],
    version: Number(row.pg_version),
  };

  let userProgress: ConceptDetailDTO['userProgress'] = null;
  let relatedAcknowledged: ConceptDetailDTO['relatedAcknowledged'] = null;

  if (userId) {
    const progRes = await tx.query<{
      status: ProgressStatus;
      first_acknowledged_at: string | Date;
      last_acknowledged_at: string | Date;
      content_version: number;
    }>(
      `SELECT status, first_acknowledged_at, last_acknowledged_at, content_version
       FROM user_concept_progress
       WHERE user_id = $1 AND concept_id = $2`,
      [userId, row.id]
    );
    const p = progRes.rows[0];
    if (p) {
      userProgress = {
        status: p.status,
        firstAcknowledgedAt: new Date(p.first_acknowledged_at).toISOString(),
        lastAcknowledgedAt: new Date(p.last_acknowledged_at).toISOString(),
        acknowledgedContentVersion: Number(p.content_version),
      };
    }

    if (row.related_concept_slug) {
      const relRes = await tx.query<{
        slug: string;
        title: string;
        status: ProgressStatus;
        first_acknowledged_at: string | Date;
      }>(
        `SELECT c.slug, c.title, ucp.status, ucp.first_acknowledged_at
         FROM concepts c
         JOIN user_concept_progress ucp ON ucp.concept_id = c.id
         WHERE c.slug = $1 AND ucp.user_id = $2`,
        [row.related_concept_slug, userId]
      );
      const rel = relRes.rows[0];
      if (rel) {
        relatedAcknowledged = {
          slug: rel.slug,
          title: rel.title,
          acknowledgedStatus: rel.status,
          firstAcknowledgedAt: new Date(rel.first_acknowledged_at).toISOString(),
        };
      }
    }
  }

  const importanceScore = Number(row.importance_score);
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    shortDescription: row.short_description,
    plainIntent: row.plain_intent,
    fullExplanation: row.full_explanation,
    usageContext: row.usage_context,
    vocabulary: Array.isArray(row.vocabulary) ? row.vocabulary : [],
    relatedConceptSlug: row.related_concept_slug,
    relatedAcknowledged,
    domain: {
      id: row.domain_id,
      slug: row.domain_slug,
      name: row.domain_name,
      description: row.domain_description,
      displayOrder: Number(row.domain_order),
      icon: row.domain_icon,
    },
    importanceScore,
    priorityBucket: getPriorityBucket(importanceScore),
    difficulty: row.difficulty,
    estimatedDuration: Number(row.estimated_duration),
    contentVersion: Number(row.content_version),
    isPublished: row.is_published,
    isArchived: row.is_archived,
    variations,
    playground,
    userProgress,
  };
}

const BASE_CONCEPT_SELECT = `
  SELECT
    c.id, c.slug, c.title, c.short_description, c.plain_intent,
    c.full_explanation, c.usage_context, c.vocabulary, c.related_concept_slug,
    c.importance_score, c.difficulty, c.estimated_duration, c.content_version,
    c.is_published, c.is_archived,
    d.id AS domain_id, d.slug AS domain_slug, d.name AS domain_name,
    d.description AS domain_description, d.display_order AS domain_order, d.icon AS domain_icon,
    pg.id AS pg_id, pg.renderer_type AS pg_renderer_type,
    pg.configuration AS pg_configuration,
    pg.default_properties AS pg_default_properties,
    pg.supported_controls AS pg_supported_controls,
    pg.version AS pg_version
  FROM concepts c
  JOIN domains d ON d.id = c.domain_id
  JOIN playground_configurations pg ON pg.concept_id = c.id
`;

export async function getConceptDetailById(
  tx: DbExecutor,
  conceptId: string,
  userId?: string | null
): Promise<ConceptDetailDTO | null> {
  const res = await tx.query<RawConceptRow>(`${BASE_CONCEPT_SELECT} WHERE c.id = $1`, [conceptId]);
  const row = res.rows[0];
  if (!row) return null;
  return hydrateConceptRow(tx, row, userId);
}

export async function getConceptDetailBySlug(
  db: DatabaseAdapter,
  slug: string,
  options?: { userId?: string | null; allowUnpublished?: boolean }
): Promise<ConceptDetailDTO | null> {
  return db.withTransaction(
    async (tx) => {
      const res = await tx.query<RawConceptRow>(`${BASE_CONCEPT_SELECT} WHERE c.slug = $1`, [slug]);
      const row = res.rows[0];
      if (!row) return null;

      // Allow viewing if published & non-archived, OR if admin/allowUnpublished, OR if already in user's inventory!
      if (!options?.allowUnpublished && (!row.is_published || row.is_archived)) {
        if (!options?.userId) return null;
        const inInv = await tx.query<{ id: string }>(
          `SELECT id FROM user_concept_progress WHERE user_id = $1 AND concept_id = $2`,
          [options.userId, row.id]
        );
        if (!inInv.rows[0]) return null;
      }

      return hydrateConceptRow(tx, row, options?.userId);
    },
    { userId: options?.userId ?? null, role: options?.userId ? 'member' : 'system' }
  );
}

export async function listPublishedConcepts(
  db: DbExecutor,
  filters?: { domainSlug?: DomainSlug; limit?: number; offset?: number }
): Promise<{ items: ConceptDetailDTO[]; total: number }> {
  const params: unknown[] = [];
  let where = `WHERE c.is_published = TRUE AND c.is_archived = FALSE`;

  if (filters?.domainSlug) {
    params.push(filters.domainSlug);
    where += ` AND d.slug = $${params.length}`;
  }

  const countRes = await db.query<{ count: string }>(
    `SELECT COUNT(*)::text AS count
     FROM concepts c
     JOIN domains d ON d.id = c.domain_id
     ${where}`,
    params
  );
  const total = Number(countRes.rows[0]?.count ?? 0);

  const limit = Math.min(Math.max(filters?.limit ?? 60, 1), 500);
  const offset = Math.max(filters?.offset ?? 0, 0);
  const queryParams = [...params, limit, offset];

  const rowsRes = await db.query<RawConceptRow>(
    `${BASE_CONCEPT_SELECT}
     ${where}
     ORDER BY c.importance_score DESC, c.title ASC
     LIMIT $${queryParams.length - 1} OFFSET $${queryParams.length}`,
    queryParams
  );

  if (rowsRes.rows.length === 0) {
    return { items: [], total };
  }

  // Batch-hydrate variations in 1 SQL query instead of N+1 sequential queries
  const conceptIds = rowsRes.rows.map((r) => r.id);
  const allVarsRes = await db.query<{
    id: string;
    concept_id: string;
    slug: string;
    title: string;
    description: string;
    variation_order: number;
    renderer_type: RendererType;
    configuration: PlaygroundProperties;
    is_active: boolean;
  }>(
    `SELECT id, concept_id, slug, title, description, variation_order, renderer_type, configuration, is_active
     FROM concept_variations
     WHERE concept_id = ANY($1::uuid[]) AND is_active = TRUE
     ORDER BY variation_order ASC`,
    [conceptIds]
  );

  const varsByConceptId = new Map<string, ConceptVariationDTO[]>();
  for (const v of allVarsRes.rows) {
    const list = varsByConceptId.get(v.concept_id) ?? [];
    list.push({
      id: v.id,
      conceptId: v.concept_id,
      slug: v.slug,
      title: v.title,
      description: v.description,
      variationOrder: Number(v.variation_order),
      rendererType: v.renderer_type,
      configuration: v.configuration ?? {},
      isActive: v.is_active,
    });
    varsByConceptId.set(v.concept_id, list);
  }

  const items: ConceptDetailDTO[] = rowsRes.rows.map((row) => {
    const importanceScore = Number(row.importance_score);
    return {
      id: row.id,
      slug: row.slug,
      title: row.title,
      shortDescription: row.short_description,
      plainIntent: row.plain_intent,
      fullExplanation: row.full_explanation,
      usageContext: row.usage_context,
      vocabulary: Array.isArray(row.vocabulary) ? row.vocabulary : [],
      relatedConceptSlug: row.related_concept_slug,
      relatedAcknowledged: null,
      domain: {
        id: row.domain_id,
        slug: row.domain_slug,
        name: row.domain_name,
        description: row.domain_description,
        displayOrder: Number(row.domain_order),
        icon: row.domain_icon,
      },
      importanceScore,
      priorityBucket: getPriorityBucket(importanceScore),
      difficulty: row.difficulty,
      estimatedDuration: Number(row.estimated_duration),
      contentVersion: Number(row.content_version),
      isPublished: row.is_published,
      isArchived: row.is_archived,
      variations: varsByConceptId.get(row.id) ?? [],
      playground: {
        id: row.pg_id,
        conceptId: row.id,
        rendererType: row.pg_renderer_type,
        configuration: row.pg_configuration ?? {},
        defaultProperties: row.pg_default_properties ?? {},
        supportedControls: Array.isArray(row.pg_supported_controls)
          ? row.pg_supported_controls
          : [],
        version: Number(row.pg_version),
      },
      userProgress: null,
    };
  });

  return { items, total };
}

/**
 * Strictly read-only database-backed Explore catalog query.
 * Supports natural-language search, full-text ranking, combined domain/difficulty/status filters,
 * scalable pagination, and authentic preview payloads without ever modifying discovery_state or progress.
 */
export async function explorePublishedConcepts(db: DatabaseAdapter, options?: ExploreOptions): Promise<ExploreResponseDTO> {
  const search = options?.search?.trim();
  if (!search) return explore(db, options, []);

  const lessons = await db.withTransaction(
    async (tx) =>
      (await tx.query<NamedLesson>('SELECT slug, title FROM concepts WHERE is_published = TRUE AND is_archived = FALSE')).rows,
    { userId: null, role: 'system' }
  );
  const found = await explore(db, options, lessons);
  const corrected = found.pagination.totalFiltered === 0 ? correctSpelling(search, lessons) : null;
  return corrected ? explore(db, { ...options, search: corrected }, lessons) : found;
}

interface ExploreOptions {
  userId?: string | null;
  search?: string;
  domain?: 'all' | DomainSlug;
  difficulty?: 'all' | Difficulty;
  status?: ExploreStatusFilter;
  sort?: ExploreSort;
  page?: number;
  pageSize?: number;
}

async function explore(
  db: DatabaseAdapter,
  options: ExploreOptions | undefined,
  lessons: NamedLesson[]
): Promise<ExploreResponseDTO> {
  const userId = options?.userId ?? null;
  const page = Math.max(options?.page ?? 1, 1);
  const pageSize = Math.min(Math.max(options?.pageSize ?? 18, 1), 60);
  const offset = (page - 1) * pageSize;

  return db.withTransaction(
    async (tx) => {
      const params: unknown[] = [];
      let userJoin = `LEFT JOIN user_concept_progress ucp ON FALSE`;
      if (userId) {
        params.push(userId);
        userJoin = `LEFT JOIN user_concept_progress ucp ON ucp.concept_id = c.id AND ucp.user_id = $1`;
      }

      const conditions: string[] = [
        `c.is_published = TRUE`,
        `c.is_archived = FALSE`,
        `d.is_active = TRUE`,
      ];

      if (options?.domain && options.domain !== 'all') {
        params.push(options.domain);
        conditions.push(`d.slug = $${params.length}`);
      }

      if (options?.difficulty && options.difficulty !== 'all') {
        params.push(options.difficulty);
        conditions.push(`c.difficulty = $${params.length}`);
      }

      if (options?.status && options.status !== 'all') {
        if (options.status === 'unacknowledged') {
          conditions.push(`ucp.id IS NULL`);
        } else if (userId) {
          params.push(options.status);
          conditions.push(`ucp.status = $${params.length}`);
        } else {
          conditions.push(`FALSE`);
        }
      }

      const rawSearch = options?.search?.trim() ?? '';
      let rankExpr = `0::double precision`;

      if (rawSearch.length > 0) {
        const docExpr = `(
          coalesce(c.title, '') || ' ' ||
          coalesce(c.slug, '') || ' ' ||
          coalesce(c.short_description, '') || ' ' ||
          coalesce(c.plain_intent, '') || ' ' ||
          coalesce(c.full_explanation, '') || ' ' ||
          coalesce(c.usage_context, '') || ' ' ||
          coalesce(c.vocabulary::text, '')
        )`;

        const ftsExpr = `(
          setweight(to_tsvector('english', coalesce(c.title, '')), 'A') ||
          setweight(to_tsvector('english', coalesce(c.plain_intent, '')), 'A') ||
          setweight(to_tsvector('english', coalesce(c.short_description, '')), 'B') ||
          setweight(to_tsvector('english', coalesce(c.vocabulary::text, '')), 'B') ||
          setweight(to_tsvector('english', coalesce(c.full_explanation, '') || ' ' || coalesce(c.usage_context, '')), 'C')
        )`;

        const searchBranches: string[] = [];
        const ranks: string[] = [];
        for (const spelling of spellings(rawSearch)) {
          params.push(wordStart(spelling, '\\m'));
          const phraseIdx = params.length;
          const tokens = extractSearchTokens(spelling);
          searchBranches.push(
            `c.title ~* $${phraseIdx}`,
            `c.slug ~* $${phraseIdx}`,
            `c.plain_intent ~* $${phraseIdx}`,
            `c.short_description ~* $${phraseIdx}`,
            `c.vocabulary::text ~* $${phraseIdx}`
          );

          const rankParts: string[] = [
            `CASE WHEN c.title ~* $${phraseIdx} THEN 5.0 ELSE 0.0 END`,
            `CASE WHEN c.plain_intent ~* $${phraseIdx} THEN 3.5 ELSE 0.0 END`,
            `CASE WHEN c.short_description ~* $${phraseIdx} THEN 2.0 ELSE 0.0 END`,
            `CASE WHEN c.vocabulary::text ~* $${phraseIdx} THEN 1.8 ELSE 0.0 END`,
          ];

          // Only apply English FTS / token matching when query does not look like a raw SQL wildcard literal
          const hasWildcardChars = /[%_\\]/.test(spelling);
          if (!hasWildcardChars && tokens.length > 0) {
            params.push(spelling);
            const plainTsIdx = params.length;
            searchBranches.push(`${ftsExpr} @@ plainto_tsquery('english', $${plainTsIdx})`);
            rankParts.push(`ts_rank_cd(${ftsExpr}, plainto_tsquery('english', $${plainTsIdx})) * 4.0`);

            const prefixAndQuery = tokens.map((t) => `${t}:*`).join(' & ');
            params.push(prefixAndQuery);
            const andTsIdx = params.length;
            searchBranches.push(`${ftsExpr} @@ to_tsquery('english', $${andTsIdx})`);
            rankParts.push(`ts_rank_cd(${ftsExpr}, to_tsquery('english', $${andTsIdx})) * 3.0`);

            // For conversational multi-word queries (3+ meaningful words like "The menu that opens below a button"),
            // match concepts where at least 60% of the stemmed/prefix tokens hit so beginners find concepts even with imperfect phrasing.
            if (tokens.length >= 3) {
              const minHits = Math.ceil(tokens.length * 0.6);
              const hitChecks: string[] = [];
              for (const tok of tokens) {
                params.push(`${tok}:*`);
                const tokTsIdx = params.length;
                params.push(wordStart(tok, '\\m'));
                const tokStartIdx = params.length;
                hitChecks.push(
                  `(CASE WHEN (${ftsExpr} @@ to_tsquery('english', $${tokTsIdx}) OR ${docExpr} ~* $${tokStartIdx}) THEN 1 ELSE 0 END)`
                );
              }
              const hitSumExpr = `(${hitChecks.join(' + ')})`;
              searchBranches.push(`${hitSumExpr} >= ${minHits}`);
              rankParts.push(`(${hitSumExpr}::double precision / ${tokens.length}.0) * 2.5`);
            }
          }
          ranks.push(`(${rankParts.join(' + ')})`);
        }
        rankExpr = `GREATEST(${ranks.join(', ')})`;

        const named = namePoints(rawSearch, lessons);
        if (named.size > 0) {
          params.push(JSON.stringify(Object.fromEntries(named)));
          const points = `($${params.length}::text::jsonb ->> c.slug)`;
          searchBranches.push(`${points} IS NOT NULL`);
          rankExpr = `(${rankExpr} + COALESCE(${points}::double precision, 0))`;
        }

        conditions.push(`(${searchBranches.join(' OR ')})`);
      }

      const whereClause = `WHERE ${conditions.join(' AND ')}`;

      let orderBy = `c.importance_score DESC, c.title ASC`;
      if (rawSearch.length > 0) {
        orderBy = `relevance_score DESC, c.importance_score DESC, c.title ASC`;
      } else if (options?.sort === 'alphabetical') {
        orderBy = `LOWER(c.title) ASC, c.title ASC`; // dictionary order, as in the inventory
      } else if (options?.sort === 'duration') {
        orderBy = `c.estimated_duration ASC, c.importance_score DESC, c.title ASC`;
      } else if (options?.sort === 'importance') {
        orderBy = `c.importance_score DESC, c.title ASC`;
      } else {
        // 'featured': weave across domains using priority buckets so exhibition showcases rich visual diversity
        orderBy = `c.importance_score DESC, d.display_order ASC, c.title ASC`;
      }

      const countRes = await tx.query<{ count: string }>(
        `SELECT COUNT(*)::text AS count
         FROM concepts c
         JOIN domains d ON d.id = c.domain_id
         ${userJoin}
         ${whereClause}`,
        params
      );
      const totalFiltered = Number(countRes.rows[0]?.count ?? 0);

      const listParams = [...params, pageSize, offset];
      const rowsRes = await tx.query<{
        id: string;
        slug: string;
        title: string;
        short_description: string;
        plain_intent: string;
        vocabulary: VocabularyItem[];
        importance_score: number;
        difficulty: Difficulty;
        estimated_duration: number;
        domain_id: string;
        domain_slug: DomainSlug;
        domain_name: string;
        domain_description: string;
        domain_order: number;
        domain_icon: string;
        pg_renderer_type: RendererType;
        pg_configuration: PlaygroundProperties;
        pg_default_properties: PlaygroundProperties;
        first_var_renderer_type: RendererType | null;
        first_var_configuration: PlaygroundProperties | null;
        variation_count: string;
        user_status: ProgressStatus | null;
        last_acknowledged_at: string | Date | null;
        relevance_score: number;
      }>(
        `SELECT
           c.id, c.slug, c.title, c.short_description, c.plain_intent,
           c.vocabulary, c.importance_score, c.difficulty, c.estimated_duration,
           d.id AS domain_id, d.slug AS domain_slug, d.name AS domain_name,
           d.description AS domain_description, d.display_order AS domain_order, d.icon AS domain_icon,
           pg.renderer_type AS pg_renderer_type,
           pg.configuration AS pg_configuration,
           pg.default_properties AS pg_default_properties,
           fv.renderer_type AS first_var_renderer_type,
           fv.configuration AS first_var_configuration,
           (SELECT COUNT(*) FROM concept_variations cv WHERE cv.concept_id = c.id AND cv.is_active = TRUE)::text AS variation_count,
           ucp.status AS user_status,
           ucp.last_acknowledged_at AS last_acknowledged_at,
           ${rankExpr} AS relevance_score
         FROM concepts c
         JOIN domains d ON d.id = c.domain_id
         JOIN playground_configurations pg ON pg.concept_id = c.id
         LEFT JOIN LATERAL (
           SELECT renderer_type, configuration
           FROM concept_variations
           WHERE concept_id = c.id AND is_active = TRUE
           ORDER BY variation_order ASC
           LIMIT 1
         ) fv ON TRUE
         ${userJoin}
         ${whereClause}
         ORDER BY ${orderBy}
         LIMIT $${listParams.length - 1} OFFSET $${listParams.length}`,
        listParams
      );

      // Global facets across all published concepts (unfiltered so navigation & counts stay accurate)
      const domainFacetRes = await tx.query<{
        slug: DomainSlug;
        name: string;
        description: string;
        cnt: string;
      }>(
        `SELECT d.slug, d.name, d.description,
                COUNT(c.id) FILTER (WHERE c.is_published = TRUE AND c.is_archived = FALSE)::text AS cnt
         FROM domains d
         LEFT JOIN concepts c ON c.domain_id = d.id
         WHERE d.is_active = TRUE
         GROUP BY d.id
         ORDER BY d.display_order ASC`
      );

      const diffFacetRes = await tx.query<{
        total_pub: string;
        foundational_cnt: string;
        intermediate_cnt: string;
        advanced_cnt: string;
      }>(
        `SELECT
           COUNT(*)::text AS total_pub,
           COUNT(*) FILTER (WHERE c.difficulty = 'foundational')::text AS foundational_cnt,
           COUNT(*) FILTER (WHERE c.difficulty = 'intermediate')::text AS intermediate_cnt,
           COUNT(*) FILTER (WHERE c.difficulty = 'advanced')::text AS advanced_cnt
         FROM concepts c
         JOIN domains d ON d.id = c.domain_id
         WHERE c.is_published = TRUE AND c.is_archived = FALSE AND d.is_active = TRUE`
      );

      const totalPublished = Number(diffFacetRes.rows[0]?.total_pub ?? 0);
      let learnedCount = 0;
      let alreadyKnownCount = 0;
      if (userId) {
        const statusFacetRes = await tx.query<{
          learned_cnt: string;
          known_cnt: string;
        }>(
          `SELECT
             COUNT(ucp.id) FILTER (WHERE ucp.status = 'learned')::text AS learned_cnt,
             COUNT(ucp.id) FILTER (WHERE ucp.status = 'already_known')::text AS known_cnt
           FROM concepts c
           JOIN domains d ON d.id = c.domain_id
           JOIN user_concept_progress ucp ON ucp.concept_id = c.id AND ucp.user_id = $1
           WHERE c.is_published = TRUE AND c.is_archived = FALSE AND d.is_active = TRUE`,
          [userId]
        );
        learnedCount = Number(statusFacetRes.rows[0]?.learned_cnt ?? 0);
        alreadyKnownCount = Number(statusFacetRes.rows[0]?.known_cnt ?? 0);
      }

      const items: ExploreConceptItemDTO[] = rowsRes.rows.map((r) => {
        const importanceScore = Number(r.importance_score);
        const vocab = Array.isArray(r.vocabulary) ? r.vocabulary : [];
        return {
          id: r.id,
          slug: r.slug,
          title: r.title,
          shortDescription: r.short_description,
          plainIntent: r.plain_intent,
          domain: {
            id: r.domain_id,
            slug: r.domain_slug,
            name: r.domain_name,
            description: r.domain_description,
            displayOrder: Number(r.domain_order),
            icon: r.domain_icon,
          },
          difficulty: r.difficulty,
          estimatedDuration: Number(r.estimated_duration),
          importanceScore,
          priorityBucket: getPriorityBucket(importanceScore),
          vocabularyTerms: vocab.map((v) => v.term).slice(0, 4),
          variationCount: Number(r.variation_count),
          preview: {
            rendererType: r.first_var_renderer_type ?? r.pg_renderer_type,
            props: {
              ...(r.pg_configuration ?? {}),
              ...(r.pg_default_properties ?? {}),
              ...(r.first_var_configuration ?? {}),
            },
          },
          userProgressStatus: r.user_status ?? null,
          lastAcknowledgedAt: r.last_acknowledged_at
            ? new Date(r.last_acknowledged_at).toISOString()
            : null,
        };
      });

      const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));

      return {
        items,
        pagination: {
          page,
          pageSize,
          totalFiltered,
          totalPages,
          hasMore: page < totalPages,
        },
        facets: {
          totalPublished,
          byDomain: domainFacetRes.rows.map((d) => ({
            slug: d.slug,
            name: d.name,
            description: d.description,
            count: Number(d.cnt),
          })),
          byStatus: {
            learned: learnedCount,
            alreadyKnown: alreadyKnownCount,
            unacknowledged: Math.max(0, totalPublished - learnedCount - alreadyKnownCount),
          },
          byDifficulty: {
            foundational: Number(diffFacetRes.rows[0]?.foundational_cnt ?? 0),
            intermediate: Number(diffFacetRes.rows[0]?.intermediate_cnt ?? 0),
            advanced: Number(diffFacetRes.rows[0]?.advanced_cnt ?? 0),
          },
        },
      };
    },
    { userId, role: userId ? 'member' : 'system' }
  );
}

export async function upsertConceptRecord(
  tx: DbExecutor,
  rawInput: AdminConceptUpsertInput
): Promise<string> {
  const input = AdminConceptUpsertSchema.parse(rawInput);

  const domainRes = await tx.query<{ id: string }>(`SELECT id FROM domains WHERE slug = $1`, [
    input.domainSlug,
  ]);
  const domainId = domainRes.rows[0]?.id;
  if (!domainId) {
    throw Object.assign(new Error(`Unknown domain slug: ${input.domainSlug}`), { statusCode: 400 });
  }

  const existingRes = await tx.query<{ id: string; content_version: number }>(
    `SELECT id, content_version FROM concepts WHERE slug = $1`,
    [input.slug]
  );

  let conceptId: string;
  if (existingRes.rows[0]) {
    conceptId = existingRes.rows[0].id;
    const nextVersion = Number(existingRes.rows[0].content_version) + 1;
    await tx.query(
      `UPDATE concepts
       SET title = $2,
           short_description = $3,
           plain_intent = $4,
           full_explanation = $5,
           usage_context = $6,
           vocabulary = $7::jsonb,
           related_concept_slug = $8,
           domain_id = $9,
           importance_score = $10,
           difficulty = $11,
           estimated_duration = $12,
           content_version = $13,
           is_published = $14,
           is_archived = $15,
           updated_at = NOW()
       WHERE id = $1`,
      [
        conceptId,
        input.title,
        input.shortDescription,
        input.plainIntent,
        input.fullExplanation,
        input.usageContext,
        JSON.stringify(input.vocabulary),
        input.relatedConceptSlug ?? null,
        domainId,
        input.importanceScore,
        input.difficulty,
        input.estimatedDuration,
        nextVersion,
        input.isPublished,
        input.isArchived,
      ]
    );
  } else {
    const ins = await tx.query<{ id: string }>(
      `INSERT INTO concepts (
         slug, title, short_description, plain_intent, full_explanation, usage_context,
         vocabulary, related_concept_slug, domain_id, importance_score, difficulty,
         estimated_duration, content_version, content_schema_version, is_published, is_archived
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9,$10,$11,$12,1,1,$13,$14)
       RETURNING id`,
      [
        input.slug,
        input.title,
        input.shortDescription,
        input.plainIntent,
        input.fullExplanation,
        input.usageContext,
        JSON.stringify(input.vocabulary),
        input.relatedConceptSlug ?? null,
        domainId,
        input.importanceScore,
        input.difficulty,
        input.estimatedDuration,
        input.isPublished,
        input.isArchived,
      ]
    );
    conceptId = ins.rows[0]!.id;
  }

  await tx.query(
    `INSERT INTO playground_configurations (
       concept_id, renderer_type, configuration, default_properties, supported_controls, version, updated_at
     )
     VALUES ($1, $2, $3::jsonb, $4::jsonb, $5::jsonb, 1, NOW())
     ON CONFLICT (concept_id)
     DO UPDATE SET
       renderer_type = EXCLUDED.renderer_type,
       configuration = EXCLUDED.configuration,
       default_properties = EXCLUDED.default_properties,
       supported_controls = EXCLUDED.supported_controls,
       version = playground_configurations.version + 1,
       updated_at = NOW()`,
    [
      conceptId,
      input.playground.rendererType,
      JSON.stringify(input.playground.configuration),
      JSON.stringify(input.playground.defaultProperties),
      JSON.stringify(input.playground.supportedControls),
    ]
  );

  await tx.query(`DELETE FROM concept_variations WHERE concept_id = $1`, [conceptId]);
  if (input.variations.length > 0) {
    const valuesSql: string[] = [];
    const varParams: unknown[] = [];
    for (const v of input.variations) {
      const base = varParams.length;
      valuesSql.push(
        `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6}, $${base + 7}::jsonb, $${base + 8})`
      );
      varParams.push(
        conceptId,
        v.slug,
        v.title,
        v.description,
        v.variationOrder,
        v.rendererType,
        JSON.stringify(v.configuration),
        v.isActive
      );
    }
    await tx.query(
      `INSERT INTO concept_variations (
         concept_id, slug, title, description, variation_order, renderer_type, configuration, is_active
       ) VALUES ${valuesSql.join(', ')}`,
      varParams
    );
  }

  return conceptId;
}

export async function listAllConceptsForAdmin(db: DbExecutor): Promise<
  Array<{
    id: string;
    slug: string;
    title: string;
    domainSlug: DomainSlug;
    domainName: string;
    importanceScore: number;
    difficulty: Difficulty;
    isPublished: boolean;
    isArchived: boolean;
    contentVersion: number;
    variationCount: number;
    rendererType: RendererType;
  }>
> {
  const res = await db.query<{
    id: string;
    slug: string;
    title: string;
    domain_slug: DomainSlug;
    domain_name: string;
    importance_score: number;
    difficulty: Difficulty;
    is_published: boolean;
    is_archived: boolean;
    content_version: number;
    variation_count: string;
    renderer_type: RendererType;
  }>(
    `SELECT c.id, c.slug, c.title, d.slug AS domain_slug, d.name AS domain_name,
            c.importance_score, c.difficulty, c.is_published, c.is_archived, c.content_version,
            pg.renderer_type,
            (SELECT COUNT(*) FROM concept_variations cv WHERE cv.concept_id = c.id AND cv.is_active = TRUE)::text AS variation_count
     FROM concepts c
     JOIN domains d ON d.id = c.domain_id
     JOIN playground_configurations pg ON pg.concept_id = c.id
     ORDER BY c.importance_score DESC, c.title ASC`
  );

  return res.rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    title: r.title,
    domainSlug: r.domain_slug,
    domainName: r.domain_name,
    importanceScore: Number(r.importance_score),
    difficulty: r.difficulty,
    isPublished: r.is_published,
    isArchived: r.is_archived,
    contentVersion: Number(r.content_version),
    variationCount: Number(r.variation_count),
    rendererType: r.renderer_type,
  }));
}
