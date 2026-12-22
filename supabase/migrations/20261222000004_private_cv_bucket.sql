-- =============================================================================
-- Migration 004: Make `portfolio-cv` Storage Bucket Private & Clear Public CV URLs
-- Project: ashi.dev (Savishka Ashinshana Personal Portfolio)
--
-- Scope & Safety:
--   - Additive / forward-only migration (does NOT modify migrations 001–003).
--   - Converts `portfolio-cv` from `public = true` to `public = false` while
--     preserving its 5 MB limit (5242880 bytes) and `application/pdf` MIME rule.
--   - Clears any stored `public.profiles.cv_url` values to NULL so no public CV
--     URL is exposed by the API.
--   - Leaves `portfolio-media` and all existing admin-only `storage.objects`
--     policies from migration `20261222000003_storage_buckets.sql` untouched.
--   - Does NOT delete existing Storage objects (delete any previously uploaded
--     objects separately via Supabase Studio Storage UI or the Storage API).
-- =============================================================================

UPDATE storage.buckets
SET public = false
WHERE id = 'portfolio-cv';

UPDATE public.profiles
SET cv_url = NULL
WHERE cv_url IS NOT NULL;

-- Fail fast if `portfolio-cv` is missing or does not match the private contract,
-- or if `portfolio-media` drifted, or if any `profiles.cv_url` remains populated.
DO $$
DECLARE
  v_cv_ok        boolean;
  v_media_ok     boolean;
  v_cv_url_count bigint;
BEGIN
  SELECT EXISTS (
    SELECT 1
    FROM storage.buckets AS b
    WHERE b.id = 'portfolio-cv'
      AND b.public IS FALSE
      AND b.file_size_limit = 5242880
      AND b.allowed_mime_types IS NOT NULL
      AND cardinality(b.allowed_mime_types) = 1
      AND b.allowed_mime_types @> ARRAY['application/pdf']::text[]
      AND b.allowed_mime_types <@ ARRAY['application/pdf']::text[]
  )
  INTO v_cv_ok;

  IF NOT v_cv_ok THEN
    RAISE EXCEPTION
      'Migration 004 verification failed: bucket `portfolio-cv` must exist with public = false, file_size_limit = 5242880, and allowed_mime_types = {application/pdf}.';
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM storage.buckets AS b
    WHERE b.id = 'portfolio-media'
      AND b.public IS TRUE
      AND b.file_size_limit = 5242880
      AND b.allowed_mime_types IS NOT NULL
      AND cardinality(b.allowed_mime_types) = 4
      AND b.allowed_mime_types @> ARRAY['image/jpeg', 'image/png', 'image/svg+xml', 'image/webp']::text[]
      AND b.allowed_mime_types <@ ARRAY['image/jpeg', 'image/png', 'image/svg+xml', 'image/webp']::text[]
  )
  INTO v_media_ok;

  IF NOT v_media_ok THEN
    RAISE EXCEPTION
      'Migration 004 verification failed: bucket `portfolio-media` configuration did not match expected settings.';
  END IF;

  SELECT count(*)
  INTO v_cv_url_count
  FROM public.profiles
  WHERE cv_url IS NOT NULL;

  IF v_cv_url_count > 0 THEN
    RAISE EXCEPTION
      'Migration 004 verification failed: % profile row(s) still have a non-NULL cv_url.',
      v_cv_url_count;
  END IF;
END;
$$;
