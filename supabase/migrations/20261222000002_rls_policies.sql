-- =============================================================================
-- Migration 002: Row Level Security (RLS) & Dedicated Admin Authorization
-- Project: ashi.dev (Savishka Ashinshana Personal Portfolio)
--
-- Security principles enforced:
--   1. Every exposed table in `public` has RLS enabled.
--   2. `private.is_admin()` lives in the non-exposed `private` schema, uses
--      SECURITY DEFINER with `SET search_path = ''`, and checks `(select auth.uid())`
--      against `public.admin_users` — preventing circular RLS dependencies.
--   3. Regular authenticated users are NEVER treated as administrators.
--   4. Public (`anon`) users can read ONLY published portfolio content.
--   5. `contact_messages` has ZERO public access (no anon SELECT/INSERT/UPDATE/DELETE).
--   6. Every policy uses `TO anon` / `TO authenticated` (never deprecated `auth.role()`).
-- =============================================================================

-- Restrict `private` schema strictly to `authenticated` and `service_role`
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon;
GRANT USAGE ON SCHEMA private TO authenticated, service_role;

CREATE OR REPLACE FUNCTION private.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users AS au
    WHERE au.user_id = (SELECT auth.uid())
      AND au.is_active = true
  );
$$;

REVOKE ALL ON FUNCTION private.is_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION private.is_admin() FROM anon;
GRANT EXECUTE ON FUNCTION private.is_admin() TO authenticated, service_role;

REVOKE ALL ON FUNCTION private.set_updated_at() FROM PUBLIC;
REVOKE ALL ON FUNCTION private.set_updated_at() FROM anon;
GRANT EXECUTE ON FUNCTION private.set_updated_at() TO authenticated, service_role;

-- Explicit least-privilege table grants for Supabase Data API roles
-- Revoke default privileges first so `anon` holds ONLY `SELECT` on content tables
-- (and RLS further restricts which rows each role can access or mutate).
REVOKE ALL ON
  public.profiles,
  public.portfolio_settings,
  public.social_links,
  public.career_interests,
  public.projects,
  public.project_technologies,
  public.skill_categories,
  public.skills,
  public.education,
  public.certifications,
  public.activities
FROM PUBLIC, anon, authenticated;

GRANT SELECT ON
  public.profiles,
  public.portfolio_settings,
  public.social_links,
  public.career_interests,
  public.projects,
  public.project_technologies,
  public.skill_categories,
  public.skills,
  public.education,
  public.certifications,
  public.activities
TO anon, authenticated;

GRANT INSERT, UPDATE, DELETE ON
  public.profiles,
  public.portfolio_settings,
  public.social_links,
  public.career_interests,
  public.projects,
  public.project_technologies,
  public.skill_categories,
  public.skills,
  public.education,
  public.certifications,
  public.activities
TO authenticated;

-- Admin self-verification lookup only (no client-side writes to admin_users)
REVOKE ALL ON public.admin_users FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.admin_users TO authenticated;

-- Private inbox: zero privileges for `anon`; admin-only via RLS for `authenticated`
REVOKE ALL ON public.contact_messages FROM PUBLIC, anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.contact_messages TO authenticated;

-- =============================================================================
-- Enable RLS on all 13 public tables
-- =============================================================================
ALTER TABLE public.admin_users          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_settings   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.social_links         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.career_interests     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_technologies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_categories     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.certifications       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activities           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages     ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- 1. admin_users (No circular call to private.is_admin())
-- =============================================================================
DROP POLICY IF EXISTS "admin_users_select_own" ON public.admin_users;
CREATE POLICY "admin_users_select_own"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (user_id = (SELECT auth.uid()));

-- =============================================================================
-- 2. profiles
-- =============================================================================
DROP POLICY IF EXISTS "profiles_anon_select" ON public.profiles;
CREATE POLICY "profiles_anon_select"
  ON public.profiles FOR SELECT TO anon
  USING (is_published = true);

DROP POLICY IF EXISTS "profiles_auth_select" ON public.profiles;
CREATE POLICY "profiles_auth_select"
  ON public.profiles FOR SELECT TO authenticated
  USING (is_published = true OR (SELECT private.is_admin()));

DROP POLICY IF EXISTS "profiles_admin_insert" ON public.profiles;
CREATE POLICY "profiles_admin_insert"
  ON public.profiles FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "profiles_admin_update" ON public.profiles;
CREATE POLICY "profiles_admin_update"
  ON public.profiles FOR UPDATE TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "profiles_admin_delete" ON public.profiles;
CREATE POLICY "profiles_admin_delete"
  ON public.profiles FOR DELETE TO authenticated
  USING ((SELECT private.is_admin()));

-- =============================================================================
-- 3. portfolio_settings
-- =============================================================================
DROP POLICY IF EXISTS "settings_anon_select" ON public.portfolio_settings;
CREATE POLICY "settings_anon_select"
  ON public.portfolio_settings FOR SELECT TO anon
  USING (is_public = true);

DROP POLICY IF EXISTS "settings_auth_select" ON public.portfolio_settings;
CREATE POLICY "settings_auth_select"
  ON public.portfolio_settings FOR SELECT TO authenticated
  USING (is_public = true OR (SELECT private.is_admin()));

DROP POLICY IF EXISTS "settings_admin_insert" ON public.portfolio_settings;
CREATE POLICY "settings_admin_insert"
  ON public.portfolio_settings FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "settings_admin_update" ON public.portfolio_settings;
CREATE POLICY "settings_admin_update"
  ON public.portfolio_settings FOR UPDATE TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "settings_admin_delete" ON public.portfolio_settings;
CREATE POLICY "settings_admin_delete"
  ON public.portfolio_settings FOR DELETE TO authenticated
  USING ((SELECT private.is_admin()));

-- =============================================================================
-- 4. social_links (Child of profiles: visible publicly only when parent profile is published)
-- =============================================================================
DROP POLICY IF EXISTS "social_links_anon_select" ON public.social_links;
CREATE POLICY "social_links_anon_select"
  ON public.social_links FOR SELECT TO anon
  USING (
    is_published = true
    AND EXISTS (
      SELECT 1
      FROM public.profiles AS p
      WHERE p.id = social_links.profile_id
        AND p.is_published = true
    )
  );

DROP POLICY IF EXISTS "social_links_auth_select" ON public.social_links;
CREATE POLICY "social_links_auth_select"
  ON public.social_links FOR SELECT TO authenticated
  USING (
    (
      is_published = true
      AND EXISTS (
        SELECT 1
        FROM public.profiles AS p
        WHERE p.id = social_links.profile_id
          AND p.is_published = true
      )
    )
    OR (SELECT private.is_admin())
  );

DROP POLICY IF EXISTS "social_links_admin_insert" ON public.social_links;
CREATE POLICY "social_links_admin_insert"
  ON public.social_links FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "social_links_admin_update" ON public.social_links;
CREATE POLICY "social_links_admin_update"
  ON public.social_links FOR UPDATE TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "social_links_admin_delete" ON public.social_links;
CREATE POLICY "social_links_admin_delete"
  ON public.social_links FOR DELETE TO authenticated
  USING ((SELECT private.is_admin()));

-- =============================================================================
-- 5. career_interests
-- =============================================================================
DROP POLICY IF EXISTS "career_interests_anon_select" ON public.career_interests;
CREATE POLICY "career_interests_anon_select"
  ON public.career_interests FOR SELECT TO anon
  USING (is_published = true);

DROP POLICY IF EXISTS "career_interests_auth_select" ON public.career_interests;
CREATE POLICY "career_interests_auth_select"
  ON public.career_interests FOR SELECT TO authenticated
  USING (is_published = true OR (SELECT private.is_admin()));

DROP POLICY IF EXISTS "career_interests_admin_insert" ON public.career_interests;
CREATE POLICY "career_interests_admin_insert"
  ON public.career_interests FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "career_interests_admin_update" ON public.career_interests;
CREATE POLICY "career_interests_admin_update"
  ON public.career_interests FOR UPDATE TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "career_interests_admin_delete" ON public.career_interests;
CREATE POLICY "career_interests_admin_delete"
  ON public.career_interests FOR DELETE TO authenticated
  USING ((SELECT private.is_admin()));

-- =============================================================================
-- 6. projects
-- =============================================================================
DROP POLICY IF EXISTS "projects_anon_select" ON public.projects;
CREATE POLICY "projects_anon_select"
  ON public.projects FOR SELECT TO anon
  USING (is_published = true);

DROP POLICY IF EXISTS "projects_auth_select" ON public.projects;
CREATE POLICY "projects_auth_select"
  ON public.projects FOR SELECT TO authenticated
  USING (is_published = true OR (SELECT private.is_admin()));

DROP POLICY IF EXISTS "projects_admin_insert" ON public.projects;
CREATE POLICY "projects_admin_insert"
  ON public.projects FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "projects_admin_update" ON public.projects;
CREATE POLICY "projects_admin_update"
  ON public.projects FOR UPDATE TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "projects_admin_delete" ON public.projects;
CREATE POLICY "projects_admin_delete"
  ON public.projects FOR DELETE TO authenticated
  USING ((SELECT private.is_admin()));

-- =============================================================================
-- 7. project_technologies (Visible publicly only when parent project is published)
-- =============================================================================
DROP POLICY IF EXISTS "project_tech_anon_select" ON public.project_technologies;
CREATE POLICY "project_tech_anon_select"
  ON public.project_technologies FOR SELECT TO anon
  USING (
    EXISTS (
      SELECT 1
      FROM public.projects AS p
      WHERE p.id = project_technologies.project_id
        AND p.is_published = true
    )
  );

DROP POLICY IF EXISTS "project_tech_auth_select" ON public.project_technologies;
CREATE POLICY "project_tech_auth_select"
  ON public.project_technologies FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.projects AS p
      WHERE p.id = project_technologies.project_id
        AND p.is_published = true
    )
    OR (SELECT private.is_admin())
  );

DROP POLICY IF EXISTS "project_tech_admin_insert" ON public.project_technologies;
CREATE POLICY "project_tech_admin_insert"
  ON public.project_technologies FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "project_tech_admin_update" ON public.project_technologies;
CREATE POLICY "project_tech_admin_update"
  ON public.project_technologies FOR UPDATE TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "project_tech_admin_delete" ON public.project_technologies;
CREATE POLICY "project_tech_admin_delete"
  ON public.project_technologies FOR DELETE TO authenticated
  USING ((SELECT private.is_admin()));

-- =============================================================================
-- 8. skill_categories
-- =============================================================================
DROP POLICY IF EXISTS "skill_categories_anon_select" ON public.skill_categories;
CREATE POLICY "skill_categories_anon_select"
  ON public.skill_categories FOR SELECT TO anon
  USING (is_published = true);

DROP POLICY IF EXISTS "skill_categories_auth_select" ON public.skill_categories;
CREATE POLICY "skill_categories_auth_select"
  ON public.skill_categories FOR SELECT TO authenticated
  USING (is_published = true OR (SELECT private.is_admin()));

DROP POLICY IF EXISTS "skill_categories_admin_insert" ON public.skill_categories;
CREATE POLICY "skill_categories_admin_insert"
  ON public.skill_categories FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "skill_categories_admin_update" ON public.skill_categories;
CREATE POLICY "skill_categories_admin_update"
  ON public.skill_categories FOR UPDATE TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "skill_categories_admin_delete" ON public.skill_categories;
CREATE POLICY "skill_categories_admin_delete"
  ON public.skill_categories FOR DELETE TO authenticated
  USING ((SELECT private.is_admin()));

-- =============================================================================
-- 9. skills (Visible publicly only when both skill & category are published)
-- =============================================================================
DROP POLICY IF EXISTS "skills_anon_select" ON public.skills;
CREATE POLICY "skills_anon_select"
  ON public.skills FOR SELECT TO anon
  USING (
    is_published = true
    AND EXISTS (
      SELECT 1
      FROM public.skill_categories AS c
      WHERE c.id = skills.category_id
        AND c.is_published = true
    )
  );

DROP POLICY IF EXISTS "skills_auth_select" ON public.skills;
CREATE POLICY "skills_auth_select"
  ON public.skills FOR SELECT TO authenticated
  USING (
    (
      is_published = true
      AND EXISTS (
        SELECT 1
        FROM public.skill_categories AS c
        WHERE c.id = skills.category_id
          AND c.is_published = true
      )
    )
    OR (SELECT private.is_admin())
  );

DROP POLICY IF EXISTS "skills_admin_insert" ON public.skills;
CREATE POLICY "skills_admin_insert"
  ON public.skills FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "skills_admin_update" ON public.skills;
CREATE POLICY "skills_admin_update"
  ON public.skills FOR UPDATE TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "skills_admin_delete" ON public.skills;
CREATE POLICY "skills_admin_delete"
  ON public.skills FOR DELETE TO authenticated
  USING ((SELECT private.is_admin()));

-- =============================================================================
-- 10. education
-- =============================================================================
DROP POLICY IF EXISTS "education_anon_select" ON public.education;
CREATE POLICY "education_anon_select"
  ON public.education FOR SELECT TO anon
  USING (is_published = true);

DROP POLICY IF EXISTS "education_auth_select" ON public.education;
CREATE POLICY "education_auth_select"
  ON public.education FOR SELECT TO authenticated
  USING (is_published = true OR (SELECT private.is_admin()));

DROP POLICY IF EXISTS "education_admin_insert" ON public.education;
CREATE POLICY "education_admin_insert"
  ON public.education FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "education_admin_update" ON public.education;
CREATE POLICY "education_admin_update"
  ON public.education FOR UPDATE TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "education_admin_delete" ON public.education;
CREATE POLICY "education_admin_delete"
  ON public.education FOR DELETE TO authenticated
  USING ((SELECT private.is_admin()));

-- =============================================================================
-- 11. certifications
-- =============================================================================
DROP POLICY IF EXISTS "certifications_anon_select" ON public.certifications;
CREATE POLICY "certifications_anon_select"
  ON public.certifications FOR SELECT TO anon
  USING (is_published = true);

DROP POLICY IF EXISTS "certifications_auth_select" ON public.certifications;
CREATE POLICY "certifications_auth_select"
  ON public.certifications FOR SELECT TO authenticated
  USING (is_published = true OR (SELECT private.is_admin()));

DROP POLICY IF EXISTS "certifications_admin_insert" ON public.certifications;
CREATE POLICY "certifications_admin_insert"
  ON public.certifications FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "certifications_admin_update" ON public.certifications;
CREATE POLICY "certifications_admin_update"
  ON public.certifications FOR UPDATE TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "certifications_admin_delete" ON public.certifications;
CREATE POLICY "certifications_admin_delete"
  ON public.certifications FOR DELETE TO authenticated
  USING ((SELECT private.is_admin()));

-- =============================================================================
-- 12. activities
-- =============================================================================
DROP POLICY IF EXISTS "activities_anon_select" ON public.activities;
CREATE POLICY "activities_anon_select"
  ON public.activities FOR SELECT TO anon
  USING (is_published = true);

DROP POLICY IF EXISTS "activities_auth_select" ON public.activities;
CREATE POLICY "activities_auth_select"
  ON public.activities FOR SELECT TO authenticated
  USING (is_published = true OR (SELECT private.is_admin()));

DROP POLICY IF EXISTS "activities_admin_insert" ON public.activities;
CREATE POLICY "activities_admin_insert"
  ON public.activities FOR INSERT TO authenticated
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "activities_admin_update" ON public.activities;
CREATE POLICY "activities_admin_update"
  ON public.activities FOR UPDATE TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "activities_admin_delete" ON public.activities;
CREATE POLICY "activities_admin_delete"
  ON public.activities FOR DELETE TO authenticated
  USING ((SELECT private.is_admin()));

-- =============================================================================
-- 13. contact_messages (Completely inaccessible to public & non-admin users)
-- Note: Public submissions will be inserted exclusively via the server-side
-- `submit-contact` Edge Function using `service_role` in a later phase.
-- =============================================================================
DROP POLICY IF EXISTS "contact_messages_admin_select" ON public.contact_messages;
CREATE POLICY "contact_messages_admin_select"
  ON public.contact_messages FOR SELECT TO authenticated
  USING ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "contact_messages_admin_update" ON public.contact_messages;
CREATE POLICY "contact_messages_admin_update"
  ON public.contact_messages FOR UPDATE TO authenticated
  USING ((SELECT private.is_admin()))
  WITH CHECK ((SELECT private.is_admin()));

DROP POLICY IF EXISTS "contact_messages_admin_delete" ON public.contact_messages;
CREATE POLICY "contact_messages_admin_delete"
  ON public.contact_messages FOR DELETE TO authenticated
  USING ((SELECT private.is_admin()));
