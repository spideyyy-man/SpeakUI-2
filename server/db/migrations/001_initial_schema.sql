-- Speak UI — Canonical PostgreSQL Schema & Row-Level Security
-- Compatible with PostgreSQL 13–17+, Supabase, Neon, and PGlite (gen_random_uuid() is native in PG 13+ core)

-- 8.1 Users
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  experience_level TEXT CHECK (experience_level IS NULL OR experience_level IN ('beginner', 'builder', 'developer', 'designer')),
  interests JSONB NOT NULL DEFAULT '[]'::jsonb,
  onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'admin')),
  preferences JSONB NOT NULL DEFAULT '{"theme":"light","reducedMotion":false,"timezone":"UTC"}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS auth_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  purpose TEXT NOT NULL CHECK (purpose IN ('verify_email', 'reset_password')),
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8.2 Domains
CREATE TABLE IF NOT EXISTS domains (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  display_order INTEGER NOT NULL,
  icon TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

-- 8.3 Concepts
CREATE TABLE IF NOT EXISTS concepts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  short_description TEXT NOT NULL,
  plain_intent TEXT NOT NULL,
  full_explanation TEXT NOT NULL,
  usage_context TEXT NOT NULL,
  vocabulary JSONB NOT NULL DEFAULT '[]'::jsonb,
  related_concept_slug TEXT,
  domain_id UUID NOT NULL REFERENCES domains(id) ON DELETE RESTRICT,
  importance_score INTEGER NOT NULL CHECK (importance_score BETWEEN 1 AND 100),
  difficulty TEXT NOT NULL CHECK (difficulty IN ('foundational', 'intermediate', 'advanced')),
  estimated_duration INTEGER NOT NULL DEFAULT 2 CHECK (estimated_duration BETWEEN 1 AND 15),
  content_version INTEGER NOT NULL DEFAULT 1,
  content_schema_version INTEGER NOT NULL DEFAULT 1,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8.4 Concept Variations
CREATE TABLE IF NOT EXISTS concept_variations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  concept_id UUID NOT NULL REFERENCES concepts(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  variation_order INTEGER NOT NULL,
  renderer_type TEXT NOT NULL,
  configuration JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  UNIQUE (concept_id, slug)
);

-- 8.5 Playground Configurations
CREATE TABLE IF NOT EXISTS playground_configurations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  concept_id UUID NOT NULL UNIQUE REFERENCES concepts(id) ON DELETE CASCADE,
  renderer_type TEXT NOT NULL,
  configuration JSONB NOT NULL DEFAULT '{}'::jsonb,
  default_properties JSONB NOT NULL DEFAULT '{}'::jsonb,
  supported_controls JSONB NOT NULL DEFAULT '[]'::jsonb,
  version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8.6 User Concept Progress
CREATE TABLE IF NOT EXISTS user_concept_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  concept_id UUID NOT NULL REFERENCES concepts(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('learned', 'already_known')),
  first_acknowledged_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_acknowledged_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  content_version INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, concept_id)
);

-- 8.7 Activity History
CREATE TABLE IF NOT EXISTS activity_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  concept_id UUID NOT NULL REFERENCES concepts(id) ON DELETE CASCADE,
  action TEXT NOT NULL CHECK (action IN ('learned', 'already_known')),
  event_kind TEXT NOT NULL DEFAULT 'discovery' CHECK (event_kind IN ('discovery', 'status_correction')),
  occurred_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  timezone TEXT NOT NULL DEFAULT 'UTC',
  content_version INTEGER NOT NULL DEFAULT 1,
  idempotency_key TEXT,
  UNIQUE (user_id, idempotency_key)
);

ALTER TABLE activity_history
  ADD COLUMN IF NOT EXISTS event_kind TEXT NOT NULL DEFAULT 'discovery';

-- 8.8 Discovery State
CREATE TABLE IF NOT EXISTS discovery_state (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  current_concept_id UUID REFERENCES concepts(id) ON DELETE SET NULL,
  selection_timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  selection_algorithm_version INTEGER NOT NULL DEFAULT 1,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8.9 Database Indexes
CREATE INDEX IF NOT EXISTS idx_concepts_domain_id ON concepts(domain_id);
CREATE INDEX IF NOT EXISTS idx_concepts_importance_score ON concepts(importance_score DESC);
CREATE INDEX IF NOT EXISTS idx_concepts_is_published ON concepts(is_published) WHERE is_archived = FALSE;
CREATE INDEX IF NOT EXISTS idx_variations_concept_order ON concept_variations(concept_id, variation_order);
CREATE INDEX IF NOT EXISTS idx_user_progress_user_id ON user_concept_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_concept_id ON user_concept_progress(concept_id);
CREATE INDEX IF NOT EXISTS idx_activity_history_user_id ON activity_history(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_history_occurred_at ON activity_history(occurred_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_history_concept_id ON activity_history(concept_id);
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions(user_id);

-- Part 17: Row-Level Security (RLS)
-- Enforces strict tenant isolation using session variables app.current_user_id and app.current_user_role
ALTER TABLE user_concept_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE discovery_state ENABLE ROW LEVEL SECURITY;

-- Hosted Postgres (Supabase) serves the public schema over a REST API with a public key: RLS with no
-- policies closes these tables to it. The app connects as the tables' owner, which RLS does not restrict.
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE auth_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE domains ENABLE ROW LEVEL SECURITY;
ALTER TABLE concepts ENABLE ROW LEVEL SECURITY;
ALTER TABLE concept_variations ENABLE ROW LEVEL SECURITY;
ALTER TABLE playground_configurations ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'user_concept_progress' AND policyname = 'user_progress_isolation'
  ) THEN
    CREATE POLICY user_progress_isolation ON user_concept_progress
      USING (
        current_setting('app.current_user_role', true) = 'system'
        OR user_id::text = current_setting('app.current_user_id', true)
      )
      WITH CHECK (
        current_setting('app.current_user_role', true) = 'system'
        OR user_id::text = current_setting('app.current_user_id', true)
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'activity_history' AND policyname = 'activity_history_isolation'
  ) THEN
    CREATE POLICY activity_history_isolation ON activity_history
      USING (
        current_setting('app.current_user_role', true) = 'system'
        OR user_id::text = current_setting('app.current_user_id', true)
      )
      WITH CHECK (
        current_setting('app.current_user_role', true) = 'system'
        OR user_id::text = current_setting('app.current_user_id', true)
      );
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'discovery_state' AND policyname = 'discovery_state_isolation'
  ) THEN
    CREATE POLICY discovery_state_isolation ON discovery_state
      USING (
        current_setting('app.current_user_role', true) = 'system'
        OR user_id::text = current_setting('app.current_user_id', true)
      )
      WITH CHECK (
        current_setting('app.current_user_role', true) = 'system'
        OR user_id::text = current_setting('app.current_user_id', true)
      );
  END IF;
END $$;

ALTER TABLE users
  ALTER COLUMN preferences SET DEFAULT '{"theme":"light","reducedMotion":false,"timezone":"UTC"}'::jsonb;
