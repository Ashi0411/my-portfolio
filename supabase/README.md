# Supabase Database Migrations & Security Guide

> **Status:** Prepared and security-reviewed in Phase 3. Do **not** apply until you review the SQL files and approve execution.

## 1. Execution Order (When Approved)

Run the files manually in this exact order via the **Supabase Dashboard → SQL Editor**, or apply them locally using Supabase CLI (`supabase start` / `supabase db reset`):

> **Supabase CLI note:** These migration files use official 14-digit timestamp prefixes (`<YYYYMMDDHHMMSS>_<name>.sql`) so they execute in order under both local Supabase CLI and manual SQL Editor workflows. Never run `supabase db push --remote` against hosted Supabase without explicit approval.

1. `supabase/migrations/20261222000001_initial_schema.sql` — Creates the `private` schema, `updated_at` trigger function, all 13 normalized tables, email/URL/domain constraints, and foreign-key/query indexes.
2. `supabase/migrations/20261222000002_rls_policies.sql` — Creates `private.is_admin()`, applies least-privilege `REVOKE`/`GRANT` rules, enables RLS on all 13 tables, and creates strict public-read (including parent-publication checks on child tables `social_links`, `project_technologies`, and `skills`), admin-write, and private-inbox policies.
3. `supabase/migrations/20261222000003_storage_buckets.sql` — Creates `portfolio-media` (images ≤ 5 MB) and `portfolio-cv` (PDF ≤ 5 MB) buckets, verifies existing bucket settings fail fast on drift (does not silently trust `ON CONFLICT DO NOTHING`), and creates admin-only `SELECT`/`INSERT`/`UPDATE`/`DELETE` policies on `storage.objects`.
4. `supabase/migrations/20261222000004_private_cv_bucket.sql` — Sets `portfolio-cv` to private (`public = false`) while preserving its 5 MB limit and `application/pdf` MIME restriction, clears `public.profiles.cv_url` to `NULL`, and verifies both bucket configurations without modifying `portfolio-media` or deleting existing objects.
5. `supabase/seed.sql` — Inserts the initial portfolio records sourced from `src/data/portfolio.js` using `ON CONFLICT DO NOTHING` (safe to rerun without creating duplicates or overwriting existing edits). Confirm live data completeness against `src/data/portfolio.js` and `supabase/verify_migration.sql` after applying.
6. `supabase/verify_migration.sql` — Runs read-only verification queries covering seeded baseline vs. additional admin-managed records, missing canonical slugs/keys, unexpected singleton/config records, missing-table and RLS checks, usable leading-column FK indexes, `admin_users` and `contact_messages` privilege/policy violation checks, `anon` privilege boundaries, Storage bucket configuration drift (`portfolio-cv` private, `portfolio-media` public), and name-agnostic broad `storage.objects` policy detection.

## 2. Storage Bucket Visibility & Security Implications

- **`portfolio-cv` (`public = false`, `application/pdf`, ≤ 5 MB):**
  - **Strictly private** as of migration `20261222000004_private_cv_bucket.sql`. The public CV download feature has been removed from the public portfolio and `public.profiles.cv_url` is cleared to `NULL`.
  - **Access control:** Direct unauthenticated `/storage/v1/object/public/portfolio-cv/...` URLs are disabled, and all `storage.objects` policies (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) require an active admin (`private.is_admin()`).
  - **Existing objects note:** Changing `public = false` blocks public access immediately but does not delete previously uploaded files. Delete any test or old PDFs separately via Supabase Studio Storage UI or the Storage API (`storage.from('portfolio-cv').remove(...)`) rather than raw SQL.
  - **Future option:** If controlled sharing is ever wanted later, generate short-lived signed URLs via an authenticated admin workflow or server-side Edge Function while keeping `public = false`.
- **`portfolio-media` (`public = true`, `png`/`jpeg`/`webp`/`svg+xml`, ≤ 5 MB):**
  - Public direct URLs are intended for published project thumbnails, logos, and profile images; bucket listing via `storage.objects` `SELECT` is restricted to verified admins only.
  - **SVG note:** `image/svg+xml` is enabled for vector logos. Uploads are restricted to verified admins and served from the separate `*.supabase.co` storage origin, but only trusted/sanitized SVGs should be uploaded (remove `image/svg+xml` from `allowed_mime_types` if you never plan to upload SVGs via the Admin Dashboard).

## 3. Registering Your First Admin User (Phase 5)

Regular authenticated users are **never** treated as administrators and hold zero `INSERT`/`UPDATE`/`DELETE` privileges or policies on `public.admin_users`. After creating your admin account in **Supabase Dashboard → Authentication → Users**, register your `user_id` explicitly via SQL Editor (`postgres` role):

```sql
INSERT INTO public.admin_users (user_id, email, role, is_active)
VALUES (
  '<YOUR_AUTH_USER_UUID>',
  'savishkaashinshana@gmail.com',
  'super_admin',
  true
)
ON CONFLICT (user_id) DO NOTHING;
```

Once your admin account is active, **disable public signups** in **Supabase Dashboard → Authentication → Providers → Email** (or **Sign In / Providers → Allow new users to sign up**) so unauthorized users cannot create accounts on the project.

## 4. Safe Rollback Guidance

These migrations **preserve existing table data** (they contain no `DROP TABLE` or `TRUNCATE` statements), **but re-running them may replace matching triggers (`DROP TRIGGER IF EXISTS ...`), matching RLS and Storage policies (`DROP POLICY IF EXISTS ...`), and matching helper functions (`CREATE OR REPLACE FUNCTION ...`)**. If you need to roll back cleanly on a staging/fresh project before production traffic:

1. **Take a backup first** (Supabase Dashboard → Database → Backups or `pg_dump`).
2. **Rollback Storage policies only (preserves uploaded files):**
   ```sql
   DROP POLICY IF EXISTS "portfolio_storage_admin_select" ON storage.objects;
   DROP POLICY IF EXISTS "portfolio_storage_admin_insert" ON storage.objects;
   DROP POLICY IF EXISTS "portfolio_storage_admin_update" ON storage.objects;
   DROP POLICY IF EXISTS "portfolio_storage_admin_delete" ON storage.objects;
   ```
3. **Rollback RLS policies only (keeps tables & data intact):**
   Run `DROP POLICY IF EXISTS ...` for any specific table policy before re-applying `20261222000002_rls_policies.sql`.
4. **Full clean teardown (destructive — ONLY on an empty/disposable environment):**
   Drop child tables before parents (`project_technologies`, `skills`, `social_links`, `contact_messages`, `activities`, `certifications`, `education`, `skill_categories`, `projects`, `career_interests`, `portfolio_settings`, `profiles`, `admin_users`), then drop `private.is_admin()` and `private.set_updated_at()`. Note: when Supabase is configured in production, rolling back or removing database tables causes cold-start loads to show the neutral `"Portfolio temporarily unavailable"` state rather than restoring static snapshot data from `src/data/portfolio.js` (the static snapshot fallback applies only when Supabase is unconfigured for local development).
