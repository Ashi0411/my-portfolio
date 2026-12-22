import { createClient } from 'npm:@supabase/supabase-js@2'

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
const MAX_BODY_BYTES = 16_384
const DEFAULT_RATE_LIMIT_MAX = 3
const DEFAULT_RATE_LIMIT_WINDOW_MINUTES = 15
const MIN_SALT_LENGTH = 16

const LOCAL_DEV_ORIGINS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]

function isLocalSupabaseRuntime(supabaseUrl: string): boolean {
  try {
    const parsed = new URL(supabaseUrl)
    return (
      parsed.protocol === 'http:' &&
      (parsed.hostname === '127.0.0.1' ||
        parsed.hostname === 'localhost' ||
        parsed.hostname === 'kong' ||
        parsed.hostname === 'host.docker.internal')
    )
  } catch {
    return false
  }
}

function buildAllowedOrigins(supabaseUrl: string): Set<string> {
  const allowed = new Set<string>()

  // Production origins are strictly server-configured via `ALLOWED_ORIGINS`
  // (comma-separated explicit origins, e.g. `https://example.com`).
  const rawConfigured = Deno.env.get('ALLOWED_ORIGINS') ?? ''
  for (const item of rawConfigured.split(',')) {
    const trimmed = item.trim().replace(/\/+$/, '')
    if (!trimmed) continue
    try {
      const parsed = new URL(trimmed)
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        allowed.add(parsed.origin)
      }
    } catch {
      // Ignore malformed entries
    }
  }

  // Allow Vite local dev origins ONLY when running against local Supabase runtime.
  if (isLocalSupabaseRuntime(supabaseUrl)) {
    for (const origin of LOCAL_DEV_ORIGINS) {
      allowed.add(origin)
    }
  }

  return allowed
}

function corsHeadersFor(origin: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    Vary: 'Origin',
  }
  if (origin) {
    headers['Access-Control-Allow-Origin'] = origin
    headers['Access-Control-Allow-Methods'] = 'POST, OPTIONS'
    headers['Access-Control-Allow-Headers'] =
      'authorization, x-client-info, apikey, content-type'
    headers['Access-Control-Max-Age'] = '600'
  }
  return headers
}

function jsonResponse(
  status: number,
  body: Record<string, unknown>,
  origin: string | null,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeadersFor(origin),
      ...extraHeaders,
    },
  })
}

function stripControlChars(value: string, allowNewlines: boolean): string {
  let out = ''
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i)
    if (code === 0x7f) continue
    if (code < 0x20) {
      if (allowNewlines && (code === 0x09 || code === 0x0a || code === 0x0d)) {
        out += value[i]
      }
      continue
    }
    out += value[i]
  }
  return out
}

function sanitizeSingleLine(value: unknown): string {
  if (typeof value !== 'string') return ''
  return stripControlChars(value, false).replace(/\s+/g, ' ').trim()
}

function sanitizeMessage(value: unknown): string {
  if (typeof value !== 'string') return ''
  return stripControlChars(value, true).replace(/\r\n/g, '\n').trim()
}

function extractClientIp(req: Request): string {
  const cfIp = req.headers.get('cf-connecting-ip')?.trim()
  if (cfIp) return cfIp

  const realIp = req.headers.get('x-real-ip')?.trim()
  if (realIp) return realIp

  const forwarded = req.headers.get('x-forwarded-for')
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim()
    if (first) return first
  }

  return 'local-unknown'
}

async function hashClientIp(ip: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${ip}`)
  const digest = await crypto.subtle.digest('SHA-256', data)
  const bytes = new Uint8Array(digest)
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

function parsePositiveInt(raw: string | undefined, fallback: number): number {
  if (!raw) return fallback
  const n = Number.parseInt(raw, 10)
  return Number.isFinite(n) && n > 0 ? n : fallback
}

Deno.serve(async (req: Request): Promise<Response> => {
  const supabaseUrl = Deno.env.get('SUPABASE_URL')?.trim() ?? ''
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')?.trim() ?? ''
  const ipSalt = Deno.env.get('CONTACT_IP_SALT')?.trim() ?? ''

  const allowedOrigins = buildAllowedOrigins(supabaseUrl)
  const rawOrigin = req.headers.get('origin')?.trim() ?? ''

  // Enforce strict CORS origin allowlist whenever an Origin header is present.
  let approvedOrigin: string | null = null
  if (rawOrigin) {
    if (!allowedOrigins.has(rawOrigin)) {
      return jsonResponse(
        403,
        { ok: false, saved: false, error: 'Origin not allowed.' },
        null,
      )
    }
    approvedOrigin = rawOrigin
  }

  // Handle CORS preflight cleanly.
  if (req.method === 'OPTIONS') {
    if (!approvedOrigin) {
      return jsonResponse(
        403,
        { ok: false, saved: false, error: 'Origin not allowed.' },
        null,
      )
    }
    return new Response(null, {
      status: 204,
      headers: corsHeadersFor(approvedOrigin),
    })
  }

  if (req.method !== 'POST') {
    return jsonResponse(
      405,
      { ok: false, saved: false, error: 'Method not allowed.' },
      approvedOrigin,
    )
  }

  // Fail closed when required server secrets are missing or weak.
  if (
    !supabaseUrl ||
    !serviceRoleKey ||
    ipSalt.length < MIN_SALT_LENGTH ||
    ipSalt.toLowerCase().includes('placeholder') ||
    ipSalt.toLowerCase().includes('changeme')
  ) {
    return jsonResponse(
      503,
      {
        ok: false,
        saved: false,
        code: 'service_unavailable',
        error: 'Contact service is temporarily unavailable.',
      },
      approvedOrigin,
    )
  }

  // Guard payload size before parsing JSON.
  const contentLengthHeader = req.headers.get('content-length')
  if (contentLengthHeader) {
    const declaredLength = Number.parseInt(contentLengthHeader, 10)
    if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
      return jsonResponse(
        413,
        { ok: false, saved: false, error: 'Payload is too large.' },
        approvedOrigin,
      )
    }
  }

  let rawText: string
  try {
    rawText = await req.text()
  } catch {
    return jsonResponse(
      400,
      { ok: false, saved: false, error: 'Invalid request body.' },
      approvedOrigin,
    )
  }

  if (new TextEncoder().encode(rawText).byteLength > MAX_BODY_BYTES) {
    return jsonResponse(
      413,
      { ok: false, saved: false, error: 'Payload is too large.' },
      approvedOrigin,
    )
  }

  let body: Record<string, unknown>
  try {
    const parsed = JSON.parse(rawText)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('Expected JSON object')
    }
    body = parsed as Record<string, unknown>
  } catch {
    return jsonResponse(
      400,
      { ok: false, saved: false, error: 'Invalid JSON payload.' },
      approvedOrigin,
    )
  }

  // Honeypot check: reject automated spam without inserting any DB record.
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return jsonResponse(
      400,
      {
        ok: false,
        saved: false,
        code: 'rejected',
        error: 'Submission rejected.',
      },
      approvedOrigin,
    )
  }

  // Sanitize & validate strictly against `public.contact_messages` CHECK constraints.
  // Never trust client-provided status, role, user_id, or ip_hash.
  const senderName = sanitizeSingleLine(body.name)
  const senderEmail = sanitizeSingleLine(body.email).toLowerCase()
  const message = sanitizeMessage(body.message)

  if (senderName.length < 2 || senderName.length > 100) {
    return jsonResponse(
      400,
      {
        ok: false,
        saved: false,
        code: 'validation_error',
        error: 'Please enter a name between 2 and 100 characters.',
      },
      approvedOrigin,
    )
  }

  if (
    senderEmail.length < 5 ||
    senderEmail.length > 254 ||
    !EMAIL_PATTERN.test(senderEmail)
  ) {
    return jsonResponse(
      400,
      {
        ok: false,
        saved: false,
        code: 'validation_error',
        error: 'Please enter a valid email address.',
      },
      approvedOrigin,
    )
  }

  if (message.length < 5 || message.length > 3000) {
    return jsonResponse(
      400,
      {
        ok: false,
        saved: false,
        code: 'validation_error',
        error: 'Please enter a message between 5 and 3000 characters.',
      },
      approvedOrigin,
    )
  }

  // Privacy-preserving IP hash (raw IP is never stored or logged).
  const ipHash = await hashClientIp(extractClientIp(req), ipSalt)
  const rawUserAgent = req.headers.get('user-agent')
  const userAgent = rawUserAgent
    ? sanitizeSingleLine(rawUserAgent).slice(0, 255) || null
    : null

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  })

  // Database-backed rate limit using `idx_contact_messages_ip_hash_created`.
  const maxRequests = parsePositiveInt(
    Deno.env.get('CONTACT_RATE_LIMIT_MAX'),
    DEFAULT_RATE_LIMIT_MAX,
  )
  const windowMinutes = parsePositiveInt(
    Deno.env.get('CONTACT_RATE_LIMIT_WINDOW_MINUTES'),
    DEFAULT_RATE_LIMIT_WINDOW_MINUTES,
  )
  const windowStartIso = new Date(
    Date.now() - windowMinutes * 60_000,
  ).toISOString()

  const { count: recentCount, error: rateLimitError } = await adminClient
    .from('contact_messages')
    .select('id', { count: 'exact', head: true })
    .eq('ip_hash', ipHash)
    .gte('created_at', windowStartIso)

  if (rateLimitError) {
    return jsonResponse(
      503,
      {
        ok: false,
        saved: false,
        code: 'service_unavailable',
        error: 'Contact service is temporarily unavailable.',
      },
      approvedOrigin,
    )
  }

  if ((recentCount ?? 0) >= maxRequests) {
    return jsonResponse(
      429,
      {
        ok: false,
        saved: false,
        code: 'rate_limited',
        error:
          'Too many messages sent recently. Please wait a few minutes or use email instead.',
      },
      approvedOrigin,
      { 'Retry-After': String(windowMinutes * 60) },
    )
  }

  // Insert verified record into private `public.contact_messages`.
  const { data: inserted, error: insertError } = await adminClient
    .from('contact_messages')
    .insert({
      sender_name: senderName,
      sender_email: senderEmail,
      message,
      status: 'unread',
      ip_hash: ipHash,
      user_agent: userAgent,
    })
    .select('id')
    .single()

  if (insertError || !inserted?.id) {
    return jsonResponse(
      500,
      {
        ok: false,
        saved: false,
        code: 'server_error',
        error: 'Unable to save your message right now. Please use email instead.',
      },
      approvedOrigin,
    )
  }

  return jsonResponse(
    201,
    {
      ok: true,
      saved: true,
      id: inserted.id,
    },
    approvedOrigin,
  )
})
