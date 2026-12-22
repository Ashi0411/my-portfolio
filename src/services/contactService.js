import { CONTACT_INFO } from '../data/portfolio.js'
import { isSupabaseConfigured, supabase } from '../lib/supabase.js'

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

export function validateContactPayload({ name = '', email = '', message = '' }) {
  const cleanName = name.trim()
  const cleanEmail = email.trim()
  const cleanMessage = message.trim()

  if (cleanName.length < 2 || cleanName.length > 100) {
    return {
      valid: false,
      error: 'Please enter a name between 2 and 100 characters.',
    }
  }

  if (
    cleanEmail.length < 5 ||
    cleanEmail.length > 254 ||
    !EMAIL_PATTERN.test(cleanEmail)
  ) {
    return {
      valid: false,
      error: 'Please enter a valid email address.',
    }
  }

  if (cleanMessage.length < 5 || cleanMessage.length > 3000) {
    return {
      valid: false,
      error: 'Please enter a message between 5 and 3000 characters.',
    }
  }

  return {
    valid: true,
    error: null,
    payload: {
      name: cleanName,
      email: cleanEmail,
      message: cleanMessage,
    },
  }
}

export function buildContactMailtoHref({
  name = '',
  email = '',
  message = '',
  recipient = CONTACT_INFO.email,
}) {
  const cleanRecipient = typeof recipient === 'string' ? recipient.trim() : ''
  if (!cleanRecipient) return null

  const subject = encodeURIComponent(
    `Portfolio Message from ${name.trim() || 'Visitor'}`,
  )
  const body = encodeURIComponent(
    `Hi Ashi,\n\n${message.trim()}\n\nFrom: ${name.trim()} (${email.trim()})`,
  )
  return `mailto:${cleanRecipient}?subject=${subject}&body=${body}`
}

async function extractFunctionError(error) {
  let status = null
  let parsedBody = null

  if (error?.context && typeof error.context === 'object') {
    status = typeof error.context.status === 'number' ? error.context.status : null
    if (typeof error.context.json === 'function') {
      try {
        parsedBody = await error.context.json()
      } catch {
        parsedBody = null
      }
    }
  }

  return { status, parsedBody }
}

/**
 * Submits a public contact message via the server-side `submit-contact`
 * Supabase Edge Function.
 *
 * Security & reliability guarantees:
 * - Returns `saved: true` ONLY after confirmed server-side persistence.
 * - Never inserts directly from the browser into `public.contact_messages`.
 * - Provides an explicit `mailto:` fallback whenever direct persistence fails.
 */
export async function submitContactMessage({
  name,
  email,
  message,
  website = '',
  recipient = CONTACT_INFO.email,
  client,
}) {
  const validation = validateContactPayload({ name, email, message })
  if (!validation.valid) {
    return {
      ok: false,
      saved: false,
      code: 'validation_error',
      fallbackRequired: false,
      error: validation.error,
      mailtoHref: null,
    }
  }

  // Honeypot guard (also enforced server-side in `submit-contact`).
  if (typeof website === 'string' && website.trim().length > 0) {
    return {
      ok: false,
      saved: false,
      code: 'rejected',
      fallbackRequired: false,
      error: 'Submission rejected.',
      mailtoHref: null,
    }
  }

  const mailtoHref = buildContactMailtoHref({
    ...validation.payload,
    recipient,
  })

  const activeClient = client ?? supabase
  if (!activeClient || (!client && !isSupabaseConfigured)) {
    return {
      ok: false,
      saved: false,
      code: 'not_configured',
      fallbackRequired: true,
      error:
        'Direct message submission is currently unavailable. Please send your message via your email app instead.',
      mailtoHref,
    }
  }

  try {
    const { data, error } = await activeClient.functions.invoke('submit-contact', {
      body: {
        name: validation.payload.name,
        email: validation.payload.email,
        message: validation.payload.message,
        website: '',
      },
    })

    if (error) {
      const { status, parsedBody } = await extractFunctionError(error)
      const serverMessage =
        typeof parsedBody?.error === 'string' && parsedBody.error.trim()
          ? parsedBody.error.trim()
          : null

      if (status === 400) {
        return {
          ok: false,
          saved: false,
          code: parsedBody?.code || 'validation_error',
          fallbackRequired: false,
          error:
            serverMessage || 'Please check your form details and try again.',
          mailtoHref: null,
        }
      }

      if (status === 429) {
        return {
          ok: false,
          saved: false,
          code: 'rate_limited',
          fallbackRequired: true,
          error:
            serverMessage ||
            'Too many messages sent recently. Please wait a few minutes or send via your email app instead.',
          mailtoHref,
        }
      }

      return {
        ok: false,
        saved: false,
        code: status ? 'server_error' : 'network_error',
        fallbackRequired: true,
        error:
          serverMessage ||
          'Unable to submit your message right now. You can send it via your email app instead.',
        mailtoHref,
      }
    }

    if (data?.ok === true && data?.saved === true) {
      return {
        ok: true,
        saved: true,
        code: 'saved',
        id: data.id ?? null,
        fallbackRequired: false,
        error: null,
        mailtoHref: null,
      }
    }

    return {
      ok: false,
      saved: false,
      code: 'unconfirmed',
      fallbackRequired: true,
      error:
        'We could not confirm that your message was saved. Please send it via your email app instead.',
      mailtoHref,
    }
  } catch {
    return {
      ok: false,
      saved: false,
      code: 'network_error',
      fallbackRequired: true,
      error:
        'Could not reach the contact service right now. You can send your message via your email app instead.',
      mailtoHref,
    }
  }
}
