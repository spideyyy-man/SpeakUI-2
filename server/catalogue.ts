import { createHash } from 'node:crypto';
import {
  type AdminConceptUpsertInput,
  type ConceptDetailDTO,
  type DomainDTO,
  type ExploreConceptItemDTO,
  getPriorityBucket,
} from '../shared/types.js';
import { type CatalogueSource, addCatalogueRoutes, createBaseApp, handleError } from './app.js';
import { ALL_SEED_CONCEPTS, CANONICAL_DOMAINS } from './seed/index.js';
import { correctSpelling, extractSearchTokens, namePoints, spellings, stem, wordStart, wordsOf } from './search.js';

/**
 * The read-only library for a server without a database: the published lessons, straight from the seed files.
 * Answers must match server/services/conceptService.ts; tests/catalogue.test.ts runs both side by side.
 */

/** The same id on every instance and deploy, because nothing is stored. */
function stableUuid(name: string): string {
  const hex = createHash('sha256').update(`speakui:${name}`).digest('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-5${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

const DOMAINS: DomainDTO[] = CANONICAL_DOMAINS.map((d) => ({ id: stableUuid(`domain:${d.slug}`), ...d }));

function toDetail(c: AdminConceptUpsertInput): ConceptDetailDTO {
  const id = stableUuid(`concept:${c.slug}`);
  return {
    id,
    slug: c.slug,
    title: c.title,
    shortDescription: c.shortDescription,
    plainIntent: c.plainIntent,
    fullExplanation: c.fullExplanation,
    usageContext: c.usageContext,
    vocabulary: c.vocabulary,
    relatedConceptSlug: c.relatedConceptSlug ?? null,
    relatedAcknowledged: null,
    domain: DOMAINS.find((d) => d.slug === c.domainSlug)!,
    importanceScore: c.importanceScore,
    priorityBucket: getPriorityBucket(c.importanceScore),
    difficulty: c.difficulty,
    estimatedDuration: c.estimatedDuration,
    contentVersion: 1,
    isPublished: c.isPublished,
    isArchived: c.isArchived,
    variations: c.variations
      .filter((v) => v.isActive)
      .sort((a, b) => a.variationOrder - b.variationOrder)
      .map((v) => ({ id: stableUuid(`variation:${c.slug}/${v.slug}`), conceptId: id, ...v })),
    playground: { id: stableUuid(`playground:${c.slug}`), conceptId: id, ...c.playground, version: 1 },
    userProgress: null,
  };
}

const CONCEPTS: ConceptDetailDTO[] = ALL_SEED_CONCEPTS.filter((c) => c.isPublished && !c.isArchived)
  .map(toDetail)
  .sort((a, b) => b.importanceScore - a.importanceScore || compare(a.title, b.title));

function toExploreItem(c: ConceptDetailDTO): ExploreConceptItemDTO {
  const first = c.variations[0];
  return {
    id: c.id,
    slug: c.slug,
    title: c.title,
    shortDescription: c.shortDescription,
    plainIntent: c.plainIntent,
    domain: c.domain,
    difficulty: c.difficulty,
    estimatedDuration: c.estimatedDuration,
    importanceScore: c.importanceScore,
    priorityBucket: c.priorityBucket,
    vocabularyTerms: c.vocabulary.map((v) => v.term).slice(0, 4),
    variationCount: c.variations.length,
    preview: {
      rendererType: first?.rendererType ?? c.playground.rendererType,
      props: { ...c.playground.configuration, ...c.playground.defaultProperties, ...first?.configuration },
    },
    userProgressStatus: null,
    lastAcknowledgedAt: null,
  };
}

// ----- Search: what PostgreSQL's full-text search does for the database version, in plain code -----

// PostgreSQL's English stop words that extractSearchTokens lets through; to_tsquery drops them.
const PG_STOP_WORDS = new Set(
  (
    'a about above after again against all am an and any are as at be because been before being below between ' +
    'both but by can did do does doing don down during each few for from further had has have having he her here ' +
    'hers herself him himself his how i if in into is it its itself just me more most my myself no nor not now of ' +
    'off on once only or other our ours ourselves out over own s same she should so some such t than that the ' +
    'their theirs them themselves then there these they this those through to too under until up very was we were ' +
    'what when where which while who whom why will with you your yours yourself yourselves'
  ).split(' ')
);

interface SearchDoc {
  title: string;
  slug: string;
  intent: string;
  short: string;
  vocabulary: string;
  all: string;
  /** Each word with the weight of the field it stands in (PostgreSQL's A, B and C). */
  words: Array<{ word: string; stem: string; weight: number }>;
}

const searchDocs = new Map<string, SearchDoc>();

function searchDocOf(c: ConceptDetailDTO): SearchDoc {
  let doc = searchDocs.get(c.slug);
  if (!doc) {
    const vocabulary = c.vocabulary.map((v) => `${v.term}\n${v.definition}\n${v.aiPromptCue}`).join('\n');
    const body = `${c.fullExplanation} ${c.usageContext}`;
    const weighted = (text: string, weight: number) =>
      wordsOf(text).map((word) => ({ word, stem: stem(word), weight }));
    doc = {
      title: c.title.toLowerCase(),
      slug: c.slug,
      intent: c.plainIntent.toLowerCase(),
      short: c.shortDescription.toLowerCase(),
      vocabulary: vocabulary.toLowerCase(),
      all: [c.title, c.slug, c.shortDescription, c.plainIntent, body, vocabulary].join(' ').toLowerCase(),
      words: [
        ...weighted(c.title, 1),
        ...weighted(c.plainIntent, 1),
        ...weighted(c.shortDescription, 0.4),
        ...weighted(vocabulary, 0.4),
        ...weighted(body, 0.2),
      ],
    };
    searchDocs.set(c.slug, doc);
  }
  return doc;
}

/**
 * Relevance of one concept, or null when it does not match.
 * shortcut: several words score by how often they appear, not by how close together they stand (ts_rank_cd).
 */
function relevance(doc: SearchDoc, rawSearch: string): number | null {
  const startsWord = (text: string) => new RegExp(wordStart(text, '(?<![a-z0-9_])'), 'i');
  const phrase = startsWord(rawSearch);
  let matched = phrase.test(doc.slug);
  let score = 0;
  for (const [text, points] of [[doc.title, 5], [doc.intent, 3.5], [doc.short, 2], [doc.vocabulary, 1.8]] as const) {
    if (phrase.test(text)) {
      matched = true;
      score += points;
    }
  }

  const tokens = extractSearchTokens(rawSearch);
  // As in the database version, a search holding % _ or \ is taken literally.
  if (tokens.length > 0 && !/[%_\\]/.test(rawSearch)) {
    const weightOf = (term: string, prefix: boolean) => {
      const termStem = stem(term);
      return doc.words.reduce(
        (sum, w) => (w.stem === termStem || (prefix && w.word.startsWith(term)) ? sum + w.weight : sum),
        0
      );
    };
    const scoreAll = (terms: string[], prefix: boolean) => {
      const weights = terms.filter((t) => !PG_STOP_WORDS.has(t)).map((t) => weightOf(t, prefix));
      return weights.length > 0 && weights.every((w) => w > 0) ? Math.min(...weights) / weights.length : 0;
    };
    const exact = scoreAll([...new Set(wordsOf(rawSearch))], false);
    const byPrefix = scoreAll(tokens, true);
    if (exact > 0 || byPrefix > 0) matched = true;
    score += exact * 4 + byPrefix * 3;

    if (tokens.length >= 3) {
      const hits = tokens.filter(
        (t) => startsWord(t).test(doc.all) || (!PG_STOP_WORDS.has(t) && weightOf(t, true) > 0)
      ).length;
      if (hits >= Math.ceil(tokens.length * 0.6)) matched = true;
      score += (hits / tokens.length) * 2.5;
    }
  }
  return matched ? score : null;
}

/** Every match with its relevance: by either spelling of the search, and by the lesson's names. */
function matches(concepts: ConceptDetailDTO[], search: string): Map<ConceptDetailDTO, number> {
  const named = namePoints(search, concepts);
  const scores = new Map<ConceptDetailDTO, number>();
  for (const c of concepts) {
    const byText = spellings(search)
      .map((s) => relevance(searchDocOf(c), s))
      .filter((s) => s !== null);
    const points = named.get(c.slug);
    if (points !== undefined || byText.length > 0) scores.set(c, (points ?? 0) + Math.max(0, ...byText));
  }
  return scores;
}

const byDifficulty = (difficulty: string) => CONCEPTS.filter((c) => c.difficulty === difficulty).length;
const inDomain = (slug: string) => CONCEPTS.filter((c) => c.domain.slug === slug).length;

export const seedCatalogue: CatalogueSource = {
  async listDomains() {
    return DOMAINS.map((d) => ({ ...d, conceptCount: inDomain(d.slug) }));
  },

  async listPublishedConcepts(filters) {
    const all = filters?.domainSlug ? CONCEPTS.filter((c) => c.domain.slug === filters.domainSlug) : CONCEPTS;
    const offset = filters?.offset ?? 0;
    return { items: all.slice(offset, offset + (filters?.limit ?? 60)), total: all.length };
  },

  async getConceptDetailBySlug(slug) {
    return CONCEPTS.find((c) => c.slug === slug) ?? null;
  },

  async explorePublishedConcepts({ search, domain = 'all', difficulty = 'all', status = 'all', sort, page = 1, pageSize = 18 }) {
    // Nobody is signed in here, so every concept is unacknowledged.
    let found = CONCEPTS.filter(
      (c) =>
        (domain === 'all' || c.domain.slug === domain) &&
        (difficulty === 'all' || c.difficulty === difficulty) &&
        (status === 'all' || status === 'unacknowledged')
    );

    const rawSearch = search?.trim() ?? '';
    // CONCEPTS is already in importance, then title order, and sorting keeps that order for ties.
    if (rawSearch) {
      let scores = matches(found, rawSearch);
      const corrected = scores.size === 0 ? correctSpelling(rawSearch, CONCEPTS) : null;
      if (corrected) scores = matches(found, corrected);
      found = [...scores.keys()].sort((a, b) => scores.get(b)! - scores.get(a)!);
    } else if (sort === 'alphabetical') {
      found.sort((a, b) => compare(a.title.toLowerCase(), b.title.toLowerCase()) || compare(a.title, b.title));
    } else if (sort === 'duration') {
      found.sort((a, b) => a.estimatedDuration - b.estimatedDuration);
    } else if (sort !== 'importance') {
      found.sort((a, b) => b.importanceScore - a.importanceScore || a.domain.displayOrder - b.domain.displayOrder);
    }

    const totalPages = Math.max(1, Math.ceil(found.length / pageSize));
    return {
      items: found.slice((page - 1) * pageSize, page * pageSize).map(toExploreItem),
      pagination: { page, pageSize, totalFiltered: found.length, totalPages, hasMore: page < totalPages },
      facets: {
        totalPublished: CONCEPTS.length,
        byDomain: DOMAINS.map((d) => ({
          slug: d.slug,
          name: d.name,
          description: d.description,
          count: inDomain(d.slug),
        })),
        byStatus: { learned: 0, alreadyKnown: 0, unacknowledged: CONCEPTS.length },
        byDifficulty: {
          foundational: byDifficulty('foundational'),
          intermediate: byDifficulty('intermediate'),
          advanced: byDifficulty('advanced'),
        },
      },
    };
  },
};

/** The API without accounts: the library is open, and progress stays in each visitor's browser. */
export function createCatalogueApp() {
  const app = createBaseApp();

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', accounts: false, timestamp: new Date().toISOString() });
  });
  app.get('/api/auth/me', (_req, res) => {
    res.setHeader('Cache-Control', 'no-store, private');
    res.json({ user: null, accounts: false });
  });

  addCatalogueRoutes(app, seedCatalogue, { accounts: false });

  app.use('/api', (_req, res) => {
    res.status(503).json({
      error: {
        code: 'ACCOUNTS_UNAVAILABLE',
        message: 'Accounts are not available on this site. You can learn without one; your progress stays in this browser.',
      },
    });
  });
  app.use(handleError);

  return app;
}
