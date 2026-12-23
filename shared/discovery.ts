import { type DomainSlug, getPriorityBucket } from './types.js';

// Used by the server and by guest learning in the browser, so both pick the next concept by one rule.

export interface CandidateConcept {
  id: string;
  slug: string;
  domainSlug: DomainSlug;
  importanceScore: number;
}

const BUCKET_WEIGHTS: Record<1 | 2 | 3 | 4 | 5, number> = {
  1: 24, // Foundational — strongly favored first
  2: 11, // Common
  3: 5,  // Intermediate
  4: 2,  // Advanced
  5: 1,  // Specialized
};

/**
 * Pure weighted priority-bucket selector.
 * Ensures foundational concepts lead early without creating a rigid linear syllabus,
 * while gently varying domains when consecutive concepts share the same domain.
 */
export function selectWeightedConcept(
  candidates: CandidateConcept[],
  options?: {
    preferredDomains?: DomainSlug[];
    lastDomainSlug?: DomainSlug | null;
    rng?: () => number;
  }
): CandidateConcept | null {
  if (candidates.length === 0) return null;

  const rng = options?.rng ?? Math.random;
  const preferred = new Set(options?.preferredDomains ?? []);

  // Restrict candidate pool to the top two available priority buckets so niche Priority 5
  // concepts never jump ahead while Priority 1 foundational concepts remain unexplored.
  const availableBuckets = Array.from(
    new Set(candidates.map((c) => getPriorityBucket(c.importanceScore)))
  ).sort((a, b) => a - b);

  const allowedBuckets = new Set(availableBuckets.slice(0, 2));
  const pool = candidates.filter((c) => allowedBuckets.has(getPriorityBucket(c.importanceScore)));

  const weights = pool.map((candidate) => {
    const bucket = getPriorityBucket(candidate.importanceScore);
    let weight = BUCKET_WEIGHTS[bucket] * (0.85 + (candidate.importanceScore % 20) / 100);

    if (preferred.has(candidate.domainSlug)) {
      weight *= 1.25;
    }
    if (options?.lastDomainSlug && candidate.domainSlug !== options.lastDomainSlug) {
      weight *= 1.35; // Encourage healthy cross-domain variety
    }
    return weight;
  });

  const totalWeight = weights.reduce((acc, w) => acc + w, 0);
  if (totalWeight <= 0) {
    return pool[0] ?? null;
  }

  let threshold = rng() * totalWeight;
  for (let i = 0; i < pool.length; i++) {
    threshold -= weights[i]!;
    if (threshold <= 0) {
      return pool[i]!;
    }
  }
  return pool[pool.length - 1] ?? null;
}

export function sanitizeTimezone(tz?: string): string {
  if (!tz) return 'UTC';
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return tz;
  } catch {
    return 'UTC';
  }
}
