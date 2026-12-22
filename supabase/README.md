# Supabase Database, Storage & Edge Function Guide

> **Status:** Production-ready schema, RLS, Storage, and Edge Function configuration for the `ashi.dev` portfolio (`PostgreSQL 17`, `Supabase CLI 3.7+`). Never run remote migrations or secret changes without confirming the exact target project reference.

## 1. Migration & Seed Execution Order

Migrations use official 14-digit timestamp prefixes (`<YYYYMMDDHHMMSS>_<name>.sql`) so they execute in exact order under both Supabase CLI (`supabase db push`) and manual **Supabase Dashboard → SQL Editor** workflows:

1. `supabase/migrations/20261222000001_initial_schema.sql` — Creates the `private` schema, `updated_at` trigger function, all 13 normalized tables, email/URL/domain constraints, and foreign-key/query indexes.
2. `supabase/migrations/20261222000002_rls_policies.sql` — Creates `private.is_admin()`, applies least-privilege `REVOKE`/`GRANT` rules, enables RLS on all 13 tables, and creates strict public-read (including parent-publication checks on child tables `social_links`, `project_technologies`, and `skills`), admin-write, and private-inbox policies.
3. `supabase/migrations/20261222000003_storage_buckets.sql` — Creates `portfolio-media` (images ≤ 5 MB) and `portfolio-cv` (PDF ≤ 5 MB) buckets, verifies existing bucket settings fail fast on drift (does not silently trust `ON CONFLICT DO NOTHING`), and creates admin-only `SELECT`/`INSERT`/`UPDATE`/`DELETE` policies on `storage.objects`.
4. `supabase/migrations/20261222000004_private_cv_bucket.sql` — Sets `portfolio-cv` to private (`public = false`) while preserving its 5 MB limit and `application/pdf` MIME restriction, clears `public.profiles.cv_url` to `NULL`, and verifies both bucket configurations without modifying `portfolio-media` or deleting existing objects. *(Always apply `003` and `004` consecutively so `portfolio-cv` is never left public.)*
5. `supabase/migrations/20261222000005_grant_service_role_contact_messages.sql` — Grants least-privilege `SELECT, INSERT` on `public.contact_messages` to `service_role` so the `submit-contact` Edge Function can perform rate-limit lookups and persist validated submissions on hosted PostgreSQL 17 projects where default `service_role` table DML privileges are not auto-granted.
6. `supabase/seed.sql` — Inserts the initial portfolio records sourced from `src/data/portfolio.js` using `ON CONFLICT DO NOTHING` (safe to rerun without creating duplicates or overwriting existing edits). Note that `supabase db push` does **not** run `seed.sql` automatically — execute `seed.sql` explicitly on a fresh database.
7. `supabase/verify_migration.sql` — Strictly read-only verification suite covering seeded baseline vs. admin-managed records, missing canonical slugs/keys, unexpected singleton/config records, missing-table and RLS checks, usable leading-column FK indexes, `admin_users` and `contact_messages` privilege/policy checks, `anon` privilege boundaries, Storage bucket drift (`portfolio-cv` private, `portfolio-media` public), and name-agnostic broad `storage.objects` policy detection.

## 2. Public Contact Edge Function (`submit-contact`)

Public contact messages are never inserted directly from the browser into `public.contact_messages` (`anon` has zero table privileges; `authenticated` has no `INSERT` privilege). Submissions are handled exclusively by `supabase/functions/submit-contact/index.ts`.

### Required Hosted Secrets

Set these server-only secrets on the hosted Supabase project (never commit secret values to Git):

| Secret Name | Purpose | Example / Notes |
| :--- | :--- | :--- |
| `ALLOWED_ORIGINS` | Comma-separated strict CORS allowlist | `https://my-portfolio-ebb9.netlify.app` *(append custom domains comma-separated)* |
| `CONTACT_IP_SALT` | Secret salt for SHA-256 IP hashing (raw IPs are never stored) | Cryptographically random string (≥ 16 chars; recommended 32 random bytes / 64 hex chars) |

*(Optional defaults: `CONTACT_RATE_LIMIT_MAX=3`, `CONTACT_RATE_LIMIT_WINDOW_MINUTES=15`. `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are auto-injected by Supabase Edge Runtime.)*

### Deployment Configuration

`supabase/config.jsonc` configures `"functions": { "submit-contact": { "verify_jwt": false } }` because public visitors are unauthenticated and the frontend uses a publishable key (`sb_publishable_...`). Always deploy with `--no-verify-jwt`:

```bash
npx supabase functions deploy submit-contact --remote=<PROJECT_REF> --no-verify-jwt
```

## 3. Storage Bucket Visibility & Security Implications

- **`portfolio-cv` (`public = false`, `application/pdf`, ≤ 5 MB):**
  - **Strictly private** as of migration `20261222000004_private_cv_bucket.sql`. The public CV download feature has been removed from the public portfolio and `public.profiles.cv_url` is cleared to `NULL`.
  - **Access control:** Direct unauthenticated `/storage/v1/object/public/portfolio-cv/...` URLs are disabled, and all `storage.objects` policies (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) require an active admin (`private.is_admin()`).
  - **Existing objects note:** Changing `public = false` blocks public access immediately but does not delete previously uploaded files. Delete any old PDFs separately via Supabase Studio Storage UI or the Storage API (`storage.from('portfolio-cv').remove(...)`) rather than raw SQL.
  - **Future option:** If controlled sharing is ever wanted later, generate short-lived signed URLs via an authenticated admin workflow or server-side Edge Function while keeping `public = false`.
- **`portfolio-media` (`public = true`, `png`/`jpeg`/`webp`/`svg+xml`, ≤ 5 MB):**
  - Public direct URLs are intended for published project thumbnails, logos, and profile images; bucket listing via `storage.objects` `SELECT` is restricted to verified admins only.
  - **SVG note:** `image/svg+xml` is enabled for vector logos. Uploads are restricted to verified admins and served from the separate `*.supabase.co` storage origin, but only trusted/sanitized SVGs should be uploaded (remove `image/svg+xml` from `allowed_mime_types` if you never plan to upload SVGs via the Admin Dashboard).

## 4. Registering Your Admin User

Regular authenticated users are **never** treated as administrators and hold zero `INSERT`/`UPDATE`/`DELETE` privileges or policies on `public.admin_users`. After creating your admin account in **Supabase Dashboard → Authentication → Users** (with **Auto Confirm User** enabled), register your `user_id` explicitly via SQL Editor (`postgres` role):

```sql
INSERT INTO public.admin_users (user_id, email, role, is_active)
VALUES (
  '<YOUR_AUTH_USER_UUID>',
  '<YOUR_ADMIN_EMAIL>',
  'super_admin',
  true
)
ON CONFLICT (user_id) DO NOTHING;
```

Once your admin account is registered and verified via `/admin/login` → `/admin/dashboard`, **disable public signups** in **Supabase Dashboard → Authentication → Sign In / Providers** so unauthorized users cannot create accounts on the project.

## 5. Safe Rollback Guidance

These migrations **preserve existing table data** (they contain no `DROP TABLE` or `TRUNCATE` statements), **but re-running them may replace matching triggers (`DROP TRIGGER IF EXISTS ...`), matching RLS and Storage policies (`DROP POLICY IF EXISTS ...`), and matching helper functions (`CREATE OR REPLACE FUNCTION ...`)**. If you need to roll back cleanly on a staging/fresh project before production traffic:

1. **Take a backup first** (Supabase Dashboard → Database → Backups or `pg_dump`).
2. **Rollback Migration `005` only (revokes `service_role` DML on `contact_messages`):**
   ```sql
   REVOKE SELECT, INSERT ON public.contact_messages FROM service_role;
   ```
3. **Rollback Storage policies only (preserves uploaded files):**
   ```sql
   DROP POLICY IF EXISTS "portfolio_storage_admin_select" ON storage.objects;
   DROP POLICY IF EXISTS "portfolio_storage_admin_insert" ON storage.objects;
   DROP POLICY IF EXISTS "portfolio_storage_admin_update" ON storage.objects;
   DROP POLICY IF EXISTS "portfolio_storage_admin_delete" ON storage.objects;
   ```
4. **Rollback RLS policies only (keeps tables & data intact):**
   Run `DROP POLICY IF EXISTS ...` for any specific table policy before re-applying `20261222000002_rls_policies.sql`.
5. **Full clean teardown (destructive — ONLY on an empty/disposable environment):**
   Drop child tables before parents (`project_technologies`, `skills`, `social_links`, `contact_messages`, `activities`, `certifications`, `education`, `skill_categories`, `projects`, `career_interests`, `portfolio_settings`, `profiles`, `admin_users`), then drop `private.is_admin()` and `private.set_updated_at()`. Note: when Supabase is configured in production, rolling back or removing database tables causes cold-start loads to show the neutral `"Portfolio temporarily unavailable"` state rather than restoring static snapshot data from `src/data/portfolio.js` (the static snapshot fallback applies only when Supabase is unconfigured for local development).
