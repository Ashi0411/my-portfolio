SELECT id, public, file_size_limit, allowed_mime_types
FROM storage.buckets
WHERE id IN ('portfolio-cv', 'portfolio-media');

SELECT COUNT(*) AS remaining_cv_urls
FROM public.profiles
WHERE cv_url IS NOT NULL;

SELECT id, public, file_size_limit, allowed_mime_types
FROM storage.buckets
WHERE id IN ('portfolio-cv', 'portfolio-media');