'use client'

import { useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import axios from 'axios'
import { getApiError, getFieldErrors, isApiSuccess } from '@/lib/apiError'

const AUTH_BASE =
  process.env.NEXT_PUBLIC_AUTH_API_BASE || 'http://localhost:8000/api/admin/auth'

// ── Eye icon ──────────────────────────────────────────────────────────────────
function EyeIcon({ open }) {
  return open ? (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" className="w-4 h-4">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" className="w-4 h-4">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  )
}

// ── Password field ────────────────────────────────────────────────────────────
function PasswordField({ id, placeholder, value, onChange, show, onToggle, error }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="relative">
        <input
          id={id}
          type={show ? 'text' : 'password'}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          autoComplete="new-password"
          className={`
            w-full h-10 px-3 pr-10 text-sm rounded-lg border
            bg-input-bg text-text-primary placeholder:text-text-muted
            outline-none transition-all duration-150 focus:bg-surface focus:ring-2
            ${error
              ? 'border-danger focus:border-danger focus:ring-danger/15'
              : 'border-border focus:border-primary focus:ring-primary/15'
            }
          `}
        />
        <button
          type="button"
          onClick={onToggle}
          aria-label="Toggle password visibility"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary transition-colors"
        >
          <EyeIcon open={show} />
        </button>
      </div>
      {error && (
        <p className="text-[11px] text-danger flex items-center gap-1">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-3 h-3 shrink-0">
            <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm8.706-1.442c1.146-.573 2.437.463 2.126 1.706l-.709 2.836.042-.02a.75.75 0 01.67 1.34l-.04.022c-1.147.573-2.438-.463-2.127-1.706l.71-2.836-.042.02a.75.75 0 11-.671-1.34l.041-.022zM12 9a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd" />
          </svg>
          {error}
        </p>
      )}
    </div>
  )
}

// ── Illustration (same as login page) ────────────────────────────────────────
function AuthIllustration() {
  return (
    <svg viewBox="0 0 300 320" fill="none" xmlns="http://www.w3.org/2000/svg"
      className="w-full max-w-[200px] mx-auto" aria-hidden="true">
      <ellipse cx="150" cy="308" rx="100" ry="10" fill="#dde1ef" />
      <rect x="95" y="30" width="120" height="230" rx="16" fill="#1e2d5a" />
      <rect x="103" y="45" width="104" height="200" rx="9" fill="#f5f6fa" />
      <rect x="132" y="36" width="42" height="9" rx="4.5" fill="#151f42" />
      <rect x="103" y="45" width="104" height="26" rx="9" fill="#2b3d7e" />
      <circle cx="116" cy="58" r="7" fill="white" fillOpacity="0.18" />
      <rect x="127" y="53" width="44" height="5" rx="2.5" fill="white" fillOpacity="0.7" />
      <rect x="127" y="62" width="28" height="3.5" rx="1.75" fill="white" fillOpacity="0.4" />
      <rect x="111" y="80" width="88" height="50" rx="8" fill="url(#cg2)" />
      <rect x="118" y="90" width="14" height="11" rx="2" fill="#f0c040" opacity="0.9" />
      <rect x="118" y="108" width="58" height="3.5" rx="1.75" fill="white" opacity="0.45" />
      <rect x="118" y="116" width="36" height="3.5" rx="1.75" fill="white" opacity="0.6" />
      <rect x="111" y="140" width="40" height="5" rx="2.5" fill="#d0d5e8" />
      <rect x="159" y="140" width="40" height="5" rx="2.5" fill="#2b3d7e" opacity="0.4" />
      <rect x="111" y="153" width="60" height="4.5" rx="2.25" fill="#e2e5ef" />
      <rect x="111" y="165" width="46" height="4.5" rx="2.25" fill="#e2e5ef" />
      <rect x="120" y="180" width="70" height="18" rx="9" fill="#2b3d7e" />
      <circle cx="142" cy="225" r="3.5" fill="#2b3d7e" />
      <circle cx="155" cy="225" r="3.5" fill="#d0d5e8" />
      <circle cx="168" cy="225" r="3.5" fill="#d0d5e8" />
      <defs>
        <linearGradient id="cg2" x1="111" y1="80" x2="199" y2="130" gradientUnits="userSpaceOnUse">
          <stop stopColor="#3a52a8" />
          <stop offset="1" stopColor="#1a2b6b" />
        </linearGradient>
      </defs>
      <circle cx="58" cy="138" r="18" fill="#f5c5a3" />
      <path d="M40 133 Q43 116 58 118 Q73 116 76 133" fill="#1a1a2e" />
      <rect x="52" y="154" width="11" height="12" rx="4" fill="#f5c5a3" />
      <path d="M36 204 Q39 168 58 166 Q77 168 80 204 Q74 220 58 220 Q42 220 36 204Z" fill="#1e2d5a" />
      <path d="M50 166 L58 178 L66 166" fill="#f5f6fa" opacity="0.85" />
      <path d="M39 173 Q25 187 23 215" stroke="#1e2d5a" strokeWidth="11" strokeLinecap="round" fill="none" />
      <circle cx="23" cy="219" r="8" fill="#f5c5a3" />
      <path d="M77 173 Q89 190 87 212" stroke="#1e2d5a" strokeWidth="11" strokeLinecap="round" fill="none" />
      <circle cx="87" cy="216" r="8" fill="#f5c5a3" />
      <path d="M38 214 L42 278 L53 278 L58 250 L63 278 L74 278 L78 214Z" fill="#151f42" />
      <ellipse cx="44" cy="281" rx="10" ry="5" fill="#0d1530" />
      <ellipse cx="72" cy="281" rx="10" ry="5" fill="#0d1530" />
    </svg>
  )
}

// ── Inner form — uses useSearchParams so must be inside Suspense ──────────────
function ResetPasswordInner() {
  const searchParams  = useSearchParams()
  const router        = useRouter()
  const token         = searchParams.get('token')

  const [form, setForm]         = useState({ newPassword: '', confirmPassword: '' })
  const [errors, setErrors]     = useState({})
  const [showNew, setShowNew]   = useState(false)
  const [showConf, setShowConf] = useState(false)
  const [loading, setLoading]   = useState(false)
  const [apiError, setApiError] = useState('')
  const [success, setSuccess]   = useState(false)

  const set = (k) => (e) => {
    setForm(p => ({ ...p, [k]: e.target.value }))
    if (errors[k])  setErrors(p => ({ ...p, [k]: '' }))
    if (apiError)   setApiError('')
  }

const STRONG_PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d])\S{8,}$/

  const validate = () => {
    const next = {}
    if (!form.newPassword.trim())
      next.newPassword = 'New password is required'
    else if (!STRONG_PASSWORD_REGEX.test(form.newPassword))
      next.newPassword = 'New password must be 8+ characters and include uppercase, lowercase, number and special character'
    if (!form.confirmPassword.trim())
      next.confirmPassword = 'Please confirm your password'
    else if (form.newPassword !== form.confirmPassword)
      next.confirmPassword = 'Passwords do not match'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    setApiError('')
    try {
      const res = await axios.post(`${AUTH_BASE}/reset-password`, {
        token,
        newPassword:     form.newPassword,
        confirmPassword: form.confirmPassword,
      })
      if (!isApiSuccess(res)) {
        const fieldErrs = getFieldErrors(res)
        if (Object.keys(fieldErrs).length > 0) setErrors(fieldErrs)
        else setApiError(getApiError(res))
        return
      }
      setSuccess(true)
      setTimeout(() => router.replace('/auth'), 2500)
    } catch (err) {
      const fieldErrs = getFieldErrors(err)
      if (Object.keys(fieldErrs).length > 0) setErrors(fieldErrs)
      else setApiError(getApiError(err))
    } finally {
      setLoading(false)
    }
  }

  // ── Missing token ────────────────────────────────────────────────────────────
  if (!token) {
    return (
      <div className="flex flex-col items-center gap-4 py-8 text-center">
        <div className="w-14 h-14 rounded-full bg-red-500/15 flex items-center justify-center">
          <svg className="w-7 h-7 text-danger" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>
        <p className="text-base font-semibold text-text-primary">Invalid password reset link</p>
        <p className="text-xs text-text-muted">This link is missing a token. Please request a new password reset.</p>
        <button
          onClick={() => router.replace('/auth')}
          className="mt-2 px-6 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-emerald-700 transition-all active:scale-95 cursor-pointer"
        >
          Back to Login
        </button>
      </div>
    )
  }

  // ── Success state ────────────────────────────────────────────────────────────
  if (success) {
    return (
      <div className="flex flex-col items-center gap-3 py-8 text-center">
        <div className="w-14 h-14 rounded-full bg-emerald-500/15 flex items-center justify-center">
          <svg className="w-7 h-7 text-success" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <p className="text-base font-semibold text-text-primary">Password reset successfully!</p>
        <p className="text-xs text-text-muted">Redirecting you to the login page…</p>
        <div className="mt-1 w-32 h-1 rounded-full bg-surface-muted overflow-hidden">
          <div className="h-full bg-primary animate-[growbar_2.5s_linear_forwards]" />
        </div>
      </div>
    )
  }

  // ── Form ─────────────────────────────────────────────────────────────────────
  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3" noValidate>
      {apiError && (
        <div className="flex items-start gap-2 text-[11px] text-danger bg-red-500/10 border border-red-500/25 rounded-lg px-3 py-2.5">
          <svg className="w-3.5 h-3.5 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 24 24">
            <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm8.706-1.442c1.146-.573 2.437.463 2.126 1.706l-.709 2.836.042-.02a.75.75 0 01.67 1.34l-.04.022c-1.147.573-2.438-.463-2.127-1.706l.71-2.836-.042.02a.75.75 0 11-.671-1.34l.041-.022zM12 9a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd" />
          </svg>
          {apiError}
        </div>
      )}

      <PasswordField
        id="rp-new"
        placeholder="New Password"
        value={form.newPassword}
        onChange={set('newPassword')}
        show={showNew}
        onToggle={() => setShowNew(v => !v)}
        error={errors.newPassword}
      />
      <PasswordField
        id="rp-confirm"
        placeholder="Confirm New Password"
        value={form.confirmPassword}
        onChange={set('confirmPassword')}
        show={showConf}
        onToggle={() => setShowConf(v => !v)}
        error={errors.confirmPassword}
      />

      <button
        id="rp-submit"
        type="submit"
        disabled={loading}
        className="mt-1 h-10 rounded-lg bg-primary text-primary-foreground text-sm font-semibold
          hover:bg-emerald-700 active:scale-[0.98] transition-all duration-200
          shadow-md shadow-emerald-500/20
          disabled:opacity-60 disabled:cursor-not-allowed
          flex items-center justify-center gap-2 cursor-pointer"
      >
        {loading ? (
          <>
            <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            Resetting…
          </>
        ) : 'Reset Password'}
      </button>

      <div className="text-center pt-1">
        <button
          type="button"
          onClick={() => router.replace('/auth')}
          className="text-xs text-text-muted hover:text-primary transition-colors cursor-pointer"
        >
          ← Back to Login
        </button>
      </div>
    </form>
  )
}

// ── Page shell ────────────────────────────────────────────────────────────────
// Wraps in Suspense as required by Next.js docs for useSearchParams in production
export default function ResetPassword() {
  return (
    <div className="min-h-screen w-screen overflow-x-hidden bg-background flex items-center justify-center p-4">
      <div
        className="bg-surface border border-border rounded-2xl shadow-xl overflow-hidden flex w-full max-w-[760px]"
        style={{ minHeight: '500px' }}
      >
        {/* ── Left panel ── */}
        <div className="hidden md:flex flex-col items-center justify-between w-[42%] shrink-0
                        bg-surface-muted border-r border-border py-8 px-5">
          <div className="flex-1 flex items-center justify-center w-full">
            <AuthIllustration />
          </div>
          <div className="text-center">
            <p className="text-sm font-semibold text-text-primary">Remember your password?</p>
            <p className="text-xs text-text-muted mt-1 mb-4">Go back and sign in to your account</p>
            <a
              href="/auth"
              className="inline-block px-8 py-2 rounded-lg border border-primary text-primary
                text-sm font-medium hover:bg-primary hover:text-primary-foreground transition-all duration-200 active:scale-95"
            >
              Back to Login
            </a>
          </div>
        </div>

        {/* ── Right panel ── */}
        <div className="flex-1 px-8 py-8">
          {/* Lock icon badge */}
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 flex items-center justify-center mb-4">
            <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <rect x="3" y="11" width="18" height="11" rx="2" />
              <path d="M7 11V7a5 5 0 0110 0v4" />
            </svg>
          </div>

          <h1 className="text-2xl font-bold text-text-primary mb-1">Reset Password</h1>
          <p className="text-sm text-text-muted mb-6">Enter your new password below to reset your account.</p>

          {/* Suspense required by Next.js docs — prevents prerender crash */}
          <Suspense fallback={
            <div className="flex items-center gap-2 text-sm text-text-muted py-8">
              <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              Loading…
            </div>
          }>
            <ResetPasswordInner />
          </Suspense>
        </div>
      </div>

      {/* Progress bar keyframe */}
      <style>{`
        @keyframes growbar {
          from { width: 0% }
          to   { width: 100% }
        }
      `}</style>
    </div>
  )
}
