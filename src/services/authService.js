import { isSupabaseConfigured, supabase } from '../lib/supabase.js'

/**
 * Admin authentication & authorization service.
 * Never treats every authenticated Supabase user as an administrator:
 * authorization is always verified against `public.admin_users` (enforced
 * server-side by PostgreSQL RLS).
 */

export async function getCurrentSession() {
  if (!isSupabaseConfigured || !supabase) {
    return { session: null, error: null }
  }

  try {
    const { data, error } = await supabase.auth.getSession()
    if (error) return { session: null, error }
    return { session: data.session ?? null, error: null }
  } catch (error) {
    return { session: null, error }
  }
}

/**
 * Retrieves the currently authenticated user directly from Supabase Auth
 * (server-verified JWT check rather than relying solely on localStorage).
 */
export async function getVerifiedUser() {
  if (!isSupabaseConfigured || !supabase) {
    return { user: null, error: null }
  }

  try {
    const { data, error } = await supabase.auth.getUser()
    if (error) return { user: null, error }
    return { user: data.user ?? null, error: null }
  } catch (error) {
    return { user: null, error }
  }
}

/**
 * Verifies that the signed-in user has an active record in `public.admin_users`.
 * Enforced server-side by PostgreSQL RLS (`admin_users_select_own`).
 */
export async function verifyAdminAuthorization(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return { isAdmin: false, role: null, error: null }
  }

  try {
    const { data, error } = await supabase
      .from('admin_users')
      .select('role, is_active')
      .eq('user_id', userId)
      .eq('is_active', true)
      .maybeSingle()

    if (error) {
      return { isAdmin: false, role: null, error }
    }

    return {
      isAdmin: Boolean(data?.is_active),
      role: data?.role ?? null,
      error: null,
    }
  } catch (error) {
    return { isAdmin: false, role: null, error }
  }
}

/**
 * Performs a full server-verified admin check:
 * 1. Validates the JWT with Supabase Auth (`auth.getUser()`).
 * 2. Confirms active admin membership in `public.admin_users`.
 */
export async function getVerifiedAdminSession() {
  const { user, error: userError } = await getVerifiedUser()
  if (userError || !user) {
    return { user: null, isAdmin: false, role: null, error: userError ?? null }
  }

  const { isAdmin, role, error: authzError } = await verifyAdminAuthorization(
    user.id,
  )
  if (authzError || !isAdmin) {
    return {
      user: null,
      isAdmin: false,
      role: null,
      error: authzError ?? null,
    }
  }

  return { user, isAdmin: true, role, error: null }
}

/**
 * Signs in via email/password and immediately verifies active admin status.
 * Non-admin sessions are signed out immediately so they are never persisted.
 */
export async function signInAdmin({ email, password }) {
  if (!isSupabaseConfigured || !supabase) {
    return {
      session: null,
      user: null,
      isAdmin: false,
      role: null,
      error: new Error('Supabase authentication is not configured.'),
    }
  }

  const normalizedEmail = email?.trim() ?? ''
  if (!normalizedEmail || !password) {
    return {
      session: null,
      user: null,
      isAdmin: false,
      role: null,
      error: new Error('Email and password are required.'),
    }
  }

  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    })
    if (error) {
      return {
        session: null,
        user: null,
        isAdmin: false,
        role: null,
        error,
      }
    }

    const signedInUser = data.user ?? data.session?.user ?? null
    if (!signedInUser) {
      return {
        session: null,
        user: null,
        isAdmin: false,
        role: null,
        error: new Error('Unable to verify authenticated user.'),
      }
    }

    const { isAdmin, role, error: authzError } = await verifyAdminAuthorization(
      signedInUser.id,
    )

    if (authzError || !isAdmin) {
      // Never persist a non-admin session after an admin login attempt.
      await supabase.auth.signOut().catch(() => {})
      return {
        session: null,
        user: null,
        isAdmin: false,
        role: null,
        error:
          authzError ??
          new Error('This account is not authorized for admin access.'),
      }
    }

    return {
      session: data.session ?? null,
      user: signedInUser,
      isAdmin: true,
      role,
      error: null,
    }
  } catch (error) {
    return {
      session: null,
      user: null,
      isAdmin: false,
      role: null,
      error,
    }
  }
}

export async function signOutAdmin() {
  if (!isSupabaseConfigured || !supabase) {
    return { error: null }
  }

  try {
    const { error } = await supabase.auth.signOut()
    return { error: error ?? null }
  } catch (error) {
    return { error }
  }
}

/**
 * Subscribes to Supabase auth state changes.
 * Callers should defer any follow-up Supabase queries outside the synchronous
 * callback execution to avoid re-entering the Auth client lock.
 */
export function subscribeToAuthChanges(callback) {
  if (!isSupabaseConfigured || !supabase) {
    return () => {}
  }

  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((event, session) => {
    callback(event, session)
  })

  return () => subscription.unsubscribe()
}
