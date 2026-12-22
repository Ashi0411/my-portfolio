import { useCallback, useEffect, useMemo, useState } from 'react'
import { isSupabaseConfigured } from '../lib/supabase.js'
import {
  getVerifiedAdminSession,
  signInAdmin,
  signOutAdmin,
  subscribeToAuthChanges,
} from '../services/authService.js'
import { resetPortfolioDataCache } from '../services/portfolioService.js'
import { AdminAuthContext } from './adminAuthContext.js'

/**
 * Server-verified admin authentication provider.
 * Always verifies JWT validity via `auth.getUser()` AND active membership in
 * `public.admin_users` (enforced by PostgreSQL RLS).
 */
function AdminAuthProvider({ children }) {
  const [authState, setAuthState] = useState({
    status: isSupabaseConfigured ? 'checking' : 'unauthenticated',
    user: null,
    role: null,
    isAdmin: false,
    error: isSupabaseConfigured
      ? null
      : 'Supabase authentication is not configured in this environment.',
  })

  const reverify = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setAuthState({
        status: 'unauthenticated',
        user: null,
        role: null,
        isAdmin: false,
        error: 'Supabase authentication is not configured in this environment.',
      })
      return
    }

    const res = await getVerifiedAdminSession()
    if (res.isAdmin && res.user) {
      setAuthState({
        status: 'authenticated',
        user: res.user,
        role: res.role,
        isAdmin: true,
        error: null,
      })
    } else {
      setAuthState({
        status: 'unauthenticated',
        user: null,
        role: null,
        isAdmin: false,
        error: null,
      })
    }
  }, [])

  useEffect(() => {
    let active = true

    const verify = async () => {
      if (!isSupabaseConfigured) return
      const res = await getVerifiedAdminSession()
      if (!active) return
      if (res.isAdmin && res.user) {
        setAuthState({
          status: 'authenticated',
          user: res.user,
          role: res.role,
          isAdmin: true,
          error: null,
        })
      } else {
        setAuthState({
          status: 'unauthenticated',
          user: null,
          role: null,
          isAdmin: false,
          error: null,
        })
      }
    }

    verify()

    const unsubscribe = subscribeToAuthChanges((event) => {
      if (!active) return
      if (event === 'SIGNED_OUT') {
        setAuthState({
          status: 'unauthenticated',
          user: null,
          role: null,
          isAdmin: false,
          error: null,
        })
        return
      }
      // Defer follow-up verification outside the synchronous Auth lock callback.
      window.setTimeout(() => {
        if (active) verify()
      }, 0)
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  const signIn = useCallback(async ({ email, password }) => {
    const res = await signInAdmin({ email, password })
    if (res.isAdmin && res.user) {
      setAuthState({
        status: 'authenticated',
        user: res.user,
        role: res.role,
        isAdmin: true,
        error: null,
      })
      return { ok: true, error: null }
    }

    const message =
      res.error?.message || 'Unable to verify administrator credentials.'
    setAuthState({
      status: 'unauthenticated',
      user: null,
      role: null,
      isAdmin: false,
      error: message,
    })
    return { ok: false, error: message }
  }, [])

  const signOut = useCallback(async () => {
    await signOutAdmin()
    resetPortfolioDataCache()
    setAuthState({
      status: 'unauthenticated',
      user: null,
      role: null,
      isAdmin: false,
      error: null,
    })
  }, [])

  const value = useMemo(
    () => ({
      ...authState,
      signIn,
      signOut,
      reverify,
    }),
    [authState, signIn, signOut, reverify],
  )

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  )
}

export default AdminAuthProvider
