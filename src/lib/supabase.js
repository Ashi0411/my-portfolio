import { createClient } from '@supabase/supabase-js'

// Prefer `VITE_SUPABASE_PUBLISHABLE_KEY` consistently across `.env.local` and
// `.env.development.local` so local dev overrides cleanly shadow production values.
const rawUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? ''
const rawKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ||
  import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ||
  ''
const isDevMode = Boolean(import.meta.env.DEV)

const LOCAL_HOSTNAMES = new Set(['localhost', '127.0.0.1', '[::1]'])

function isPlaceholderValue(value) {
  const lower = value.toLowerCase()
  return (
    lower.includes('your-project-ref') ||
    lower.includes('your-supabase-') ||
    lower.includes('example.supabase.co') ||
    lower.includes('placeholder') ||
    lower.includes('changeme') ||
    lower.includes('<') ||
    lower.includes('>')
  )
}

function decodeJwtPayload(token) {
  const parts = token.split('.')
  if (parts.length !== 3 || !parts[0].startsWith('eyJ')) return null
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')
    if (typeof atob !== 'function') return null
    const decoded = atob(padded)
    return JSON.parse(decoded)
  } catch {
    return null
  }
}

function inspectSupabaseUrl(value, allowLocal) {
  if (!value) {
    return { valid: false, isLocal: false, reason: 'missing_url' }
  }
  if (isPlaceholderValue(value)) {
    return { valid: false, isLocal: false, reason: 'placeholder_config' }
  }

  let parsed
  try {
    parsed = new URL(value)
  } catch {
    return { valid: false, isLocal: false, reason: 'invalid_url' }
  }

  const isLocal = LOCAL_HOSTNAMES.has(parsed.hostname)
  if (isLocal) {
    if (!allowLocal) {
      return { valid: false, isLocal: true, reason: 'local_url_blocked_in_prod' }
    }
    const isHttpOrHttps =
      parsed.protocol === 'http:' || parsed.protocol === 'https:'
    return {
      valid: isHttpOrHttps,
      isLocal: true,
      reason: isHttpOrHttps ? 'ok' : 'invalid_url',
    }
  }

  // Production and remote endpoints must strictly use HTTPS.
  if (parsed.protocol === 'https:') {
    return { valid: true, isLocal: false, reason: 'ok' }
  }

  return { valid: false, isLocal: false, reason: 'https_required' }
}

function inspectClientKey(value) {
  if (!value) {
    return { valid: false, reason: 'missing_key' }
  }
  if (isPlaceholderValue(value)) {
    return { valid: false, reason: 'placeholder_config' }
  }
  // Defense-in-depth: block Supabase secret keys in browser bundles.
  if (value.startsWith('sb_secret_')) {
    return { valid: false, reason: 'unsafe_secret_key_blocked' }
  }
  // Defense-in-depth: block legacy JWT service_role / admin keys in browser bundles.
  const jwtPayload = decodeJwtPayload(value)
  if (
    jwtPayload?.role === 'service_role' ||
    jwtPayload?.role === 'supabase_admin'
  ) {
    return { valid: false, reason: 'unsafe_service_role_key_blocked' }
  }
  if (value.length < 20) {
    return { valid: false, reason: 'invalid_key' }
  }
  return { valid: true, reason: 'ok' }
}

const urlCheck = inspectSupabaseUrl(rawUrl, isDevMode)
const keyCheck = inspectClientKey(rawKey)

export const isSupabaseConfigured = urlCheck.valid && keyCheck.valid

export function getSupabaseConfigStatus() {
  if (isSupabaseConfigured) {
    return {
      configured: true,
      hasUrl: true,
      hasKey: true,
      target: urlCheck.isLocal ? 'local' : 'remote',
      reason: 'ok',
    }
  }

  let reason = 'missing_config'
  if (
    keyCheck.reason === 'unsafe_secret_key_blocked' ||
    keyCheck.reason === 'unsafe_service_role_key_blocked'
  ) {
    reason = keyCheck.reason
  } else if (urlCheck.reason === 'local_url_blocked_in_prod') {
    reason = 'local_url_blocked_in_prod'
  } else if (
    urlCheck.reason === 'placeholder_config' ||
    keyCheck.reason === 'placeholder_config'
  ) {
    reason = 'placeholder_config'
  } else if (!urlCheck.valid && !keyCheck.valid) {
    reason = 'missing_url_and_key'
  } else if (!urlCheck.valid) {
    reason = urlCheck.reason === 'https_required'
      ? 'https_required'
      : 'invalid_or_missing_url'
  } else if (!keyCheck.valid) {
    reason = 'invalid_or_missing_key'
  }

  return {
    configured: false,
    hasUrl: urlCheck.valid,
    hasKey: keyCheck.valid,
    target: 'unconfigured',
    reason,
  }
}

/**
 * Centralized Supabase browser client.
 * Returns `null` gracefully when environment variables are absent, invalid,
 * or rejected by security guards so the public portfolio always falls back
 * cleanly to local data.
 */
export const supabase = isSupabaseConfigured
  ? createClient(rawUrl, rawKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null
