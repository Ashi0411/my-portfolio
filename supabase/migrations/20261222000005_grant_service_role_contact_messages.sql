-- Least-privilege access for the submit-contact Edge Function.
GRANT SELECT, INSERT
ON public.contact_messages
TO service_role;
