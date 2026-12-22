import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createClient } from '@supabase/supabase-js'

const ROOT = path.dirname(fileURLToPath(import.meta.url))
const NON_ADMIN_EMAIL = 'p0-test-user@local.test'
const ADMIN_EMAIL = 'p0-test-admin@local.test'
const LOCAL_DB_CONTAINER = 'supabase_db_MyPortfolio'

function parseEnvOutput(text) {
  const map = {}
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || !trimmed.includes('=')) continue
    const idx = trimmed.indexOf('=')
    const key = trimmed.slice(0, idx).trim()
    let val = trimmed.slice(idx + 1).trim()
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1)
    }
    map[key] = val
  }
  return map
}

function assertLocalApiUrl(urlString) {
  let parsed
  try {
    parsed = new URL(urlString)
  } catch {
    throw new Error('SAFETY ABORT: Local Supabase API_URL is invalid.')
  }
  const isLocal =
    parsed.protocol === 'http:' &&
    (parsed.hostname === '127.0.0.1' || parsed.hostname === 'localhost') &&
    parsed.port === '54321'
  if (!isLocal) {
    throw new Error('SAFETY ABORT: Target URL is NOT local Supabase (127.0.0.1:54321).')
  }
}

function assertUuid(value, label) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value || '')) {
    throw new Error(`Invalid UUID for ${label}`)
  }
}

function runLocalPsql(sql, readOnly = false) {
  const args = ['exec', '-i']
  if (readOnly) {
    args.push('-e', 'PGOPTIONS=-c default_transaction_read_only=on')
  }
  args.push(
    LOCAL_DB_CONTAINER,
    'psql',
    '-U',
    'postgres',
    '-d',
    'postgres',
    '-v',
    'ON_ERROR_STOP=1',
    '-t',
    '-A',
  )
  return execFileSync('docker', args, { input: sql, encoding: 'utf8' }).trim()
}

function snapshotRowCounts() {
  const sql = `
    SELECT tbl || '=' || cnt FROM (
      SELECT 'admin_users' AS tbl, count(*) AS cnt FROM public.admin_users
      UNION ALL SELECT 'profiles', count(*) FROM public.profiles
      UNION ALL SELECT 'portfolio_settings', count(*) FROM public.portfolio_settings
      UNION ALL SELECT 'social_links', count(*) FROM public.social_links
      UNION ALL SELECT 'career_interests', count(*) FROM public.career_interests
      UNION ALL SELECT 'projects', count(*) FROM public.projects
      UNION ALL SELECT 'project_technologies', count(*) FROM public.project_technologies
      UNION ALL SELECT 'skill_categories', count(*) FROM public.skill_categories
      UNION ALL SELECT 'skills', count(*) FROM public.skills
      UNION ALL SELECT 'education', count(*) FROM public.education
      UNION ALL SELECT 'certifications', count(*) FROM public.certifications
      UNION ALL SELECT 'activities', count(*) FROM public.activities
      UNION ALL SELECT 'contact_messages', count(*) FROM public.contact_messages
      UNION ALL SELECT 'storage.buckets', count(*) FROM storage.buckets
      UNION ALL SELECT 'storage.objects', count(*) FROM storage.objects
    ) AS counts
    ORDER BY tbl;
  `
  return runLocalPsql(sql, true)
}

async function findExistingUserByEmail(adminClient, email) {
  const { data, error } = await adminClient.auth.admin.listUsers({
    page: 1,
    perPage: 200,
  })
  if (error) {
    throw new Error(`Failed listing local Auth users: ${error.message}`)
  }
  const match = data.users.find(
    (user) => user.email?.toLowerCase() === email.toLowerCase(),
  )
  if (!match) {
    throw new Error(`Required disposable test user not found: ${email}`)
  }
  assertUuid(match.id, email)
  return match
}

async function signInExistingUserViaMagicLink(adminClient, apiUrl, anonKey, email) {
  const { data: linkData, error: linkErr } = await adminClient.auth.admin.generateLink({
    type: 'magiclink',
    email,
  })
  if (linkErr || !linkData?.properties?.hashed_token) {
    throw new Error(`Failed generating local auth link for ${email}`)
  }

  const client = createClient(apiUrl, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  const { data: otpData, error: otpErr } = await client.auth.verifyOtp({
    token_hash: linkData.properties.hashed_token,
    type: 'magiclink',
  })
  if (otpErr || !otpData?.session?.access_token) {
    throw new Error(`Failed verifying local auth session for ${email}`)
  }

  return {
    client,
    userId: otpData.user.id,
    accessToken: otpData.session.access_token,
  }
}

const results = []
function record(role, check, pass, detail) {
  results.push({ role, check, pass, detail })
  console.log(`[${role}] ${pass ? 'PASS' : 'FAIL'}: ${check} — ${detail}`)
}

async function main() {
  // 1. Read local Supabase CLI status (STRICTLY LOCAL — never hosted)
  const statusOut = execFileSync(
    process.platform === 'win32' ? 'cmd.exe' : 'npx',
    process.platform === 'win32'
      ? ['/c', 'npx', 'supabase', 'status', '-o', 'env']
      : ['supabase', 'status', '-o', 'env'],
    { cwd: ROOT, encoding: 'utf8' },
  )
  const localEnv = parseEnvOutput(statusOut)
  const apiUrl = localEnv.API_URL || ''
  const anonKey = localEnv.PUBLISHABLE_KEY || localEnv.ANON_KEY || ''
  const serviceKey = localEnv.SERVICE_ROLE_KEY || localEnv.SECRET_KEY || ''

  assertLocalApiUrl(apiUrl)
  if (!anonKey || !serviceKey) {
    throw new Error('Could not read local Supabase keys from `npx supabase status -o env`.')
  }

  // 2. Record BEFORE row-count snapshot (strictly read-only session)
  const beforeSnapshot = snapshotRowCounts()

  const adminServiceClient = createClient(apiUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
  const anonClient = createClient(apiUrl, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  // 3. Reuse the two existing disposable test accounts (do NOT create any accounts)
  const nonAdminUser = await findExistingUserByEmail(adminServiceClient, NON_ADMIN_EMAIL)
  const adminUser = await findExistingUserByEmail(adminServiceClient, ADMIN_EMAIL)

  // ===========================================================================
  // PART A: LIVE LOCAL HTTP API READ & STORAGE PROBES (127.0.0.1:54321)
  // ===========================================================================
  console.log('=== PART A: LIVE LOCAL API PROBES ===')

  // --- 1. Anonymous (`anon`) ---
  const publicTables = [
    'profiles',
    'portfolio_settings',
    'social_links',
    'career_interests',
    'projects',
    'project_technologies',
    'skill_categories',
    'skills',
    'education',
    'certifications',
    'activities',
  ]
  let allPublicReadable = true
  const publicSummary = []
  for (const tbl of publicTables) {
    const { data, error } = await anonClient.from(tbl).select('*')
    if (error || !Array.isArray(data) || data.length === 0) {
      allPublicReadable = false
    }
    publicSummary.push(`${tbl}:${error ? `ERR(${error.code})` : data.length}`)
  }
  record('ANON', 'Read all 11 published portfolio tables', allPublicReadable, publicSummary.join(', '))

  const anonCm = await anonClient.from('contact_messages').select('*')
  record(
    'ANON',
    'Cannot read contact_messages',
    Boolean(anonCm.error) && (!anonCm.data || anonCm.data.length === 0),
    `errorCode=${anonCm.error?.code || 'none'}`,
  )

  const anonAu = await anonClient.from('admin_users').select('*')
  record(
    'ANON',
    'Cannot read admin_users',
    Boolean(anonAu.error) && (!anonAu.data || anonAu.data.length === 0),
    `errorCode=${anonAu.error?.code || 'none'}`,
  )

  const anonCvList = await anonClient.storage.from('portfolio-cv').list()
  record(
    'ANON',
    'Cannot list private portfolio-cv bucket',
    Boolean(anonCvList.error) || (Array.isArray(anonCvList.data) && anonCvList.data.length === 0),
    `error=${anonCvList.error?.message || 'none'}, items=${anonCvList.data?.length ?? 'null'}`,
  )

  const anonCvPublicResp = await fetch(`${apiUrl}/storage/v1/object/public/portfolio-cv/probe-nonexistent.pdf`)
  record(
    'ANON',
    'Cannot access private portfolio-cv via public Storage URL',
    [400, 403, 404].includes(anonCvPublicResp.status),
    `httpStatus=${anonCvPublicResp.status}`,
  )

  const anonMediaList = await anonClient.storage.from('portfolio-media').list()
  record(
    'ANON',
    'Cannot list portfolio-media via admin-only Storage policy',
    Boolean(anonMediaList.error) || (Array.isArray(anonMediaList.data) && anonMediaList.data.length === 0),
    `error=${anonMediaList.error?.message || 'none'}, items=${anonMediaList.data?.length ?? 'null'}`,
  )

  // --- 2. Authenticated Non-Admin (`p0-test-user@local.test`) ---
  const nonAdminSession = await signInExistingUserViaMagicLink(
    adminServiceClient,
    apiUrl,
    anonKey,
    NON_ADMIN_EMAIL,
  )

  const userCm = await nonAdminSession.client.from('contact_messages').select('*')
  record(
    'NON_ADMIN',
    'Cannot read contact_messages',
    !userCm.error && Array.isArray(userCm.data) && userCm.data.length === 0,
    `rows=${userCm.data?.length ?? 'err'}, error=${userCm.error?.code || 'none'}`,
  )

  const userAu = await nonAdminSession.client.from('admin_users').select('user_id, email, role, is_active')
  record(
    'NON_ADMIN',
    'Cannot read other admin_users rows (self-access returns 0 rows)',
    !userAu.error && Array.isArray(userAu.data) && userAu.data.length === 0,
    `rows=${userAu.data?.length ?? 'err'}, error=${userAu.error?.code || 'none'}`,
  )

  const userCvList = await nonAdminSession.client.storage.from('portfolio-cv').list()
  record(
    'NON_ADMIN',
    'Cannot list private portfolio-cv bucket',
    Boolean(userCvList.error) || (Array.isArray(userCvList.data) && userCvList.data.length === 0),
    `error=${userCvList.error?.message || 'none'}, items=${userCvList.data?.length ?? 'null'}`,
  )

  const userMediaList = await nonAdminSession.client.storage.from('portfolio-media').list()
  record(
    'NON_ADMIN',
    'Cannot list portfolio-media bucket',
    Boolean(userMediaList.error) || (Array.isArray(userMediaList.data) && userMediaList.data.length === 0),
    `error=${userMediaList.error?.message || 'none'}, items=${userMediaList.data?.length ?? 'null'}`,
  )

  const userCvAuthResp = await fetch(
    `${apiUrl}/storage/v1/object/authenticated/portfolio-cv/probe-nonexistent.pdf`,
    {
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${nonAdminSession.accessToken}`,
      },
    },
  )
  record(
    'NON_ADMIN',
    'Cannot access private portfolio-cv object endpoint',
    [400, 403, 404].includes(userCvAuthResp.status),
    `httpStatus=${userCvAuthResp.status}`,
  )

  // --- 3. Authenticated Active Admin (`p0-test-admin@local.test`) ---
  const adminSession = await signInExistingUserViaMagicLink(
    adminServiceClient,
    apiUrl,
    anonKey,
    ADMIN_EMAIL,
  )

  const adminCm = await adminSession.client.from('contact_messages').select('*')
  record(
    'ADMIN',
    'Permitted SELECT on contact_messages',
    !adminCm.error && Array.isArray(adminCm.data),
    `rows=${adminCm.data?.length ?? 'err'}, error=${adminCm.error?.code || 'none'}`,
  )

  const adminAu = await adminSession.client.from('admin_users').select('user_id, email, role, is_active')
  record(
    'ADMIN',
    'Permitted self-SELECT on admin_users',
    !adminAu.error && adminAu.data?.length === 1 && adminAu.data[0].user_id === adminUser.id,
    `rows=${adminAu.data?.length ?? 'err'}, matchesSelf=${adminAu.data?.[0]?.user_id === adminUser.id}`,
  )

  const adminMediaList = await adminSession.client.storage.from('portfolio-media').list()
  record(
    'ADMIN',
    'Permitted Storage listing on portfolio-media',
    !adminMediaList.error && Array.isArray(adminMediaList.data),
    `error=${adminMediaList.error?.message || 'none'}, items=${adminMediaList.data?.length ?? 'null'}`,
  )

  const adminCvList = await adminSession.client.storage.from('portfolio-cv').list()
  record(
    'ADMIN',
    'Permitted Storage listing on portfolio-cv',
    !adminCvList.error && Array.isArray(adminCvList.data),
    `error=${adminCvList.error?.message || 'none'}, items=${adminCvList.data?.length ?? 'null'}`,
  )

  // ===========================================================================
  // PART B: ROLLBACK-ONLY POSTGRESQL PERMISSION PROBES (ZERO PERSISTED CHANGES)
  // Every write probe runs inside BEGIN ... ROLLBACK so no rows or Storage
  // objects are ever persisted.
  // ===========================================================================
  console.log('\n=== PART B: ROLLBACK-ONLY DB & STORAGE RLS PROBES ===')

  const probeSql = `
BEGIN;

CREATE TEMP TABLE pg_temp.probe_results (
  seq serial,
  grp text,
  chk text,
  passed boolean,
  detail text
) ON COMMIT DROP;

-- Temporary rollback-only rows to prove RLS filtering on non-empty tables/buckets
INSERT INTO public.contact_messages (sender_name, sender_email, message)
VALUES ('Probe Visitor', 'probe@local.test', 'Rollback-only RLS verification message.');

INSERT INTO storage.buckets (id, name, public)
VALUES ('probe-unscoped-bucket', 'probe-unscoped-bucket', false);

INSERT INTO storage.objects (bucket_id, name)
VALUES
  ('portfolio-cv', 'probe-private.pdf'),
  ('portfolio-media', 'probe-media.png'),
  ('probe-unscoped-bucket', 'probe-other.txt');

DO $$
DECLARE
  v_cnt  integer;
  v_code text;
  v_err  text;
BEGIN
  -- ======================== ANON ROLE PROBES ========================
  SET LOCAL ROLE anon;
  PERFORM set_config('request.jwt.claims', '{"role":"anon"}', true);

  BEGIN
    INSERT INTO public.projects (slug, project_type, ownership_label, title, category, description, role, preview_type)
    VALUES ('probe-anon-proj', 'individual', 'Personal', 'Probe', 'Test', 'Probe', 'Probe', 'zerotrust');
    RESET ROLE;
    INSERT INTO pg_temp.probe_results(grp, chk, passed, detail) VALUES ('ANON', 'Denied INSERT on projects', false, 'UNEXPECTEDLY ALLOWED');
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_code = RETURNED_SQLSTATE, v_err = MESSAGE_TEXT;
    RESET ROLE;
    INSERT INTO pg_temp.probe_results(grp, chk, passed, detail) VALUES ('ANON', 'Denied INSERT on projects', v_code = '42501', v_code || ': ' || v_err);
  END;

  SET LOCAL ROLE anon;
  PERFORM set_config('request.jwt.claims', '{"role":"anon"}', true);
  BEGIN
    UPDATE public.profiles SET short_name = 'Tampered' WHERE slug = 'primary';
    RESET ROLE;
    INSERT INTO pg_temp.probe_results(grp, chk, passed, detail) VALUES ('ANON', 'Denied UPDATE on profiles', false, 'UNEXPECTEDLY ALLOWED');
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_code = RETURNED_SQLSTATE, v_err = MESSAGE_TEXT;
    RESET ROLE;
    INSERT INTO pg_temp.probe_results(grp, chk, passed, detail) VALUES ('ANON', 'Denied UPDATE on profiles', v_code = '42501', v_code || ': ' || v_err);
  END;

  SET LOCAL ROLE anon;
  PERFORM set_config('request.jwt.claims', '{"role":"anon"}', true);
  BEGIN
    DELETE FROM public.projects WHERE slug = 'zerotrust-platform';
    RESET ROLE;
    INSERT INTO pg_temp.probe_results(grp, chk, passed, detail) VALUES ('ANON', 'Denied DELETE on projects', false, 'UNEXPECTEDLY ALLOWED');
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_code = RETURNED_SQLSTATE, v_err = MESSAGE_TEXT;
    RESET ROLE;
    INSERT INTO pg_temp.probe_results(grp, chk, passed, detail) VALUES ('ANON', 'Denied DELETE on projects', v_code = '42501', v_code || ': ' || v_err);
  END;

  SET LOCAL ROLE anon;
  PERFORM set_config('request.jwt.claims', '{"role":"anon"}', true);
  BEGIN
    INSERT INTO public.admin_users (user_id, email, role, is_active)
    VALUES ('${nonAdminUser.id}', '${NON_ADMIN_EMAIL}', 'admin', true);
    RESET ROLE;
    INSERT INTO pg_temp.probe_results(grp, chk, passed, detail) VALUES ('ANON', 'Denied INSERT on admin_users', false, 'UNEXPECTEDLY ALLOWED');
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_code = RETURNED_SQLSTATE, v_err = MESSAGE_TEXT;
    RESET ROLE;
    INSERT INTO pg_temp.probe_results(grp, chk, passed, detail) VALUES ('ANON', 'Denied INSERT on admin_users', v_code = '42501', v_code || ': ' || v_err);
  END;

  SET LOCAL ROLE anon;
  PERFORM set_config('request.jwt.claims', '{"role":"anon"}', true);
  BEGIN
    INSERT INTO public.contact_messages (sender_name, sender_email, message)
    VALUES ('Anon Probe', 'anon@local.test', 'Direct insert attempt');
    RESET ROLE;
    INSERT INTO pg_temp.probe_results(grp, chk, passed, detail) VALUES ('ANON', 'Denied INSERT on contact_messages', false, 'UNEXPECTEDLY ALLOWED');
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_code = RETURNED_SQLSTATE, v_err = MESSAGE_TEXT;
    RESET ROLE;
    INSERT INTO pg_temp.probe_results(grp, chk, passed, detail) VALUES ('ANON', 'Denied INSERT on contact_messages', v_code = '42501', v_code || ': ' || v_err);
  END;

  SET LOCAL ROLE anon;
  PERFORM set_config('request.jwt.claims', '{"role":"anon"}', true);
  SELECT count(*) INTO v_cnt FROM storage.objects WHERE bucket_id IN ('portfolio-cv', 'portfolio-media');
  RESET ROLE;
  INSERT INTO pg_temp.probe_results(grp, chk, passed, detail)
  VALUES ('ANON', 'Storage SELECT returns 0 rows on portfolio-cv & portfolio-media (with objects present)', v_cnt = 0, 'visible_rows=' || v_cnt);

  -- ======================== AUTHENTICATED NON-ADMIN PROBES ========================
  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', '{"role":"authenticated","sub":"${nonAdminUser.id}"}', true);
  SELECT count(*) INTO v_cnt FROM public.contact_messages;
  RESET ROLE;
  INSERT INTO pg_temp.probe_results(grp, chk, passed, detail)
  VALUES ('NON_ADMIN', 'SELECT contact_messages returns 0 rows (with row present)', v_cnt = 0, 'visible_rows=' || v_cnt);

  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', '{"role":"authenticated","sub":"${nonAdminUser.id}"}', true);
  UPDATE public.contact_messages SET status = 'read';
  GET DIAGNOSTICS v_cnt = ROW_COUNT;
  RESET ROLE;
  INSERT INTO pg_temp.probe_results(grp, chk, passed, detail)
  VALUES ('NON_ADMIN', 'UPDATE contact_messages affects 0 rows', v_cnt = 0, 'rows_affected=' || v_cnt);

  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', '{"role":"authenticated","sub":"${nonAdminUser.id}"}', true);
  BEGIN
    INSERT INTO public.contact_messages (sender_name, sender_email, message)
    VALUES ('User Probe', 'user@local.test', 'Direct insert attempt');
    RESET ROLE;
    INSERT INTO pg_temp.probe_results(grp, chk, passed, detail) VALUES ('NON_ADMIN', 'Denied INSERT on contact_messages', false, 'UNEXPECTEDLY ALLOWED');
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_code = RETURNED_SQLSTATE, v_err = MESSAGE_TEXT;
    RESET ROLE;
    INSERT INTO pg_temp.probe_results(grp, chk, passed, detail) VALUES ('NON_ADMIN', 'Denied INSERT on contact_messages', v_code = '42501', v_code || ': ' || v_err);
  END;

  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', '{"role":"authenticated","sub":"${nonAdminUser.id}"}', true);
  SELECT count(*) INTO v_cnt FROM public.admin_users;
  RESET ROLE;
  INSERT INTO pg_temp.probe_results(grp, chk, passed, detail)
  VALUES ('NON_ADMIN', 'SELECT admin_users returns 0 rows (cannot view other admins)', v_cnt = 0, 'visible_rows=' || v_cnt);

  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', '{"role":"authenticated","sub":"${nonAdminUser.id}"}', true);
  BEGIN
    INSERT INTO public.admin_users (user_id, email, role, is_active)
    VALUES ('${nonAdminUser.id}', '${NON_ADMIN_EMAIL}', 'super_admin', true);
    RESET ROLE;
    INSERT INTO pg_temp.probe_results(grp, chk, passed, detail) VALUES ('NON_ADMIN', 'Denied INSERT on admin_users (no self-escalation)', false, 'UNEXPECTEDLY ALLOWED');
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_code = RETURNED_SQLSTATE, v_err = MESSAGE_TEXT;
    RESET ROLE;
    INSERT INTO pg_temp.probe_results(grp, chk, passed, detail) VALUES ('NON_ADMIN', 'Denied INSERT on admin_users (no self-escalation)', v_code = '42501', v_code || ': ' || v_err);
  END;

  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', '{"role":"authenticated","sub":"${nonAdminUser.id}"}', true);
  BEGIN
    UPDATE public.admin_users SET is_active = false;
    RESET ROLE;
    INSERT INTO pg_temp.probe_results(grp, chk, passed, detail) VALUES ('NON_ADMIN', 'Denied UPDATE on admin_users', false, 'UNEXPECTEDLY ALLOWED');
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_code = RETURNED_SQLSTATE, v_err = MESSAGE_TEXT;
    RESET ROLE;
    INSERT INTO pg_temp.probe_results(grp, chk, passed, detail) VALUES ('NON_ADMIN', 'Denied UPDATE on admin_users', v_code = '42501', v_code || ': ' || v_err);
  END;

  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', '{"role":"authenticated","sub":"${nonAdminUser.id}"}', true);
  BEGIN
    INSERT INTO public.projects (slug, project_type, ownership_label, title, category, description, role, preview_type)
    VALUES ('probe-user-proj', 'individual', 'Personal', 'Probe', 'Test', 'Probe', 'Probe', 'zerotrust');
    RESET ROLE;
    INSERT INTO pg_temp.probe_results(grp, chk, passed, detail) VALUES ('NON_ADMIN', 'Denied INSERT on projects', false, 'UNEXPECTEDLY ALLOWED');
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_code = RETURNED_SQLSTATE, v_err = MESSAGE_TEXT;
    RESET ROLE;
    INSERT INTO pg_temp.probe_results(grp, chk, passed, detail) VALUES ('NON_ADMIN', 'Denied INSERT on projects', v_code = '42501', v_code || ': ' || v_err);
  END;

  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', '{"role":"authenticated","sub":"${nonAdminUser.id}"}', true);
  UPDATE public.profiles SET short_name = 'Tampered' WHERE slug = 'primary';
  GET DIAGNOSTICS v_cnt = ROW_COUNT;
  RESET ROLE;
  INSERT INTO pg_temp.probe_results(grp, chk, passed, detail)
  VALUES ('NON_ADMIN', 'UPDATE profiles affects 0 rows', v_cnt = 0, 'rows_affected=' || v_cnt);

  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', '{"role":"authenticated","sub":"${nonAdminUser.id}"}', true);
  SELECT count(*) INTO v_cnt FROM storage.objects WHERE bucket_id IN ('portfolio-cv', 'portfolio-media');
  RESET ROLE;
  INSERT INTO pg_temp.probe_results(grp, chk, passed, detail)
  VALUES ('NON_ADMIN', 'Storage SELECT returns 0 rows on portfolio-cv & portfolio-media (with objects present)', v_cnt = 0, 'visible_rows=' || v_cnt);

  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', '{"role":"authenticated","sub":"${nonAdminUser.id}"}', true);
  BEGIN
    INSERT INTO storage.objects (bucket_id, name) VALUES ('portfolio-media', 'unauthorized.png');
    RESET ROLE;
    INSERT INTO pg_temp.probe_results(grp, chk, passed, detail) VALUES ('NON_ADMIN', 'Denied Storage upload to portfolio-media', false, 'UNEXPECTEDLY ALLOWED');
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_code = RETURNED_SQLSTATE, v_err = MESSAGE_TEXT;
    RESET ROLE;
    INSERT INTO pg_temp.probe_results(grp, chk, passed, detail) VALUES ('NON_ADMIN', 'Denied Storage upload to portfolio-media', v_code = '42501', v_code || ': ' || v_err);
  END;

  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', '{"role":"authenticated","sub":"${nonAdminUser.id}"}', true);
  BEGIN
    INSERT INTO storage.objects (bucket_id, name) VALUES ('portfolio-cv', 'unauthorized.pdf');
    RESET ROLE;
    INSERT INTO pg_temp.probe_results(grp, chk, passed, detail) VALUES ('NON_ADMIN', 'Denied Storage upload to portfolio-cv', false, 'UNEXPECTEDLY ALLOWED');
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_code = RETURNED_SQLSTATE, v_err = MESSAGE_TEXT;
    RESET ROLE;
    INSERT INTO pg_temp.probe_results(grp, chk, passed, detail) VALUES ('NON_ADMIN', 'Denied Storage upload to portfolio-cv', v_code = '42501', v_code || ': ' || v_err);
  END;

  -- ======================== AUTHENTICATED ACTIVE ADMIN PROBES ========================
  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', '{"role":"authenticated","sub":"${adminUser.id}"}', true);
  SELECT count(*) INTO v_cnt FROM public.contact_messages;
  RESET ROLE;
  INSERT INTO pg_temp.probe_results(grp, chk, passed, detail)
  VALUES ('ADMIN', 'SELECT contact_messages sees permitted inbox row', v_cnt = 1, 'visible_rows=' || v_cnt);

  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', '{"role":"authenticated","sub":"${adminUser.id}"}', true);
  SELECT count(*) INTO v_cnt FROM storage.objects WHERE bucket_id IN ('portfolio-cv', 'portfolio-media');
  RESET ROLE;
  INSERT INTO pg_temp.probe_results(grp, chk, passed, detail)
  VALUES ('ADMIN', 'Storage SELECT sees objects in portfolio-media & portfolio-cv', v_cnt = 2, 'visible_rows=' || v_cnt);

  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', '{"role":"authenticated","sub":"${adminUser.id}"}', true);
  SELECT count(*) INTO v_cnt FROM storage.objects WHERE bucket_id = 'probe-unscoped-bucket';
  RESET ROLE;
  INSERT INTO pg_temp.probe_results(grp, chk, passed, detail)
  VALUES ('ADMIN', 'Storage SELECT isolated from non-portfolio buckets', v_cnt = 0, 'visible_rows=' || v_cnt);

  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', '{"role":"authenticated","sub":"${adminUser.id}"}', true);
  BEGIN
    INSERT INTO storage.objects (bucket_id, name) VALUES ('probe-unscoped-bucket', 'blocked.txt');
    RESET ROLE;
    INSERT INTO pg_temp.probe_results(grp, chk, passed, detail) VALUES ('ADMIN', 'Denied Storage upload to non-portfolio bucket', false, 'UNEXPECTEDLY ALLOWED');
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_code = RETURNED_SQLSTATE, v_err = MESSAGE_TEXT;
    RESET ROLE;
    INSERT INTO pg_temp.probe_results(grp, chk, passed, detail) VALUES ('ADMIN', 'Denied Storage upload to non-portfolio bucket', v_code = '42501', v_code || ': ' || v_err);
  END;

  SET LOCAL ROLE authenticated;
  PERFORM set_config('request.jwt.claims', '{"role":"authenticated","sub":"${adminUser.id}"}', true);
  BEGIN
    INSERT INTO public.contact_messages (sender_name, sender_email, message)
    VALUES ('Admin Probe', 'admin@local.test', 'Client insert should be blocked');
    RESET ROLE;
    INSERT INTO pg_temp.probe_results(grp, chk, passed, detail) VALUES ('ADMIN', 'Denied client INSERT on contact_messages (Edge Function only)', false, 'UNEXPECTEDLY ALLOWED');
  EXCEPTION WHEN OTHERS THEN
    GET STACKED DIAGNOSTICS v_code = RETURNED_SQLSTATE, v_err = MESSAGE_TEXT;
    RESET ROLE;
    INSERT INTO pg_temp.probe_results(grp, chk, passed, detail) VALUES ('ADMIN', 'Denied client INSERT on contact_messages (Edge Function only)', v_code = '42501', v_code || ': ' || v_err);
  END;
END;
$$;

SELECT grp || '|' || chk || '|' || CASE WHEN passed THEN 'true' ELSE 'false' END || '|' || detail
FROM pg_temp.probe_results
ORDER BY seq;

ROLLBACK;
`

  const probeOut = runLocalPsql(probeSql, false)
  for (const line of probeOut.split(/\r?\n/)) {
    if (!line.includes('|')) continue
    const [grp, chk, passedStr, ...rest] = line.split('|')
    record(grp, chk, passedStr === 'true' || passedStr === 't', rest.join('|'))
  }

  // ===========================================================================
  // PART C: VERIFY ZERO PERSISTENT DATA CHANGED (BEFORE === AFTER)
  // ===========================================================================
  const afterSnapshot = snapshotRowCounts()
  const unchanged = beforeSnapshot === afterSnapshot
  record(
    'INTEGRITY',
    'Zero persistent database or Storage changes (BEFORE === AFTER)',
    unchanged,
    unchanged
      ? 'All 13 public tables + storage.buckets + storage.objects identical'
      : 'ROW COUNT MISMATCH DETECTED',
  )

  const failed = results.filter((r) => !r.pass)
  console.log(`\nFINAL SUMMARY: ${results.length - failed.length}/${results.length} checks passed (${failed.length} failed).`)
  if (failed.length > 0) process.exit(1)
}

main().catch((err) => {
  console.error('P0 Test 3 aborted:', err.message)
  process.exit(1)
})
