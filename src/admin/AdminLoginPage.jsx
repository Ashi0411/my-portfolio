import { useState } from 'react'
import { ArrowLeft, Loader2, Lock, Sparkles } from 'lucide-react'
import brandLogo from '../assets/brand-logo.png'
import { Button } from '../components/ui/index.js'
import { isSupabaseConfigured } from '../lib/supabase.js'
import { navigate } from '../utils/router.js'
import { useAdminAuth } from './adminAuthContext.js'
import { AdminAlert, TextField } from './components/AdminPrimitives.jsx'

function AdminLoginPage() {
  const { signIn, error: authError } = useAdminAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [localError, setLocalError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitting) return
    setLocalError('')

    if (!email.trim() || !password) {
      setLocalError('Please enter both your admin email and password.')
      return
    }

    setSubmitting(true)
    try {
      const res = await signIn({ email: email.trim(), password })
      if (res.ok) {
        setPassword('')
        navigate('/admin/dashboard', { replace: true })
      } else {
        setLocalError(res.error || 'Authentication failed.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-svh items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-4">
        <div className="surface-bento relative overflow-hidden rounded-[1.75rem] border-lavender/70 bg-cream/95 p-6 sm:p-8 shadow-bento">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#BCA5F5] via-[#FFC2DD] to-[#A9D6FF]"
          />

          <div className="space-y-5 pt-1">
            <div className="space-y-2 text-center">
              <div className="mx-auto inline-flex size-14 items-center justify-center overflow-hidden rounded-full ring-2 ring-lavender/55 shadow-sticker-sm">
                <img
                  src={brandLogo}
                  alt="Savishka Ashinshana logo"
                  width={56}
                  height={56}
                  className="size-full object-contain"
                />
              </div>
              <h1 className="font-display text-xl sm:text-2xl font-bold text-deep-purple">
                Admin Savishka Ashinshana
              </h1>
              <p className="text-xs sm:text-sm text-ink-muted">
                Restricted to verified active administrators.
              </p>
            </div>

            {!isSupabaseConfigured ? (
              <AdminAlert
                type="error"
                message="Supabase is not configured in this environment. Admin login is unavailable."
              />
            ) : null}

            {localError || authError ? (
              <AdminAlert type="error" message={localError || authError} />
            ) : null}

            <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
              <TextField
                id="admin-email"
                label="Admin Email"
                type="email"
                required
                disabled={submitting || !isSupabaseConfigured}
                value={email}
                onChange={setEmail}
                placeholder="admin@example.com"
              />

              <TextField
                id="admin-password"
                label="Password"
                type="password"
                required
                disabled={submitting || !isSupabaseConfigured}
                value={password}
                onChange={setPassword}
                placeholder="Enter your password"
              />

              <Button
                type="submit"
                variant="primary"
                size="md"
                fullWidth
                disabled={submitting || !isSupabaseConfigured}
                leftIcon={
                  submitting ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Lock className="size-4" />
                  )
                }
              >
                {submitting ? 'Verifying Access...' : 'Sign In to Dashboard'}
              </Button>
            </form>

            <div className="flex items-center justify-between border-t border-deep-purple/10 pt-4 text-xs text-ink-muted">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="inline-flex items-center gap-1.5 font-medium text-deep-purple hover:underline cursor-pointer"
              >
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                <span>Back to Portfolio</span>
              </button>

              <span className="inline-flex items-center gap-1 font-mono text-[0.68rem] text-ink-subtle">
                <Sparkles className="size-3" aria-hidden="true" />
                RLS Protected
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminLoginPage
