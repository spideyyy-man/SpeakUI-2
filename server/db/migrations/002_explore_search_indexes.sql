-- SpeakUI — Explore Performance & Search Indexes (Migration 002)
-- Compatible with PostgreSQL 13–17+, Supabase, Neon, and PGlite.
-- Purely additive indexes; preserves all existing tables, columns, data, and RLS policies.

CREATE INDEX IF NOT EXISTS idx_concepts_published_difficulty
  ON concepts(difficulty, importance_score DESC)
  WHERE is_published = TRUE AND is_archived = FALSE;

CREATE INDEX IF NOT EXISTS idx_concepts_published_duration
  ON concepts(estimated_duration ASC, importance_score DESC)
  WHERE is_published = TRUE AND is_archived = FALSE;

CREATE INDEX IF NOT EXISTS idx_concepts_search_fts
  ON concepts USING GIN (
    to_tsvector(
      'english',
      coalesce(title, '') || ' ' ||
      coalesce(short_description, '') || ' ' ||
      coalesce(plain_intent, '') || ' ' ||
      coalesce(full_explanation, '') || ' ' ||
      coalesce(usage_context, '') || ' ' ||
      coalesce(vocabulary::text, '')
    )
  );
