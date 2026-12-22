-- =============================================================================
-- Migration 001: Initial Normalized Portfolio Schema
-- Project: ashi.dev (Savishka Ashinshana Personal Portfolio)
-- Safety: Additive only (no DROP TABLE statements). Safe to inspect & review.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Private schema for internal authorization & trigger helper functions
-- (not exposed via Supabase Data API)
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;

-- Shared updated_at trigger function
CREATE OR REPLACE FUNCTION private.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- =============================================================================
-- 1. admin_users (Explicit RBAC registry — never trust auth.uid() alone)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id    uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email      text NOT NULL UNIQUE
               CHECK (
                 char_length(trim(email)) BETWEEN 5 AND 254
                 AND trim(email) ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'
               ),
  role       text NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'super_admin')),
  is_active  boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_admin_users_active
  ON public.admin_users (user_id)
  WHERE is_active = true;

DROP TRIGGER IF EXISTS trg_admin_users_updated_at ON public.admin_users;
CREATE TRIGGER trg_admin_users_updated_at
  BEFORE UPDATE ON public.admin_users
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- =============================================================================
-- 2. profiles (Primary identity, hero copy, traits, CV & asset references)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug                text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]+$'),
  brand_logo          text NOT NULL,
  display_name        text NOT NULL,
  short_name          text NOT NULL,
  hero_greeting       text NOT NULL,
  hero_heading_prefix text NOT NULL,
  hero_heading_name   text NOT NULL,
  professional_title  text NOT NULL,
  degree              text NOT NULL,
  university          text NOT NULL,
  batch               text NOT NULL,
  intro               text NOT NULL,
  traits              jsonb NOT NULL DEFAULT '[]'::jsonb
                        CHECK (jsonb_typeof(traits) = 'array'),
  email               text NOT NULL
                        CHECK (
                          char_length(trim(email)) BETWEEN 5 AND 254
                          AND trim(email) ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'
                        ),
  hero_image_key      text NOT NULL DEFAULT 'hero-developer',
  hero_image_url      text CHECK (hero_image_url IS NULL OR hero_image_url ~ '^https://'),
  cv_url              text CHECK (cv_url IS NULL OR cv_url ~ '^https://'),
  closing_message     text NOT NULL,
  is_published        boolean NOT NULL DEFAULT true,
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_profiles_published
  ON public.profiles (slug)
  WHERE is_published = true;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- =============================================================================
-- 3. portfolio_settings (Flexible key-value configuration)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.portfolio_settings (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key   text NOT NULL UNIQUE CHECK (setting_key ~ '^[a-z0-9_]+$'),
  setting_value jsonb NOT NULL,
  is_public     boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_portfolio_settings_public
  ON public.portfolio_settings (setting_key)
  WHERE is_public = true;

DROP TRIGGER IF EXISTS trg_portfolio_settings_updated_at ON public.portfolio_settings;
CREATE TRIGGER trg_portfolio_settings_updated_at
  BEFORE UPDATE ON public.portfolio_settings
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- =============================================================================
-- 4. social_links (GitHub, LinkedIn, Email & future profiles)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.social_links (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id    uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  slug          text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]+$'),
  platform      text NOT NULL,
  label         text NOT NULL,
  handle        text,
  url           text NOT NULL CHECK (url ~ '^(https://|mailto:)'),
  icon_key      text NOT NULL,
  tone          text NOT NULL DEFAULT 'lavender'
                  CHECK (tone IN ('lavender', 'sky', 'pink', 'butter', 'neutral')),
  display_order integer NOT NULL DEFAULT 0,
  is_published  boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_social_links_profile_id
  ON public.social_links (profile_id);

CREATE INDEX IF NOT EXISTS idx_social_links_published_order
  ON public.social_links (display_order)
  WHERE is_published = true;

DROP TRIGGER IF EXISTS trg_social_links_updated_at ON public.social_links;
CREATE TRIGGER trg_social_links_updated_at
  BEFORE UPDATE ON public.social_links
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- =============================================================================
-- 5. career_interests ("What I'm Exploring" — 7 IT paths)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.career_interests (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug          text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]+$'),
  title         text NOT NULL,
  note          text NOT NULL,
  icon_key      text NOT NULL,
  tone          text NOT NULL DEFAULT 'lavender'
                  CHECK (tone IN ('lavender', 'sky', 'pink', 'butter', 'neutral')),
  display_order integer NOT NULL DEFAULT 0,
  is_published  boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_career_interests_published_order
  ON public.career_interests (display_order)
  WHERE is_published = true;

DROP TRIGGER IF EXISTS trg_career_interests_updated_at ON public.career_interests;
CREATE TRIGGER trg_career_interests_updated_at
  BEFORE UPDATE ON public.career_interests
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- =============================================================================
-- 6. projects (Individual & Group projects with local asset + Storage support)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.projects (
  id                     uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug                   text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]+$'),
  project_type           text NOT NULL CHECK (project_type IN ('individual', 'group')),
  ownership_label        text NOT NULL,
  platform_badge         text,
  title                  text NOT NULL,
  category               text NOT NULL,
  description            text NOT NULL,
  role                   text NOT NULL,
  tone                   text NOT NULL DEFAULT 'lavender'
                           CHECK (tone IN ('lavender', 'sky', 'pink', 'butter', 'neutral')),
  preview_type           text NOT NULL,
  image_key              text,
  image_url              text CHECK (image_url IS NULL OR image_url ~ '^https://'),
  github_url             text CHECK (github_url IS NULL OR github_url ~ '^https://'),
  secondary_github_url   text CHECK (secondary_github_url IS NULL OR secondary_github_url ~ '^https://'),
  secondary_github_label text,
  live_url               text CHECK (live_url IS NULL OR live_url ~ '^https://'),
  repo_private_note      boolean NOT NULL DEFAULT false,
  show_in_hero           boolean NOT NULL DEFAULT false,
  hero_order             integer NOT NULL DEFAULT 0,
  display_order          integer NOT NULL DEFAULT 0,
  is_published           boolean NOT NULL DEFAULT true,
  created_at             timestamptz NOT NULL DEFAULT now(),
  updated_at             timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_projects_published_type_order
  ON public.projects (project_type, display_order)
  WHERE is_published = true;

CREATE INDEX IF NOT EXISTS idx_projects_hero_order
  ON public.projects (hero_order)
  WHERE is_published = true AND show_in_hero = true;

DROP TRIGGER IF EXISTS trg_projects_updated_at ON public.projects;
CREATE TRIGGER trg_projects_updated_at
  BEFORE UPDATE ON public.projects
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- =============================================================================
-- 7. project_technologies (Normalized tech tags per project)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.project_technologies (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id    uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  name          text NOT NULL CHECK (char_length(trim(name)) > 0),
  display_order integer NOT NULL DEFAULT 0,
  created_at    timestamptz NOT NULL DEFAULT now(),
  UNIQUE (project_id, name)
);

CREATE INDEX IF NOT EXISTS idx_project_technologies_project_id
  ON public.project_technologies (project_id, display_order);

-- =============================================================================
-- 8. skill_categories (6 colourful skill buckets)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.skill_categories (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug          text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]+$'),
  title         text NOT NULL,
  icon_key      text NOT NULL,
  tone          text NOT NULL DEFAULT 'lavender'
                  CHECK (tone IN ('lavender', 'sky', 'pink', 'butter', 'neutral')),
  display_order integer NOT NULL DEFAULT 0,
  is_published  boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_skill_categories_published_order
  ON public.skill_categories (display_order)
  WHERE is_published = true;

DROP TRIGGER IF EXISTS trg_skill_categories_updated_at ON public.skill_categories;
CREATE TRIGGER trg_skill_categories_updated_at
  BEFORE UPDATE ON public.skill_categories
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- =============================================================================
-- 9. skills (Normalized skills linked to skill_categories)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.skills (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id   uuid NOT NULL REFERENCES public.skill_categories(id) ON DELETE CASCADE,
  name          text NOT NULL CHECK (char_length(trim(name)) > 0),
  display_order integer NOT NULL DEFAULT 0,
  is_published  boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),
  UNIQUE (category_id, name)
);

CREATE INDEX IF NOT EXISTS idx_skills_category_id
  ON public.skills (category_id, display_order);

DROP TRIGGER IF EXISTS trg_skills_updated_at ON public.skills;
CREATE TRIGGER trg_skills_updated_at
  BEFORE UPDATE ON public.skills
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- =============================================================================
-- 10. education (Academic qualifications with institution logo references)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.education (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug          text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]+$'),
  monogram      text NOT NULL,
  degree        text NOT NULL,
  institution   text NOT NULL,
  status        text NOT NULL,
  logo_key      text,
  logo_url      text CHECK (logo_url IS NULL OR logo_url ~ '^https://'),
  tone          text NOT NULL DEFAULT 'lavender'
                  CHECK (tone IN ('lavender', 'sky', 'pink', 'butter', 'neutral')),
  display_order integer NOT NULL DEFAULT 0,
  is_published  boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_education_published_order
  ON public.education (display_order)
  WHERE is_published = true;

DROP TRIGGER IF EXISTS trg_education_updated_at ON public.education;
CREATE TRIGGER trg_education_updated_at
  BEFORE UPDATE ON public.education
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- =============================================================================
-- 11. certifications (Courses & credentials with distinct icon keys)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.certifications (
  id                    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug                  text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]+$'),
  title                 text NOT NULL,
  issuer                text NOT NULL,
  icon_type             text NOT NULL,
  tone                  text NOT NULL DEFAULT 'lavender'
                          CHECK (tone IN ('lavender', 'sky', 'pink', 'butter', 'neutral')),
  credential_url        text CHECK (credential_url IS NULL OR credential_url ~ '^https://'),
  certificate_image_url text CHECK (certificate_image_url IS NULL OR certificate_image_url ~ '^https://'),
  display_order         integer NOT NULL DEFAULT 0,
  is_published          boolean NOT NULL DEFAULT true,
  created_at            timestamptz NOT NULL DEFAULT now(),
  updated_at            timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_certifications_published_order
  ON public.certifications (display_order)
  WHERE is_published = true;

DROP TRIGGER IF EXISTS trg_certifications_updated_at ON public.certifications;
CREATE TRIGGER trg_certifications_updated_at
  BEFORE UPDATE ON public.certifications
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- =============================================================================
-- 12. activities ("Beyond the Classroom" — NAIA & NSBM IEEE)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.activities (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug          text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]+$'),
  title         text NOT NULL,
  role          text NOT NULL,
  note          text NOT NULL,
  logo_key      text,
  logo_url      text CHECK (logo_url IS NULL OR logo_url ~ '^https://'),
  logo_alt      text,
  tags          text[] NOT NULL DEFAULT '{}',
  tone          text NOT NULL DEFAULT 'lavender'
                  CHECK (tone IN ('lavender', 'sky', 'pink', 'butter', 'neutral')),
  display_order integer NOT NULL DEFAULT 0,
  is_published  boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_activities_published_order
  ON public.activities (display_order)
  WHERE is_published = true;

DROP TRIGGER IF EXISTS trg_activities_updated_at ON public.activities;
CREATE TRIGGER trg_activities_updated_at
  BEFORE UPDATE ON public.activities
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();

-- =============================================================================
-- 13. contact_messages (Private admin inbox; inserts via future Edge Function)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_name  text NOT NULL CHECK (char_length(trim(sender_name)) BETWEEN 2 AND 100),
  sender_email text NOT NULL
                 CHECK (
                   char_length(trim(sender_email)) BETWEEN 5 AND 254
                   AND trim(sender_email) ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'
                 ),
  message      text NOT NULL CHECK (char_length(trim(message)) BETWEEN 5 AND 3000),
  status       text NOT NULL DEFAULT 'unread'
                 CHECK (status IN ('unread', 'read', 'archived', 'spam')),
  ip_hash      text,
  user_agent   text,
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_status_created
  ON public.contact_messages (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_contact_messages_ip_hash_created
  ON public.contact_messages (ip_hash, created_at DESC)
  WHERE ip_hash IS NOT NULL;

DROP TRIGGER IF EXISTS trg_contact_messages_updated_at ON public.contact_messages;
CREATE TRIGGER trg_contact_messages_updated_at
  BEFORE UPDATE ON public.contact_messages
  FOR EACH ROW EXECUTE FUNCTION private.set_updated_at();
