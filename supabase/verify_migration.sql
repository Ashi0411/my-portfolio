-- =============================================================================
-- Read-Only Migration, Data Integrity & Security Verification Queries
-- Project: ashi.dev (Savishka Ashinshana Personal Portfolio)
--
-- Properties:
--   - 100% READ-ONLY (SELECT / WITH queries only; never mutates database state).
--   - Safe to run immediately after seeding AND after ongoing Admin Dashboard use:
--     distinguishes canonical seeded records from legitimate admin-added records.
--   - Detects missing tables, disabled RLS, unusable FK indexes, privilege/policy
--     drift on `admin_users` and `contact_messages`, and broad `storage.objects`
--     policies affecting `portfolio-media` or `portfolio-cv` regardless of name.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Seeded Baseline vs. Additional Legitimate Records Summary
--    Verifies all canonical seeded records from `src/data/portfolio.js` exist
--    by unique slug/key while allowing additional Admin Dashboard records
--    without causing false verification failures.
--    Expected: every table has `missing_seeded_count = 0` and `seeded_baseline_ok = true`.
-- -----------------------------------------------------------------------------
WITH expected_seeded(table_name, record_key) AS (
  VALUES
    -- profiles (1)
    ('profiles', 'primary'),
    -- portfolio_settings (2)
    ('portfolio_settings', 'hero_ctas'),
    ('portfolio_settings', 'cert_platforms'),
    -- social_links (3)
    ('social_links', 'github'),
    ('social_links', 'linkedin'),
    ('social_links', 'email'),
    -- career_interests (7)
    ('career_interests', 'devops-engineer'),
    ('career_interests', 'full-stack-developer'),
    ('career_interests', 'qa-engineer'),
    ('career_interests', 'cybersecurity-engineer'),
    ('career_interests', 'uiux-designer'),
    ('career_interests', 'ai-ml-engineer'),
    ('career_interests', 'cloud-infra-engineer'),
    -- projects (7)
    ('projects', 'zerotrust-platform'),
    ('projects', 'personal-finance-tracker'),
    ('projects', 'studymate'),
    ('projects', 'ai-recruitment-platform'),
    ('projects', 'smartnest'),
    ('projects', 'fixit-springboot'),
    ('projects', 'shakya-platform'),
    -- project_technologies (18: project_slug::name)
    ('project_technologies', 'zerotrust-platform::Zero Trust'),
    ('project_technologies', 'zerotrust-platform::Security'),
    ('project_technologies', 'zerotrust-platform::Git'),
    ('project_technologies', 'personal-finance-tracker::Flutter'),
    ('project_technologies', 'personal-finance-tracker::Dart'),
    ('project_technologies', 'personal-finance-tracker::Provider'),
    ('project_technologies', 'studymate::TypeScript'),
    ('project_technologies', 'studymate::React Native'),
    ('project_technologies', 'studymate::Supabase'),
    ('project_technologies', 'ai-recruitment-platform::ASP.NET Core'),
    ('project_technologies', 'ai-recruitment-platform::Angular'),
    ('project_technologies', 'ai-recruitment-platform::MySQL'),
    ('project_technologies', 'smartnest::Flutter'),
    ('project_technologies', 'smartnest::Firebase'),
    ('project_technologies', 'smartnest::Gemini AI'),
    ('project_technologies', 'fixit-springboot::Java'),
    ('project_technologies', 'fixit-springboot::Spring Boot'),
    ('project_technologies', 'fixit-springboot::JavaScript'),
    -- skill_categories (6)
    ('skill_categories', 'languages'),
    ('skill_categories', 'frontend'),
    ('skill_categories', 'backend-db'),
    ('skill_categories', 'cybersecurity'),
    ('skill_categories', 'devops-cloud'),
    ('skill_categories', 'ai-ui-tools'),
    -- skills (38: category_slug::name)
    ('skills', 'languages::JavaScript'),
    ('skills', 'languages::TypeScript'),
    ('skills', 'languages::Dart'),
    ('skills', 'languages::Java'),
    ('skills', 'languages::Python'),
    ('skills', 'languages::C#'),
    ('skills', 'languages::C++'),
    ('skills', 'languages::PHP'),
    ('skills', 'frontend::React'),
    ('skills', 'frontend::Angular'),
    ('skills', 'frontend::Flutter'),
    ('skills', 'frontend::React Native'),
    ('skills', 'frontend::Tailwind CSS'),
    ('skills', 'frontend::Vite'),
    ('skills', 'frontend::HTML & CSS'),
    ('skills', 'backend-db::Spring Boot'),
    ('skills', 'backend-db::ASP.NET Core'),
    ('skills', 'backend-db::Flask'),
    ('skills', 'backend-db::REST APIs'),
    ('skills', 'backend-db::MySQL'),
    ('skills', 'backend-db::Firestore'),
    ('skills', 'backend-db::Firebase'),
    ('skills', 'backend-db::Supabase'),
    ('skills', 'cybersecurity::Zero Trust Concepts'),
    ('skills', 'cybersecurity::Auth & RBAC'),
    ('skills', 'cybersecurity::JWT Security'),
    ('skills', 'cybersecurity::Data Isolation'),
    ('skills', 'devops-cloud::Docker'),
    ('skills', 'devops-cloud::Kubernetes'),
    ('skills', 'devops-cloud::GitHub Actions'),
    ('skills', 'devops-cloud::CI/CD'),
    ('skills', 'devops-cloud::Render'),
    ('skills', 'ai-ui-tools::Gemini API'),
    ('skills', 'ai-ui-tools::Wireframing'),
    ('skills', 'ai-ui-tools::Responsive UI'),
    ('skills', 'ai-ui-tools::Accessibility'),
    ('skills', 'ai-ui-tools::Git & GitHub'),
    ('skills', 'ai-ui-tools::Postman'),
    -- education (2)
    ('education', 'nsbm'),
    ('education', 'ims'),
    -- certifications (6)
    ('certifications', 'ml-algorithms'),
    ('certifications', 'artificial-intelligence'),
    ('certifications', 'python-uom'),
    ('certifications', 'data-viz-python'),
    ('certifications', 'web-design'),
    ('certifications', 'project-management'),
    -- activities (2)
    ('activities', 'naia-nsbm'),
    ('activities', 'nsbm-ieee')
),
actual_records(table_name, record_key) AS (
  SELECT 'profiles', slug FROM public.profiles
  UNION ALL SELECT 'portfolio_settings', setting_key FROM public.portfolio_settings
  UNION ALL SELECT 'social_links', slug FROM public.social_links
  UNION ALL SELECT 'career_interests', slug FROM public.career_interests
  UNION ALL SELECT 'projects', slug FROM public.projects
  UNION ALL SELECT 'project_technologies', p.slug || '::' || pt.name
    FROM public.project_technologies AS pt
    JOIN public.projects AS p ON p.id = pt.project_id
  UNION ALL SELECT 'skill_categories', slug FROM public.skill_categories
  UNION ALL SELECT 'skills', c.slug || '::' || s.name
    FROM public.skills AS s
    JOIN public.skill_categories AS c ON c.id = s.category_id
  UNION ALL SELECT 'education', slug FROM public.education
  UNION ALL SELECT 'certifications', slug FROM public.certifications
  UNION ALL SELECT 'activities', slug FROM public.activities
),
expected_counts AS (
  SELECT table_name, count(*) AS expected_seeded_count
  FROM expected_seeded
  GROUP BY table_name
),
present_seeded_counts AS (
  SELECT e.table_name, count(a.record_key) AS present_seeded_count
  FROM expected_seeded AS e
  LEFT JOIN actual_records AS a
    ON a.table_name = e.table_name
   AND a.record_key = e.record_key
  GROUP BY e.table_name
),
total_counts AS (
  SELECT table_name, count(*) AS total_row_count
  FROM actual_records
  GROUP BY table_name
)
SELECT
  e.table_name,
  e.expected_seeded_count,
  COALESCE(p.present_seeded_count, 0) AS present_seeded_count,
  (e.expected_seeded_count - COALESCE(p.present_seeded_count, 0)) AS missing_seeded_count,
  GREATEST(COALESCE(t.total_row_count, 0) - COALESCE(p.present_seeded_count, 0), 0) AS additional_records_count,
  COALESCE(t.total_row_count, 0) AS total_row_count,
  (COALESCE(p.present_seeded_count, 0) = e.expected_seeded_count) AS seeded_baseline_ok,
  CASE
    WHEN COALESCE(p.present_seeded_count, 0) < e.expected_seeded_count
      THEN 'FAIL: missing canonical seeded records'
    WHEN COALESCE(t.total_row_count, 0) > e.expected_seeded_count
      THEN 'OK: seeded baseline intact + additional admin records present'
    ELSE 'OK: exact seeded baseline'
  END AS verification_status
FROM expected_counts AS e
LEFT JOIN present_seeded_counts AS p ON p.table_name = e.table_name
LEFT JOIN total_counts AS t ON t.table_name = e.table_name
ORDER BY e.table_name;

-- -----------------------------------------------------------------------------
-- 2a. Missing Canonical Seeded Records Detail (by unique slug / composite key)
--     Expected: 0 rows (every canonical record from `seed.sql` is present).
-- -----------------------------------------------------------------------------
WITH expected_seeded(table_name, record_key) AS (
  VALUES
    ('profiles', 'primary'),
    ('portfolio_settings', 'hero_ctas'),
    ('portfolio_settings', 'cert_platforms'),
    ('social_links', 'github'),
    ('social_links', 'linkedin'),
    ('social_links', 'email'),
    ('career_interests', 'devops-engineer'),
    ('career_interests', 'full-stack-developer'),
    ('career_interests', 'qa-engineer'),
    ('career_interests', 'cybersecurity-engineer'),
    ('career_interests', 'uiux-designer'),
    ('career_interests', 'ai-ml-engineer'),
    ('career_interests', 'cloud-infra-engineer'),
    ('projects', 'zerotrust-platform'),
    ('projects', 'personal-finance-tracker'),
    ('projects', 'studymate'),
    ('projects', 'ai-recruitment-platform'),
    ('projects', 'smartnest'),
    ('projects', 'fixit-springboot'),
    ('projects', 'shakya-platform'),
    ('project_technologies', 'zerotrust-platform::Zero Trust'),
    ('project_technologies', 'zerotrust-platform::Security'),
    ('project_technologies', 'zerotrust-platform::Git'),
    ('project_technologies', 'personal-finance-tracker::Flutter'),
    ('project_technologies', 'personal-finance-tracker::Dart'),
    ('project_technologies', 'personal-finance-tracker::Provider'),
    ('project_technologies', 'studymate::TypeScript'),
    ('project_technologies', 'studymate::React Native'),
    ('project_technologies', 'studymate::Supabase'),
    ('project_technologies', 'ai-recruitment-platform::ASP.NET Core'),
    ('project_technologies', 'ai-recruitment-platform::Angular'),
    ('project_technologies', 'ai-recruitment-platform::MySQL'),
    ('project_technologies', 'smartnest::Flutter'),
    ('project_technologies', 'smartnest::Firebase'),
    ('project_technologies', 'smartnest::Gemini AI'),
    ('project_technologies', 'fixit-springboot::Java'),
    ('project_technologies', 'fixit-springboot::Spring Boot'),
    ('project_technologies', 'fixit-springboot::JavaScript'),
    ('skill_categories', 'languages'),
    ('skill_categories', 'frontend'),
    ('skill_categories', 'backend-db'),
    ('skill_categories', 'cybersecurity'),
    ('skill_categories', 'devops-cloud'),
    ('skill_categories', 'ai-ui-tools'),
    ('skills', 'languages::JavaScript'),
    ('skills', 'languages::TypeScript'),
    ('skills', 'languages::Dart'),
    ('skills', 'languages::Java'),
    ('skills', 'languages::Python'),
    ('skills', 'languages::C#'),
    ('skills', 'languages::C++'),
    ('skills', 'languages::PHP'),
    ('skills', 'frontend::React'),
    ('skills', 'frontend::Angular'),
    ('skills', 'frontend::Flutter'),
    ('skills', 'frontend::React Native'),
    ('skills', 'frontend::Tailwind CSS'),
    ('skills', 'frontend::Vite'),
    ('skills', 'frontend::HTML & CSS'),
    ('skills', 'backend-db::Spring Boot'),
    ('skills', 'backend-db::ASP.NET Core'),
    ('skills', 'backend-db::Flask'),
    ('skills', 'backend-db::REST APIs'),
    ('skills', 'backend-db::MySQL'),
    ('skills', 'backend-db::Firestore'),
    ('skills', 'backend-db::Firebase'),
    ('skills', 'backend-db::Supabase'),
    ('skills', 'cybersecurity::Zero Trust Concepts'),
    ('skills', 'cybersecurity::Auth & RBAC'),
    ('skills', 'cybersecurity::JWT Security'),
    ('skills', 'cybersecurity::Data Isolation'),
    ('skills', 'devops-cloud::Docker'),
    ('skills', 'devops-cloud::Kubernetes'),
    ('skills', 'devops-cloud::GitHub Actions'),
    ('skills', 'devops-cloud::CI/CD'),
    ('skills', 'devops-cloud::Render'),
    ('skills', 'ai-ui-tools::Gemini API'),
    ('skills', 'ai-ui-tools::Wireframing'),
    ('skills', 'ai-ui-tools::Responsive UI'),
    ('skills', 'ai-ui-tools::Accessibility'),
    ('skills', 'ai-ui-tools::Git & GitHub'),
    ('skills', 'ai-ui-tools::Postman'),
    ('education', 'nsbm'),
    ('education', 'ims'),
    ('certifications', 'ml-algorithms'),
    ('certifications', 'artificial-intelligence'),
    ('certifications', 'python-uom'),
    ('certifications', 'data-viz-python'),
    ('certifications', 'web-design'),
    ('certifications', 'project-management'),
    ('activities', 'naia-nsbm'),
    ('activities', 'nsbm-ieee')
),
actual_records(table_name, record_key) AS (
  SELECT 'profiles', slug FROM public.profiles
  UNION ALL SELECT 'portfolio_settings', setting_key FROM public.portfolio_settings
  UNION ALL SELECT 'social_links', slug FROM public.social_links
  UNION ALL SELECT 'career_interests', slug FROM public.career_interests
  UNION ALL SELECT 'projects', slug FROM public.projects
  UNION ALL SELECT 'project_technologies', p.slug || '::' || pt.name
    FROM public.project_technologies AS pt
    JOIN public.projects AS p ON p.id = pt.project_id
  UNION ALL SELECT 'skill_categories', slug FROM public.skill_categories
  UNION ALL SELECT 'skills', c.slug || '::' || s.name
    FROM public.skills AS s
    JOIN public.skill_categories AS c ON c.id = s.category_id
  UNION ALL SELECT 'education', slug FROM public.education
  UNION ALL SELECT 'certifications', slug FROM public.certifications
  UNION ALL SELECT 'activities', slug FROM public.activities
)
SELECT e.table_name, e.record_key AS missing_seeded_key
FROM expected_seeded AS e
LEFT JOIN actual_records AS a
  ON a.table_name = e.table_name
 AND a.record_key = e.record_key
WHERE a.record_key IS NULL
ORDER BY e.table_name, e.record_key;

-- -----------------------------------------------------------------------------
-- 2b. Additional & Unexpected Records Audit (Review-Oriented)
--     Surfaces non-seeded records cleanly WITHOUT treating legitimate Admin
--     Dashboard additions as invalid:
--       - `WARNING`: unexpected extra singleton/config records (e.g. extra
--         `profiles` rows or unknown `portfolio_settings` keys) to verify.
--       - `INFO`: additional admin-managed portfolio content (expected once
--         new projects, skills, certifications, etc. are added via Admin UI).
--     Immediately after a fresh seed: expected 0 rows.
-- -----------------------------------------------------------------------------
WITH expected_seeded(table_name, record_key) AS (
  VALUES
    ('profiles', 'primary'),
    ('portfolio_settings', 'hero_ctas'),
    ('portfolio_settings', 'cert_platforms'),
    ('social_links', 'github'),
    ('social_links', 'linkedin'),
    ('social_links', 'email'),
    ('career_interests', 'devops-engineer'),
    ('career_interests', 'full-stack-developer'),
    ('career_interests', 'qa-engineer'),
    ('career_interests', 'cybersecurity-engineer'),
    ('career_interests', 'uiux-designer'),
    ('career_interests', 'ai-ml-engineer'),
    ('career_interests', 'cloud-infra-engineer'),
    ('projects', 'zerotrust-platform'),
    ('projects', 'personal-finance-tracker'),
    ('projects', 'studymate'),
    ('projects', 'ai-recruitment-platform'),
    ('projects', 'smartnest'),
    ('projects', 'fixit-springboot'),
    ('projects', 'shakya-platform'),
    ('project_technologies', 'zerotrust-platform::Zero Trust'),
    ('project_technologies', 'zerotrust-platform::Security'),
    ('project_technologies', 'zerotrust-platform::Git'),
    ('project_technologies', 'personal-finance-tracker::Flutter'),
    ('project_technologies', 'personal-finance-tracker::Dart'),
    ('project_technologies', 'personal-finance-tracker::Provider'),
    ('project_technologies', 'studymate::TypeScript'),
    ('project_technologies', 'studymate::React Native'),
    ('project_technologies', 'studymate::Supabase'),
    ('project_technologies', 'ai-recruitment-platform::ASP.NET Core'),
    ('project_technologies', 'ai-recruitment-platform::Angular'),
    ('project_technologies', 'ai-recruitment-platform::MySQL'),
    ('project_technologies', 'smartnest::Flutter'),
    ('project_technologies', 'smartnest::Firebase'),
    ('project_technologies', 'smartnest::Gemini AI'),
    ('project_technologies', 'fixit-springboot::Java'),
    ('project_technologies', 'fixit-springboot::Spring Boot'),
    ('project_technologies', 'fixit-springboot::JavaScript'),
    ('skill_categories', 'languages'),
    ('skill_categories', 'frontend'),
    ('skill_categories', 'backend-db'),
    ('skill_categories', 'cybersecurity'),
    ('skill_categories', 'devops-cloud'),
    ('skill_categories', 'ai-ui-tools'),
    ('skills', 'languages::JavaScript'),
    ('skills', 'languages::TypeScript'),
    ('skills', 'languages::Dart'),
    ('skills', 'languages::Java'),
    ('skills', 'languages::Python'),
    ('skills', 'languages::C#'),
    ('skills', 'languages::C++'),
    ('skills', 'languages::PHP'),
    ('skills', 'frontend::React'),
    ('skills', 'frontend::Angular'),
    ('skills', 'frontend::Flutter'),
    ('skills', 'frontend::React Native'),
    ('skills', 'frontend::Tailwind CSS'),
    ('skills', 'frontend::Vite'),
    ('skills', 'frontend::HTML & CSS'),
    ('skills', 'backend-db::Spring Boot'),
    ('skills', 'backend-db::ASP.NET Core'),
    ('skills', 'backend-db::Flask'),
    ('skills', 'backend-db::REST APIs'),
    ('skills', 'backend-db::MySQL'),
    ('skills', 'backend-db::Firestore'),
    ('skills', 'backend-db::Firebase'),
    ('skills', 'backend-db::Supabase'),
    ('skills', 'cybersecurity::Zero Trust Concepts'),
    ('skills', 'cybersecurity::Auth & RBAC'),
    ('skills', 'cybersecurity::JWT Security'),
    ('skills', 'cybersecurity::Data Isolation'),
    ('skills', 'devops-cloud::Docker'),
    ('skills', 'devops-cloud::Kubernetes'),
    ('skills', 'devops-cloud::GitHub Actions'),
    ('skills', 'devops-cloud::CI/CD'),
    ('skills', 'devops-cloud::Render'),
    ('skills', 'ai-ui-tools::Gemini API'),
    ('skills', 'ai-ui-tools::Wireframing'),
    ('skills', 'ai-ui-tools::Responsive UI'),
    ('skills', 'ai-ui-tools::Accessibility'),
    ('skills', 'ai-ui-tools::Git & GitHub'),
    ('skills', 'ai-ui-tools::Postman'),
    ('education', 'nsbm'),
    ('education', 'ims'),
    ('certifications', 'ml-algorithms'),
    ('certifications', 'artificial-intelligence'),
    ('certifications', 'python-uom'),
    ('certifications', 'data-viz-python'),
    ('certifications', 'web-design'),
    ('certifications', 'project-management'),
    ('activities', 'naia-nsbm'),
    ('activities', 'nsbm-ieee')
),
actual_records(table_name, record_key, is_public_or_published) AS (
  SELECT 'profiles', slug, is_published FROM public.profiles
  UNION ALL SELECT 'portfolio_settings', setting_key, is_public FROM public.portfolio_settings
  UNION ALL SELECT 'social_links', slug, is_published FROM public.social_links
  UNION ALL SELECT 'career_interests', slug, is_published FROM public.career_interests
  UNION ALL SELECT 'projects', slug, is_published FROM public.projects
  UNION ALL SELECT 'project_technologies', p.slug || '::' || pt.name, p.is_published
    FROM public.project_technologies AS pt
    JOIN public.projects AS p ON p.id = pt.project_id
  UNION ALL SELECT 'skill_categories', slug, is_published FROM public.skill_categories
  UNION ALL SELECT 'skills', c.slug || '::' || s.name, (s.is_published AND c.is_published)
    FROM public.skills AS s
    JOIN public.skill_categories AS c ON c.id = s.category_id
  UNION ALL SELECT 'education', slug, is_published FROM public.education
  UNION ALL SELECT 'certifications', slug, is_published FROM public.certifications
  UNION ALL SELECT 'activities', slug, is_published FROM public.activities
)
SELECT
  a.table_name,
  a.record_key AS non_seeded_record_key,
  a.is_public_or_published,
  CASE
    WHEN a.table_name IN ('profiles', 'portfolio_settings')
      THEN 'WARNING: unexpected extra singleton/config record — verify intentional'
    ELSE 'INFO: additional admin-managed record (legitimate if added via Admin Dashboard)'
  END AS audit_classification
FROM actual_records AS a
LEFT JOIN expected_seeded AS e
  ON e.table_name = a.table_name
 AND e.record_key = a.record_key
WHERE e.record_key IS NULL
ORDER BY
  CASE WHEN a.table_name IN ('profiles', 'portfolio_settings') THEN 0 ELSE 1 END,
  a.table_name,
  a.record_key;

-- -----------------------------------------------------------------------------
-- 2c. Structural Integrity Anomalies (Expected: 0 rows)
--     Detects unexpected structural states without penalizing normal content growth:
--       - More than 1 published profile row (portfolio expects a single active profile)
--       - Any project flagged `show_in_hero = true` while `is_published = false`
--       - Any profile row still storing a public `cv_url` after migration 004
-- -----------------------------------------------------------------------------
SELECT
  'multiple_published_profiles' AS anomaly_type,
  slug AS target_key,
  'More than one published profile exists; public portfolio expects primary only' AS detail
FROM public.profiles
WHERE is_published = true
  AND (SELECT count(*) FROM public.profiles WHERE is_published = true) > 1
UNION ALL
SELECT
  'unpublished_hero_project' AS anomaly_type,
  slug AS target_key,
  'Project has show_in_hero = true while is_published = false' AS detail
FROM public.projects
WHERE show_in_hero = true
  AND is_published = false
UNION ALL
SELECT
  'profile_cv_url_populated' AS anomaly_type,
  slug AS target_key,
  'Profile still has a non-NULL cv_url after public CV removal' AS detail
FROM public.profiles
WHERE cv_url IS NOT NULL
ORDER BY anomaly_type, target_key;

-- -----------------------------------------------------------------------------
-- 3a. Expected Tables Existence & Row Level Security (RLS) Audit
--     Explicitly checks all 13 expected `public` tables via LEFT JOIN so
--     missing tables are caught alongside tables with RLS disabled.
--     Expected: 13 rows, all with `table_exists = true`, `rls_enabled = true`, `rls_ok = true`.
-- -----------------------------------------------------------------------------
WITH expected_tables(table_name) AS (
  VALUES
    ('admin_users'),
    ('profiles'),
    ('portfolio_settings'),
    ('social_links'),
    ('career_interests'),
    ('projects'),
    ('project_technologies'),
    ('skill_categories'),
    ('skills'),
    ('education'),
    ('certifications'),
    ('activities'),
    ('contact_messages')
)
SELECT
  e.table_name,
  (t.tablename IS NOT NULL) AS table_exists,
  COALESCE(t.rowsecurity, false) AS rls_enabled,
  (t.tablename IS NOT NULL AND t.rowsecurity IS TRUE) AS rls_ok,
  CASE
    WHEN t.tablename IS NULL THEN 'FAIL: expected table is missing'
    WHEN t.rowsecurity IS NOT TRUE THEN 'FAIL: RLS is disabled'
    ELSE 'OK'
  END AS audit_status
FROM expected_tables AS e
LEFT JOIN pg_tables AS t
  ON t.schemaname = 'public'
 AND t.tablename = e.table_name
ORDER BY e.table_name;

-- -----------------------------------------------------------------------------
-- 3b. Missing Expected Tables OR Any `public` Table With RLS Disabled
--     Also catches unexpected extra `public` tables created without RLS.
--     Expected: 0 rows.
-- -----------------------------------------------------------------------------
WITH expected_tables(table_name) AS (
  VALUES
    ('admin_users'),
    ('profiles'),
    ('portfolio_settings'),
    ('social_links'),
    ('career_interests'),
    ('projects'),
    ('project_technologies'),
    ('skill_categories'),
    ('skills'),
    ('education'),
    ('certifications'),
    ('activities'),
    ('contact_messages')
)
SELECT e.table_name, 'FAIL: expected table missing' AS violation
FROM expected_tables AS e
LEFT JOIN pg_tables AS t
  ON t.schemaname = 'public'
 AND t.tablename = e.table_name
WHERE t.tablename IS NULL
UNION ALL
SELECT t.tablename AS table_name, 'FAIL: public table has RLS disabled' AS violation
FROM pg_tables AS t
WHERE t.schemaname = 'public'
  AND t.rowsecurity IS NOT TRUE
ORDER BY table_name;

-- -----------------------------------------------------------------------------
-- 4. Verify Every Foreign Key in `public` Has a USABLE LEADING-COLUMN Index
--    Checks: index is valid, ready, non-partial (`indpred IS NULL`), and its
--    leading `N` key columns cover all `N` foreign-key columns (immune to
--    int2vector 0-based indexing via `unnest(...) WITH ORDINALITY`).
--    Expected: 0 rows.
-- -----------------------------------------------------------------------------
SELECT
  c.conrelid::regclass AS table_name,
  c.conname            AS fk_constraint_name,
  (
    SELECT array_agg(a.attname ORDER BY u.ord)
    FROM unnest(c.conkey) WITH ORDINALITY AS u(attnum, ord)
    JOIN pg_attribute AS a
      ON a.attrelid = c.conrelid
     AND a.attnum = u.attnum
  ) AS fk_columns
FROM pg_constraint AS c
WHERE c.contype = 'f'
  AND c.connamespace = 'public'::regnamespace
  AND NOT EXISTS (
    SELECT 1
    FROM pg_index AS i
    WHERE i.indrelid = c.conrelid
      AND i.indisvalid = true
      AND i.indisready = true
      AND i.indpred IS NULL
      AND i.indnkeyatts >= array_length(c.conkey, 1)
      AND NOT EXISTS (
        SELECT 1
        FROM unnest(c.conkey) AS fk_att(attnum)
        WHERE fk_att.attnum NOT IN (
          SELECT idx_col.attnum
          FROM unnest(i.indkey) WITH ORDINALITY AS idx_col(attnum, ord)
          WHERE idx_col.ord <= array_length(c.conkey, 1)
        )
      )
  )
ORDER BY table_name, fk_constraint_name;

-- -----------------------------------------------------------------------------
-- 5a. `admin_users` Effective Privilege Violations
--     Verifies `anon` has ZERO privileges and `authenticated` has SELECT only
--     (no client-side INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER).
--     Expected: 0 rows.
-- -----------------------------------------------------------------------------
SELECT r.role_name, p.priv AS unauthorized_privilege
FROM (VALUES ('anon'), ('authenticated')) AS r(role_name)
CROSS JOIN (
  VALUES ('SELECT'), ('INSERT'), ('UPDATE'), ('DELETE'), ('TRUNCATE'), ('REFERENCES'), ('TRIGGER')
) AS p(priv)
WHERE has_table_privilege(r.role_name, 'public.admin_users', p.priv)
  AND NOT (r.role_name = 'authenticated' AND p.priv = 'SELECT')
ORDER BY r.role_name, p.priv;

-- -----------------------------------------------------------------------------
-- 5b. `admin_users` Policy Violation Detector
--     Detects:
--       - Missing expected `admin_users_select_own` policy
--       - Unexpected extra policies (any policy other than `admin_users_select_own`)
--       - Unauthorized operations (`INSERT`, `UPDATE`, `DELETE`, `ALL`)
--       - Anonymous/public role exposure (`anon` or `public`)
--       - Circular RLS references to `is_admin`
--       - Missing `auth.uid()` scoping in `qual`
--     Expected: 0 rows.
-- -----------------------------------------------------------------------------
SELECT 'admin_users_select_own' AS policyname, 'FAIL: expected policy is missing' AS violation
WHERE NOT EXISTS (
  SELECT 1
  FROM pg_policies
  WHERE schemaname = 'public'
    AND tablename = 'admin_users'
    AND policyname = 'admin_users_select_own'
)
UNION ALL
SELECT
  p.policyname,
  CASE
    WHEN p.cmd <> 'SELECT'
      THEN format('FAIL: unauthorized operation %s on admin_users', p.cmd)
    WHEN 'anon' = ANY(p.roles) OR 'public' = ANY(p.roles)
      THEN format('FAIL: unauthorized role exposure %s on admin_users', p.roles::text)
    WHEN p.policyname <> 'admin_users_select_own'
      THEN 'FAIL: unexpected extra policy on admin_users'
    WHEN coalesce(p.qual, '') ~* 'is_admin' OR coalesce(p.with_check, '') ~* 'is_admin'
      THEN 'FAIL: circular is_admin() reference on admin_users'
    WHEN coalesce(p.qual, '') !~* 'auth\.uid\s*\(\s*\)'
      THEN 'FAIL: admin_users SELECT policy missing auth.uid() self-check'
    WHEN p.roles <> ARRAY['authenticated']::name[]
      THEN format('FAIL: unexpected role list %s on admin_users_select_own', p.roles::text)
    ELSE 'FAIL: unexpected policy configuration on admin_users'
  END AS violation
FROM pg_policies AS p
WHERE p.schemaname = 'public'
  AND p.tablename = 'admin_users'
  AND (
    p.cmd <> 'SELECT'
    OR 'anon' = ANY(p.roles)
    OR 'public' = ANY(p.roles)
    OR p.policyname <> 'admin_users_select_own'
    OR coalesce(p.qual, '') ~* 'is_admin'
    OR coalesce(p.with_check, '') ~* 'is_admin'
    OR coalesce(p.qual, '') !~* 'auth\.uid\s*\(\s*\)'
    OR p.roles <> ARRAY['authenticated']::name[]
  )
ORDER BY policyname, violation;

-- 5c. `admin_users` Policy Inventory (for visual confirmation)
SELECT policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename = 'admin_users'
ORDER BY policyname;

-- -----------------------------------------------------------------------------
-- 6a. `contact_messages` Effective Privilege Violations
--     Verifies `anon` has ZERO privileges and `authenticated` has ONLY
--     SELECT, UPDATE, DELETE (never INSERT, TRUNCATE, REFERENCES, TRIGGER).
--     Expected: 0 rows.
-- -----------------------------------------------------------------------------
SELECT r.role_name, p.priv AS unauthorized_privilege
FROM (VALUES ('anon'), ('authenticated')) AS r(role_name)
CROSS JOIN (
  VALUES ('SELECT'), ('INSERT'), ('UPDATE'), ('DELETE'), ('TRUNCATE'), ('REFERENCES'), ('TRIGGER')
) AS p(priv)
WHERE has_table_privilege(r.role_name, 'public.contact_messages', p.priv)
  AND NOT (r.role_name = 'authenticated' AND p.priv IN ('SELECT', 'UPDATE', 'DELETE'))
ORDER BY r.role_name, p.priv;

-- -----------------------------------------------------------------------------
-- 6b. `contact_messages` Policy Violation Detector
--     Detects:
--       - Missing expected admin policies (`SELECT`, `UPDATE`, `DELETE`)
--       - ANY anonymous or `public` policy on `contact_messages`
--       - ANY `INSERT` or `ALL` policy (including for `authenticated`)
--       - Any unexpected extra policy
--       - Any policy failing to enforce `private.is_admin()`
--     Expected: 0 rows.
-- -----------------------------------------------------------------------------
WITH expected_cm_policies(policyname, expected_cmd) AS (
  VALUES
    ('contact_messages_admin_select', 'SELECT'),
    ('contact_messages_admin_update', 'UPDATE'),
    ('contact_messages_admin_delete', 'DELETE')
)
SELECT e.policyname, format('FAIL: expected %s policy is missing', e.expected_cmd) AS violation
FROM expected_cm_policies AS e
LEFT JOIN pg_policies AS p
  ON p.schemaname = 'public'
 AND p.tablename = 'contact_messages'
 AND p.policyname = e.policyname
WHERE p.policyname IS NULL
UNION ALL
SELECT
  p.policyname,
  CASE
    WHEN 'anon' = ANY(p.roles) OR 'public' = ANY(p.roles)
      THEN format('FAIL: anonymous/public policy (%s) on contact_messages', p.roles::text)
    WHEN p.cmd IN ('INSERT', 'ALL')
      THEN format('FAIL: unauthorized client-side %s policy on contact_messages', p.cmd)
    WHEN p.policyname NOT IN (
      'contact_messages_admin_select',
      'contact_messages_admin_update',
      'contact_messages_admin_delete'
    )
      THEN format('FAIL: unexpected policy on contact_messages (%s)', p.cmd)
    WHEN p.roles <> ARRAY['authenticated']::name[]
      THEN format('FAIL: unexpected role list %s on contact_messages', p.roles::text)
    WHEN coalesce(p.qual, '') !~* 'private\.is_admin\s*\(\s*\)'
      THEN 'FAIL: contact_messages policy missing private.is_admin() USING guard'
    WHEN p.cmd = 'UPDATE' AND coalesce(p.with_check, '') !~* 'private\.is_admin\s*\(\s*\)'
      THEN 'FAIL: contact_messages UPDATE policy missing private.is_admin() WITH CHECK guard'
    ELSE 'FAIL: unexpected contact_messages policy configuration'
  END AS violation
FROM pg_policies AS p
WHERE p.schemaname = 'public'
  AND p.tablename = 'contact_messages'
  AND (
    'anon' = ANY(p.roles)
    OR 'public' = ANY(p.roles)
    OR p.cmd IN ('INSERT', 'ALL')
    OR p.policyname NOT IN (
      'contact_messages_admin_select',
      'contact_messages_admin_update',
      'contact_messages_admin_delete'
    )
    OR p.roles <> ARRAY['authenticated']::name[]
    OR coalesce(p.qual, '') !~* 'private\.is_admin\s*\(\s*\)'
    OR (p.cmd = 'UPDATE' AND coalesce(p.with_check, '') !~* 'private\.is_admin\s*\(\s*\)')
  )
ORDER BY policyname, violation;

-- 6c. `contact_messages` Policy Inventory (for visual confirmation)
SELECT policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename = 'contact_messages'
ORDER BY cmd, policyname;

-- -----------------------------------------------------------------------------
-- 7. Verify `anon` Has Zero Write Privileges on Any `public` Table and Zero
--    Access to the `private` Schema / Helper Functions.
--    Expected: 0 rows.
-- -----------------------------------------------------------------------------
SELECT 'table_privilege' AS check_type, t.tablename AS target, p.priv AS violation
FROM pg_tables AS t
CROSS JOIN (
  VALUES ('INSERT'), ('UPDATE'), ('DELETE'), ('TRUNCATE'), ('REFERENCES'), ('TRIGGER')
) AS p(priv)
WHERE t.schemaname = 'public'
  AND has_table_privilege('anon', format('public.%I', t.tablename), p.priv)
UNION ALL
SELECT 'schema_privilege', 'private', 'USAGE'
WHERE has_schema_privilege('anon', 'private', 'USAGE')
UNION ALL
SELECT 'function_privilege', 'private.is_admin()', 'EXECUTE'
WHERE has_function_privilege('anon', 'private.is_admin()', 'EXECUTE')
UNION ALL
SELECT 'function_privilege', 'private.set_updated_at()', 'EXECUTE'
WHERE has_function_privilege('anon', 'private.set_updated_at()', 'EXECUTE');

-- -----------------------------------------------------------------------------
-- 8a. Policy Coverage Summary Across All `public` Tables
-- -----------------------------------------------------------------------------
SELECT tablename, count(*) AS policy_count
FROM pg_policies
WHERE schemaname = 'public'
GROUP BY tablename
ORDER BY tablename;

-- 8b. Flag Any `UPDATE` Policy Missing `USING` (`qual`) or `WITH CHECK` (`with_check`)
--     Expected: 0 rows.
SELECT schemaname, tablename, policyname
FROM pg_policies
WHERE schemaname IN ('public', 'storage')
  AND cmd = 'UPDATE'
  AND (qual IS NULL OR with_check IS NULL)
ORDER BY schemaname, tablename, policyname;

-- 8c. Child-Table Parent-Publication Enforcement Audit
--     Verifies `social_links`, `project_technologies`, and `skills` SELECT policies
--     reference their parent table's `is_published` guard.
--     Expected: 0 rows.
WITH child_checks(tablename, policyname, expected_parent) AS (
  VALUES
    ('social_links',         'social_links_anon_select',  'profiles'),
    ('social_links',         'social_links_auth_select',  'profiles'),
    ('project_technologies', 'project_tech_anon_select',  'projects'),
    ('project_technologies', 'project_tech_auth_select',  'projects'),
    ('skills',               'skills_anon_select',        'skill_categories'),
    ('skills',               'skills_auth_select',        'skill_categories')
)
SELECT
  c.tablename,
  c.policyname,
  CASE
    WHEN p.policyname IS NULL
      THEN 'FAIL: expected child SELECT policy missing'
    WHEN coalesce(p.qual, '') !~* c.expected_parent
      OR coalesce(p.qual, '') !~* 'is_published'
      THEN format('FAIL: child policy does not enforce parent %s.is_published', c.expected_parent)
    ELSE 'FAIL: unexpected child policy state'
  END AS violation
FROM child_checks AS c
LEFT JOIN pg_policies AS p
  ON p.schemaname = 'public'
 AND p.tablename = c.tablename
 AND p.policyname = c.policyname
WHERE p.policyname IS NULL
   OR coalesce(p.qual, '') !~* c.expected_parent
   OR coalesce(p.qual, '') !~* 'is_published'
ORDER BY c.tablename, c.policyname;

-- -----------------------------------------------------------------------------
-- 9. Storage Bucket Configuration Drift Audit
--    Detects missing buckets, wrong `public` flag, wrong `file_size_limit`,
--    or wrong/unrestricted `allowed_mime_types`.
--    Expected: 2 rows, both with `config_ok = true`.
-- -----------------------------------------------------------------------------
WITH expected_buckets(id, expected_public, expected_limit, expected_mimes) AS (
  VALUES
    (
      'portfolio-media',
      true,
      5242880::bigint,
      ARRAY['image/jpeg', 'image/png', 'image/svg+xml', 'image/webp']::text[]
    ),
    (
      'portfolio-cv',
      false,
      5242880::bigint,
      ARRAY['application/pdf']::text[]
    )
)
SELECT
  e.id,
  (b.id IS NOT NULL) AS bucket_exists,
  (b.public IS NOT DISTINCT FROM e.expected_public) AS public_matches,
  (b.file_size_limit IS NOT DISTINCT FROM e.expected_limit) AS size_limit_matches,
  (
    b.allowed_mime_types IS NOT NULL
    AND cardinality(b.allowed_mime_types) = cardinality(e.expected_mimes)
    AND b.allowed_mime_types @> e.expected_mimes
    AND b.allowed_mime_types <@ e.expected_mimes
  ) AS mime_types_match,
  (
    b.id IS NOT NULL
    AND b.public IS NOT DISTINCT FROM e.expected_public
    AND b.file_size_limit IS NOT DISTINCT FROM e.expected_limit
    AND b.allowed_mime_types IS NOT NULL
    AND cardinality(b.allowed_mime_types) = cardinality(e.expected_mimes)
    AND b.allowed_mime_types @> e.expected_mimes
    AND b.allowed_mime_types <@ e.expected_mimes
  ) AS config_ok,
  b.public AS actual_public,
  b.file_size_limit AS actual_size_limit,
  b.allowed_mime_types AS actual_mime_types
FROM expected_buckets AS e
LEFT JOIN storage.buckets AS b
  ON b.id = e.id
ORDER BY e.id;

-- -----------------------------------------------------------------------------
-- 9b. Informational: Private `portfolio-cv` Object Count
--     Reports how many objects currently reside in `storage.objects` for
--     `portfolio-cv`. Read-only & informational only (does not modify or
--     delete objects). If leftover test PDFs exist, remove them separately
--     via Supabase Studio Storage UI or the Storage API.
-- -----------------------------------------------------------------------------
SELECT
  'portfolio-cv' AS bucket_id,
  count(*)       AS object_count,
  CASE
    WHEN count(*) = 0
      THEN 'INFO: no objects stored in private portfolio-cv bucket'
    ELSE format(
      'INFO: %s object(s) stored in private portfolio-cv bucket — delete via Studio UI or Storage API if no longer needed',
      count(*)
    )
  END AS informational_note
FROM storage.objects
WHERE bucket_id = 'portfolio-cv';

-- -----------------------------------------------------------------------------
-- 10a. `storage.objects` Policy Violation & Broad-Policy Detector
--      Audits EVERY policy on `storage.objects` regardless of policy name.
--      Catches:
--        - Missing expected admin-only policies (`SELECT`, `INSERT`, `UPDATE`, `DELETE`)
--        - Policies explicitly referencing `portfolio-media` / `portfolio-cv` that
--          deviate from admin-only `private.is_admin()` rules or expose `anon`/`public`
--        - Broad/unscoped policies (e.g. `USING (true)`, missing `bucket_id` filter,
--          `bucket_id IS NOT NULL`, or negative `bucket_id <> ...` filters) that
--          implicitly affect `portfolio-media` and `portfolio-cv` regardless of name!
--      Expected: 0 rows.
-- -----------------------------------------------------------------------------
WITH expected_storage_policies(policyname, expected_cmd) AS (
  VALUES
    ('portfolio_storage_admin_select', 'SELECT'),
    ('portfolio_storage_admin_insert', 'INSERT'),
    ('portfolio_storage_admin_update', 'UPDATE'),
    ('portfolio_storage_admin_delete', 'DELETE')
),
classified_storage_policies AS (
  SELECT
    p.policyname,
    p.permissive,
    p.roles,
    p.cmd,
    p.qual,
    p.with_check,
    -- Explicitly references our buckets or naming prefix
    (
      p.policyname LIKE 'portfolio_storage_%'
      OR coalesce(p.qual, '') ~* 'portfolio-(media|cv)'
      OR coalesce(p.with_check, '') ~* 'portfolio-(media|cv)'
    ) AS targets_portfolio_explicitly,
    -- Broad/unscoped policy that could apply to portfolio-media / portfolio-cv regardless of name
    (
      (p.cmd IN ('SELECT', 'UPDATE', 'DELETE', 'ALL') AND (
        p.qual IS NULL
        OR btrim(p.qual) ~* '^\(?true\)?$'
        OR p.qual !~* '\ybucket_id\y'
        OR p.qual ~* '\ybucket_id\s+is\s+not\s+null\y'
        OR p.qual ~* '\ybucket_id\s*(<>|!=|\ynot\s+in\y)'
      ))
      OR
      (p.cmd IN ('INSERT', 'UPDATE', 'ALL') AND (
        p.with_check IS NULL
        OR btrim(p.with_check) ~* '^\(?true\)?$'
        OR p.with_check !~* '\ybucket_id\y'
        OR p.with_check ~* '\ybucket_id\s+is\s+not\s+null\y'
        OR p.with_check ~* '\ybucket_id\s*(<>|!=|\ynot\s+in\y)'
      ))
    ) AS is_broad_or_unscoped
  FROM pg_policies AS p
  WHERE p.schemaname = 'storage'
    AND p.tablename = 'objects'
)
SELECT e.policyname, format('FAIL: expected storage %s policy is missing', e.expected_cmd) AS violation
FROM expected_storage_policies AS e
LEFT JOIN classified_storage_policies AS c
  ON c.policyname = e.policyname
 AND c.cmd = e.expected_cmd
WHERE c.policyname IS NULL
UNION ALL
SELECT
  c.policyname,
  CASE
    WHEN c.is_broad_or_unscoped AND NOT c.targets_portfolio_explicitly
      THEN format('FAIL: broad/unscoped storage.objects policy (%s, roles=%s) implicitly affects portfolio buckets', c.cmd, c.roles::text)
    WHEN 'anon' = ANY(c.roles) OR 'public' = ANY(c.roles)
      THEN format('FAIL: anonymous/public storage.objects policy (%s, roles=%s) affects portfolio buckets', c.cmd, c.roles::text)
    WHEN c.policyname NOT IN (
      'portfolio_storage_admin_select',
      'portfolio_storage_admin_insert',
      'portfolio_storage_admin_update',
      'portfolio_storage_admin_delete'
    )
      THEN format('FAIL: unexpected storage.objects policy (%s) targeting portfolio buckets', c.cmd)
    WHEN c.roles <> ARRAY['authenticated']::name[]
      THEN format('FAIL: unexpected roles %s on %s', c.roles::text, c.policyname)
    WHEN c.cmd IN ('SELECT', 'UPDATE', 'DELETE', 'ALL')
         AND coalesce(c.qual, '') !~* 'private\.is_admin\s*\(\s*\)'
      THEN format('FAIL: %s missing private.is_admin() USING guard', c.policyname)
    WHEN c.cmd IN ('INSERT', 'UPDATE', 'ALL')
         AND coalesce(c.with_check, '') !~* 'private\.is_admin\s*\(\s*\)'
      THEN format('FAIL: %s missing private.is_admin() WITH CHECK guard', c.policyname)
    ELSE format('FAIL: unexpected storage policy state on %s', c.policyname)
  END AS violation
FROM classified_storage_policies AS c
WHERE (c.targets_portfolio_explicitly OR c.is_broad_or_unscoped)
  AND (
    c.is_broad_or_unscoped
    OR 'anon' = ANY(c.roles)
    OR 'public' = ANY(c.roles)
    OR c.policyname NOT IN (
      'portfolio_storage_admin_select',
      'portfolio_storage_admin_insert',
      'portfolio_storage_admin_update',
      'portfolio_storage_admin_delete'
    )
    OR c.roles <> ARRAY['authenticated']::name[]
    OR (c.cmd IN ('SELECT', 'UPDATE', 'DELETE', 'ALL') AND coalesce(c.qual, '') !~* 'private\.is_admin\s*\(\s*\)')
    OR (c.cmd IN ('INSERT', 'UPDATE', 'ALL') AND coalesce(c.with_check, '') !~* 'private\.is_admin\s*\(\s*\)')
  )
ORDER BY policyname, violation;

-- -----------------------------------------------------------------------------
-- 10b. Complete `storage.objects` Policy Inventory (all policies, regardless of name)
--      Shows every policy on `storage.objects` and how it relates to our buckets.
-- -----------------------------------------------------------------------------
SELECT
  p.policyname,
  p.permissive,
  p.roles,
  p.cmd,
  CASE
    WHEN p.policyname LIKE 'portfolio_storage_%'
      OR coalesce(p.qual, '') ~* 'portfolio-(media|cv)'
      OR coalesce(p.with_check, '') ~* 'portfolio-(media|cv)'
      THEN 'explicit_portfolio_bucket'
    WHEN (p.cmd IN ('SELECT', 'UPDATE', 'DELETE', 'ALL') AND (
            p.qual IS NULL OR p.qual !~* '\ybucket_id\y'
            OR p.qual ~* '\ybucket_id\s+is\s+not\s+null\y'
            OR p.qual ~* '\ybucket_id\s*(<>|!=|\ynot\s+in\y)'
          ))
      OR (p.cmd IN ('INSERT', 'UPDATE', 'ALL') AND (
            p.with_check IS NULL OR p.with_check !~* '\ybucket_id\y'
            OR p.with_check ~* '\ybucket_id\s+is\s+not\s+null\y'
            OR p.with_check ~* '\ybucket_id\s*(<>|!=|\ynot\s+in\y)'
          ))
      THEN 'WARNING_broad_or_unscoped_affects_all_buckets'
    ELSE 'scoped_to_other_bucket'
  END AS portfolio_bucket_scope,
  p.qual,
  p.with_check
FROM pg_policies AS p
WHERE p.schemaname = 'storage'
  AND p.tablename = 'objects'
ORDER BY portfolio_bucket_scope, p.cmd, p.policyname;
