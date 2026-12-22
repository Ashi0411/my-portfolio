-- =============================================================================
-- Migration 003: Supabase Storage Buckets & Access Policies
--
-- Buckets & Visibility Rationale:
--   1. portfolio-media (public = true, images <= 5 MB)
--      Intentionally public so published project thumbnails, logos, and profile
--      illustrations can load directly via CDN/public URLs for all visitors.
--      Security note: `image/svg+xml` is allowed for vector logos; uploads are
--      strictly admin-only and served from the isolated `*.supabase.co` origin,
--      but only trusted/sanitized SVGs should ever be uploaded.
--
--   2. portfolio-cv (public = true, application/pdf <= 5 MB)
--      Intentionally public ONLY because unauthenticated portfolio visitors
--      are explicitly intended to download the published CV via `profiles.cv_url`.
--      Security implications:
--        - Anyone who knows a file's exact object URL in `portfolio-cv` can
--          download it without authentication (Supabase public URLs bypass
--          `storage.objects` SELECT RLS).
--        - NEVER upload private documents, ID scans, sensitive personal details,
--          or unpublished CV drafts to `portfolio-cv`.
--        - If gated/expiring downloads or download auditing are ever desired,
--          change `portfolio-cv` to `public = false` and serve short-lived
--          signed URLs through a server-side Edge Function.
--
-- Enumeration Hardening:
--   `storage.objects` SELECT is restricted to verified admins ONLY.
--   Direct public URLs (`/storage/v1/object/public/<bucket>/<path>`) still work
--   for visitors because `public = true`, while anonymous and non-admin users
--   CANNOT call `storage.from(...).list()` to enumerate bucket contents.
-- =============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'portfolio-media',
    'portfolio-media',
    true,
    5242880,
    ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
  ),
  (
    'portfolio-cv',
    'portfolio-cv',
    true,
    5242880,
    ARRAY['application/pdf']
  )
ON CONFLICT (id) DO NOTHING;

-- Do NOT silently assume ON CONFLICT DO NOTHING produced the expected bucket settings.
-- Verify existing buckets match required `public`, `file_size_limit`, and `allowed_mime_types`.
DO $$
DECLARE
  v_drift text;
BEGIN
  WITH expected(id, expected_public, expected_limit, expected_mimes) AS (
    VALUES
      (
        'portfolio-media',
        true,
        5242880::bigint,
        ARRAY['image/jpeg', 'image/png', 'image/svg+xml', 'image/webp']::text[]
      ),
      (
        'portfolio-cv',
        true,
        5242880::bigint,
        ARRAY['application/pdf']::text[]
      )
  ),
  checked AS (
    SELECT
      e.id,
      (b.id IS NOT NULL) AS exists_ok,
      (b.public IS NOT DISTINCT FROM e.expected_public) AS public_ok,
      (b.file_size_limit IS NOT DISTINCT FROM e.expected_limit) AS limit_ok,
      (
        COALESCE(
          (SELECT array_agg(m ORDER BY m) FROM unnest(b.allowed_mime_types) AS m),
          ARRAY[]::text[]
        ) = e.expected_mimes
      ) AS mimes_ok,
      b.public AS actual_public,
      b.file_size_limit AS actual_limit,
      b.allowed_mime_types AS actual_mimes
    FROM expected AS e
    LEFT JOIN storage.buckets AS b
      ON b.id = e.id
  )
  SELECT string_agg(
    format(
      'bucket=%s (exists=%s, public=%s [actual=%s], limit=%s [actual=%s], mimes=%s [actual=%s])',
      id, exists_ok, public_ok, actual_public, limit_ok, actual_limit, mimes_ok, actual_mimes
    ),
    '; '
  )
  INTO v_drift
  FROM checked
  WHERE NOT (exists_ok AND public_ok AND limit_ok AND mimes_ok);

  IF v_drift IS NOT NULL THEN
    RAISE EXCEPTION
      'Storage bucket configuration mismatch detected (ON CONFLICT DO NOTHING did not alter existing bucket): %. Update the bucket settings explicitly before proceeding.',
      v_drift;
  END IF;
END;
$$;

-- Remove legacy public-list policy if present so anonymous users cannot enumerate files
DROP POLICY IF EXISTS "portfolio_storage_public_select" ON storage.objects;

-- Admin-only bucket listing/inspection (direct public URLs remain served via `public = true`)
DROP POLICY IF EXISTS "portfolio_storage_admin_select" ON storage.objects;
CREATE POLICY "portfolio_storage_admin_select"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id IN ('portfolio-media', 'portfolio-cv')
    AND (SELECT private.is_admin())
  );

-- Admin-only upload (INSERT), overwrite/upsert (UPDATE), and removal (DELETE)
-- Note: Supabase Storage upsert requires SELECT + INSERT + UPDATE policies.
DROP POLICY IF EXISTS "portfolio_storage_admin_insert" ON storage.objects;
CREATE POLICY "portfolio_storage_admin_insert"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id IN ('portfolio-media', 'portfolio-cv')
    AND (SELECT private.is_admin())
  );

DROP POLICY IF EXISTS "portfolio_storage_admin_update" ON storage.objects;
CREATE POLICY "portfolio_storage_admin_update"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id IN ('portfolio-media', 'portfolio-cv')
    AND (SELECT private.is_admin())
  )
  WITH CHECK (
    bucket_id IN ('portfolio-media', 'portfolio-cv')
    AND (SELECT private.is_admin())
  );

DROP POLICY IF EXISTS "portfolio_storage_admin_delete" ON storage.objects;
CREATE POLICY "portfolio_storage_admin_delete"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id IN ('portfolio-media', 'portfolio-cv')
    AND (SELECT private.is_admin())
  );
