'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import axios from 'axios'
import { saveToken } from '@/lib/adminApi'

const AUTH_BASE = process.env.NEXT_PUBLIC_AUTH_API_BASE || 'http://localhost:8000/api/admin/auth'

// ── Inline SVG Illustration ──────────────────────────────────────────────────
function AuthIllustration() {
  return (
    <svg
      viewBox="0 0 300 320"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full max-w-[240px] mx-auto"
      aria-hidden="true"
    >
      {/* Ground */}
      <ellipse cx="150" cy="308" rx="100" ry="10" fill="#dde1ef" />

      {/* Phone body */}
      <rect x="95" y="30" width="120" height="230" rx="16" fill="#1e2d5a" />
      <rect x="103" y="45" width="104" height="200" rx="9" fill="#f5f6fa" />
      {/* Notch */}
      <rect x="132" y="36" width="42" height="9" rx="4.5" fill="#151f42" />

      {/* App header bar */}
      <rect x="103" y="45" width="104" height="26" rx="9" fill="#2b3d7e" />
      <circle cx="116" cy="58" r="7" fill="white" fillOpacity="0.18" />
      <rect x="127" y="53" width="44" height="5" rx="2.5" fill="white" fillOpacity="0.7" />
      <rect x="127" y="62" width="28" height="3.5" rx="1.75" fill="white" fillOpacity="0.4" />

      {/* Card inside phone */}
      <rect x="111" y="80" width="88" height="50" rx="8" fill="#2b3d7e" />
      <rect x="111" y="80" width="88" height="50" rx="8" fill="url(#cg)" />
      <rect x="118" y="90" width="14" height="11" rx="2" fill="#f0c040" opacity="0.9" />
      <rect x="118" y="108" width="58" height="3.5" rx="1.75" fill="white" opacity="0.45" />
      <rect x="118" y="116" width="36" height="3.5" rx="1.75" fill="white" opacity="0.6" />

      {/* List items */}
      <rect x="111" y="140" width="40" height="5" rx="2.5" fill="#d0d5e8" />
      <rect x="159" y="140" width="40" height="5" rx="2.5" fill="#2b3d7e" opacity="0.4" />
      <rect x="111" y="153" width="60" height="4.5" rx="2.25" fill="#e2e5ef" />
      <rect x="111" y="165" width="46" height="4.5" rx="2.25" fill="#e2e5ef" />

      {/* CTA button in phone */}
      <rect x="120" y="180" width="70" height="18" rx="9" fill="#2b3d7e" />

      {/* Phone bottom nav */}
      <circle cx="142" cy="225" r="3.5" fill="#2b3d7e" />
      <circle cx="155" cy="225" r="3.5" fill="#d0d5e8" />
      <circle cx="168" cy="225" r="3.5" fill="#d0d5e8" />

      {/* Gradient */}
      <defs>
        <linearGradient id="cg" x1="111" y1="80" x2="199" y2="130" gradientUnits="userSpaceOnUse">
          <stop stopColor="#3a52a8" />
          <stop offset="1" stopColor="#1a2b6b" />
        </linearGradient>
      </defs>

      {/* Person — head */}
      <circle cx="58" cy="138" r="18" fill="#f5c5a3" />
      {/* Hair */}
      <path d="M40 133 Q43 116 58 118 Q73 116 76 133" fill="#1a1a2e" />
      {/* Neck */}
      <rect x="52" y="154" width="11" height="12" rx="4" fill="#f5c5a3" />
      {/* Body */}
      <path d="M36 204 Q39 168 58 166 Q77 168 80 204 Q74 220 58 220 Q42 220 36 204Z" fill="#1e2d5a" />
      {/* Collar */}
      <path d="M50 166 L58 178 L66 166" fill="#f5f6fa" opacity="0.85" />
      {/* Left arm */}
      <path d="M39 173 Q25 187 23 215" stroke="#1e2d5a" strokeWidth="11" strokeLinecap="round" fill="none" />
      <circle cx="23" cy="219" r="8" fill="#f5c5a3" />
      {/* Right arm */}
      <path d="M77 173 Q89 190 87 212" stroke="#1e2d5a" strokeWidth="11" strokeLinecap="round" fill="none" />
      <circle cx="87" cy="216" r="8" fill="#f5c5a3" />
      {/* Pants */}
      <path d="M38 214 L42 278 L53 278 L58 250 L63 278 L74 278 L78 214Z" fill="#151f42" />
      {/* Shoes */}
      <ellipse cx="44" cy="281" rx="10" ry="5" fill="#0d1530" />
      <ellipse cx="72" cy="281" rx="10" ry="5" fill="#0d1530" />

      {/* Floating badge */}
      <rect x="8" y="175" width="28" height="20" rx="5" fill="white" opacity="0.95"
        filter="drop-shadow(0 2px 4px rgba(0,0,0,0.10))" />
      <rect x="12" y="179" width="9" height="7" rx="2" fill="#f0c040" />
      <rect x="23" y="180" width="10" height="2.5" rx="1.25" fill="#d0d5e8" />
      <rect x="23" y="185" width="7" height="2.5" rx="1.25" fill="#e2e5ef" />

      {/* Sparkles */}
      <circle cx="18" cy="75" r="3.5" fill="#4f63b8" opacity="0.35" />
      <circle cx="270" cy="100" r="4" fill="#4f63b8" opacity="0.25" />
      <circle cx="78" cy="300" r="2.5" fill="#4f63b8" opacity="0.3" />
      <circle cx="265" cy="285" r="3" fill="#4f63b8" opacity="0.2" />
    </svg>
  )
}

// ── Icon helpers ─────────────────────────────────────────────────────────────
function EyeIcon({ open }) {
  return open ? (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  )
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" xmlns="http://www.w3.org/2000/svg">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  )
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
    </svg>
  )
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="#1877F2">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  )
}

// ── Shared field component ────────────────────────────────────────────────────
function Field({ id, type = 'text', placeholder, optional, value, onChange, suffix, error }) {
  return (
    <div>
      {optional && (
        <p className="text-[10px] text-gray-400 italic mb-0.5">Optional</p>
      )}
      <div className="relative">
        <input
          id={id}
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          autoComplete="off"
          className={`
            w-full h-10 px-3 pr-9 text-sm rounded-lg border
            bg-gray-50 text-gray-700 placeholder:text-gray-400
            outline-none transition-all duration-150
            focus:bg-white focus:ring-2
            ${error
              ? 'border-red-400 focus:border-red-400 focus:ring-red-100'
              : 'border-gray-200 focus:border-[#2b3d7e] focus:ring-[#2b3d7e]/10'
            }
          `}
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer">
            {suffix}
          </span>
        )}
      </div>
      {error && (
        <p className="text-[11px] text-red-500 mt-0.5 flex items-center gap-1">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-3 h-3 shrink-0">
            <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm8.706-1.442c1.146-.573 2.437.463 2.126 1.706l-.709 2.836.042-.02a.75.75 0 01.67 1.34l-.04.022c-1.147.573-2.438-.463-2.127-1.706l.71-2.836-.042.02a.75.75 0 11-.671-1.34l.041-.022zM12 9a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd" />
          </svg>
          {error}
        </p>
      )}
    </div>
  )
}

// ── Social bar ────────────────────────────────────────────────────────────────
function SocialBar({ prefix }) {
  const socials = [
    { key: 'google',   icon: <GoogleIcon />,   label: 'Google'   },
    { key: 'apple',    icon: <AppleIcon />,    label: 'Apple'    },
    { key: 'facebook', icon: <FacebookIcon />, label: 'Facebook' },
  ]
  return (
    <div className="flex justify-center gap-3">
      {socials.map(({ key, icon, label }) => (
        <button
          key={key}
          id={`${prefix}-${key}`}
          type="button"
          aria-label={`Continue with ${label}`}
          className="
            w-9 h-9 rounded-full border border-gray-200 bg-gray-50 flex items-center justify-center
            hover:bg-white hover:shadow-md hover:border-gray-300 hover:-translate-y-0.5
            active:scale-95 transition-all duration-200
          "
        >
          {icon}
        </button>
      ))}
    </div>
  )
}

// ── Register form ─────────────────────────────────────────────────────────────
function RegisterForm() {
  const [showPass, setShowPass] = useState(false)
  const [agreed, setAgreed]     = useState(false)
  const [form, setForm]         = useState({ name: '', email: '', phone: '', password: '' })
  const [errors, setErrors]     = useState({})

  const router = useRouter()
  const [loading, setLoading]   = useState(false)
  const [apiError, setApiError] = useState('')

  const set = (k) => (e) => {
    setForm((p) => ({ ...p, [k]: e.target.value }))
    if (errors[k]) setErrors((p) => ({ ...p, [k]: '' }))
    if (apiError) setApiError('')
  }

  const validate = () => {
    const required = { name: 'Full Name', email: 'Email Address', phone: 'Phone Number', password: 'Password' }
    const next = {}
    Object.entries(required).forEach(([k]) => {
      if (!form[k].trim()) next[k] = 'This field is required'
    })
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    setApiError('')
    try {
      const res = await axios.post(`${AUTH_BASE}/register`, {
        name:     form.name,
        email:    form.email,
        phone:    form.phone,
        password: form.password,
      })
      const token = res.data?.token || res.data?._token || res.data?.data?.token
      if (token) {
        saveToken(token)
        router.push('/admin-panel')
      } else {
        setApiError('Registration successful! Please login.')
      }
    } catch (err) {
      setApiError(err.response?.data?._message || err.response?.data?.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
      {apiError && (
        <p className="text-[11px] text-red-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{apiError}</p>
      )}
      <Field id="reg-name"  placeholder="Full Name"     value={form.name}  onChange={set('name')}  error={errors.name} />
      <Field id="reg-email" type="email" placeholder="Email Address" value={form.email} onChange={set('email')} error={errors.email} />
      <Field id="reg-phone" type="tel"   placeholder="Phone Number"  value={form.phone} onChange={set('phone')} error={errors.phone} />
      <Field
        id="reg-password"
        type={showPass ? 'text' : 'password'}
        placeholder="Password"
        value={form.password}
        onChange={set('password')}
        error={errors.password}
        suffix={<button type="button" onClick={() => setShowPass(v => !v)} aria-label="Toggle password"><EyeIcon open={showPass} /></button>}
      />

      {/* Terms */}
      <label className="flex items-start gap-2 mt-0.5 cursor-pointer">
        <input
          id="reg-terms"
          type="checkbox"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          className="mt-0.5 shrink-0 accent-[#2b3d7e] w-3.5 h-3.5"
        />
        <span className="text-[11px] text-gray-500 leading-snug">
          By clicking, you agree to the platform's{' '}
          <a href="#" className="text-[#2b3d7e] underline underline-offset-2 hover:opacity-80">Terms and Conditions</a>.
        </span>
      </label>

      <button
        id="reg-submit"
        type="submit"
        disabled={!agreed || loading}
        className="
          mt-1 h-10 rounded-lg bg-[#2b3d7e] text-white text-sm font-semibold
          hover:bg-[#1e2d5a] active:scale-[0.98] transition-all duration-200
          disabled:opacity-40 disabled:cursor-not-allowed
          shadow-md shadow-[#2b3d7e]/20 flex items-center justify-center gap-2
        "
      >
        {loading ? (
          <><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg> Registering...</>
        ) : 'Register'}
      </button>

      <div className="flex items-center gap-2 my-1">
        <span className="flex-1 h-px bg-gray-200" />
        <span className="text-xs text-gray-400">Or</span>
        <span className="flex-1 h-px bg-gray-200" />
      </div>

      <SocialBar prefix="reg" />
    </form>
  )
}

// ── Login form ────────────────────────────────────────────────────────────────
function LoginForm() {
  const [showPass, setShowPass] = useState(false)
  const [form, setForm]         = useState({ email: '', password: '' })
  const [errors, setErrors]     = useState({})

  const router = useRouter()
  const [loading, setLoading]   = useState(false)
  const [apiError, setApiError] = useState('')

  const set = (k) => (e) => {
    setForm((p) => ({ ...p, [k]: e.target.value }))
    if (errors[k]) setErrors((p) => ({ ...p, [k]: '' }))
    if (apiError) setApiError('')
  }

  const validate = () => {
    const next = {}
    if (!form.email.trim())    next.email    = 'This field is required'
    if (!form.password.trim()) next.password = 'This field is required'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    setApiError('')
    try {
      const res = await axios.post(`${AUTH_BASE}/login`, {
        email:    form.email,
        password: form.password,
      })
      console.log('[Login] Full response:', res.data) // debug — remove after fix
      const token =
        res.data?.token        ||
        res.data?._token       ||
        res.data?.data?.token  ||
        res.data?._data?.token ||
        (typeof res.data?._data === 'string' ? res.data._data : null) ||
        (typeof res.data?.data  === 'string' ? res.data.data  : null)
      if (token) {
        saveToken(token)
        router.push('/admin-panel')
      } else {
        setApiError('Login failed. No token received.')
      }
    } catch (err) {
      setApiError(err.response?.data?._message || err.response?.data?.message || 'Invalid email or password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      {apiError && (
        <p className="text-[11px] text-red-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{apiError}</p>
      )}
      <Field id="login-email" type="email" placeholder="Email Address" value={form.email} onChange={set('email')} error={errors.email} />
      <Field
        id="login-password"
        type={showPass ? 'text' : 'password'}
        placeholder="Password"
        value={form.password}
        onChange={set('password')}
        error={errors.password}
        suffix={<button type="button" onClick={() => setShowPass(v => !v)} aria-label="Toggle password"><EyeIcon open={showPass} /></button>}
      />

      <div className="flex justify-end -mt-1">
        <button
          type="button"
          onClick={() => { if (typeof window !== 'undefined') window.__adminSetMode?.('forgot') }}
          className="text-xs text-[#2b3d7e] hover:underline"
        >Forgot Password?</button>
      </div>

      <button
        id="login-submit"
        type="submit"
        disabled={loading}
        className="
          h-10 rounded-lg bg-[#2b3d7e] text-white text-sm font-semibold
          hover:bg-[#1e2d5a] active:scale-[0.98] transition-all duration-200
          shadow-md shadow-[#2b3d7e]/20
          disabled:opacity-60 disabled:cursor-not-allowed
          flex items-center justify-center gap-2
        "
      >
        {loading ? (
          <><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg> Logging in...</>
        ) : 'Login'}
      </button>

      <div className="flex items-center gap-2 my-1">
        <span className="flex-1 h-px bg-gray-200" />
        <span className="text-xs text-gray-400">Or</span>
        <span className="flex-1 h-px bg-gray-200" />
      </div>

      <SocialBar prefix="login" />
    </form>
  )
}

// ── Forgot Password form ──────────────────────────────────────────────────────
function ForgotPasswordForm({ onSuccess }) {
  const [email, setEmail]       = useState('')
  const [error, setError]       = useState('')
  const [apiError, setApiError] = useState('')
  const [loading, setLoading]   = useState(false)
  const [sent, setSent]         = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email.trim()) { setError('Email is required'); return }
    setError(''); setApiError(''); setLoading(true)
    try {
      await axios.post(`${AUTH_BASE}/forgot-password`, { email })
      setSent(true)
      setTimeout(() => onSuccess(email), 1800)  // auto-proceed to reset form
    } catch (err) {
      setApiError(err.response?.data?._message || err.response?.data?.message || 'Failed to send reset email.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      {apiError && (
        <p className="text-[11px] text-red-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{apiError}</p>
      )}
      {sent ? (
        <div className="flex flex-col items-center gap-2 py-4">
          <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0l-8 4-8-4"/>
            </svg>
          </div>
          <p className="text-sm font-semibold text-gray-700">Email sent!</p>
          <p className="text-xs text-gray-400 text-center">Check your inbox for the OTP / reset link. Redirecting…</p>
        </div>
      ) : (
        <>
          <p className="text-xs text-gray-500">Enter your registered email. We'll send you a password reset OTP.</p>
          <Field
            id="forgot-email"
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => { setEmail(e.target.value); if (error) setError('') }}
            error={error}
          />
          <button
            id="forgot-submit"
            type="submit"
            disabled={loading}
            className="h-10 rounded-lg bg-[#2b3d7e] text-white text-sm font-semibold hover:bg-[#1e2d5a] active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg> Sending…</>
            ) : 'Send Reset OTP'}
          </button>
        </>
      )}
    </form>
  )
}

// ── Reset Password form ───────────────────────────────────────────────────────
function ResetPasswordForm({ prefillEmail, onBackToLogin }) {
  const [showNew, setShowNew]       = useState(false)
  const [showConf, setShowConf]     = useState(false)
  const [form, setForm]             = useState({ email: prefillEmail || '', otp: '', newPassword: '', confirmPassword: '' })
  const [errors, setErrors]         = useState({})
  const [apiError, setApiError]     = useState('')
  const [loading, setLoading]       = useState(false)
  const [success, setSuccess]       = useState(false)

  const set = (k) => (e) => {
    setForm(p => ({ ...p, [k]: e.target.value }))
    if (errors[k]) setErrors(p => ({ ...p, [k]: '' }))
    if (apiError) setApiError('')
  }

  const validate = () => {
    const next = {}
    if (!form.email.trim())           next.email = 'Email is required'
    if (!form.otp.trim())             next.otp   = 'OTP is required'
    if (!form.newPassword.trim())     next.newPassword = 'New password is required'
    else if (form.newPassword.length < 6) next.newPassword = 'Minimum 6 characters'
    if (form.newPassword !== form.confirmPassword) next.confirmPassword = 'Passwords do not match'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true); setApiError('')
    try {
      await axios.post(`${AUTH_BASE}/reset-password`, {
        email:           form.email,
        otp:             form.otp,
        newPassword:     form.newPassword,
        confirmPassword: form.confirmPassword,
      })
      setSuccess(true)
      setTimeout(() => onBackToLogin(), 2000)
    } catch (err) {
      setApiError(err.response?.data?._message || err.response?.data?.message || 'Failed to reset password.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      {apiError && (
        <p className="text-[11px] text-red-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{apiError}</p>
      )}
      {success ? (
        <div className="flex flex-col items-center gap-2 py-4">
          <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </div>
          <p className="text-sm font-semibold text-gray-700">Password reset!</p>
          <p className="text-xs text-gray-400">Redirecting to login…</p>
        </div>
      ) : (
        <>
          <Field id="reset-email" type="email" placeholder="Email Address" value={form.email} onChange={set('email')} error={errors.email} />
          <Field id="reset-otp"   placeholder="Enter OTP from email"  value={form.otp}   onChange={set('otp')}   error={errors.otp}   />
          <Field
            id="reset-new"
            type={showNew ? 'text' : 'password'}
            placeholder="New Password"
            value={form.newPassword}
            onChange={set('newPassword')}
            error={errors.newPassword}
            suffix={<button type="button" onClick={() => setShowNew(v => !v)} aria-label="Toggle"><EyeIcon open={showNew} /></button>}
          />
          <Field
            id="reset-confirm"
            type={showConf ? 'text' : 'password'}
            placeholder="Confirm New Password"
            value={form.confirmPassword}
            onChange={set('confirmPassword')}
            error={errors.confirmPassword}
            suffix={<button type="button" onClick={() => setShowConf(v => !v)} aria-label="Toggle"><EyeIcon open={showConf} /></button>}
          />
          <button
            id="reset-submit"
            type="submit"
            disabled={loading}
            className="h-10 rounded-lg bg-[#2b3d7e] text-white text-sm font-semibold hover:bg-[#1e2d5a] active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg> Resetting…</>
            ) : 'Reset Password'}
          </button>
        </>
      )}
    </form>
  )
}

// ── Main component ────────────────────────────────────────────────────────────
export default function AdminAuth() {
  const [mode, setMode]           = useState('login')  // 'register' | 'login' | 'forgot' | 'reset'
  const [forgotEmail, setForgotEmail] = useState('')

  // Expose setMode globally so LoginForm's button can reach it
  if (typeof window !== 'undefined') window.__adminSetMode = setMode

  const isRegister = mode === 'register'
  const isForgot   = mode === 'forgot'
  const isReset    = mode === 'reset'
  const isAuth     = mode === 'register' || mode === 'login'

  // Left-panel copy per mode
  const leftTitle = isForgot || isReset
    ? 'Remember your password?'
    : (isRegister ? 'Already Having An Account?' : "Don't Have An Account?")
  const leftSub = isForgot
    ? 'We will send a reset OTP to your email'
    : isReset
    ? 'Enter the OTP from your email to set a new password'
    : (isRegister ? 'We Are Happy To Have You Back' : 'Join us and get started today')
  const leftBtnLabel = isForgot || isReset ? 'Back to Login' : (isRegister ? 'Login' : 'Register')
  const leftBtnAction = isForgot || isReset
    ? () => setMode('login')
    : () => setMode(isRegister ? 'login' : 'register')

  // Form title / subtitle per mode
  const formTitle = isForgot ? 'Forgot Password' : isReset ? 'Reset Password' : (isRegister ? 'Create Account' : 'Welcome Back')
  const formSub   = isForgot
    ? 'Enter your email to receive a reset OTP'
    : isReset
    ? 'Enter the OTP and your new password'
    : (isRegister ? 'Get started by creating your new account' : 'Sign in to continue to the admin panel')

  return (
    <div className="min-h-screen w-screen overflow-x-hidden bg-[#eef0f5] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden flex w-full max-w-[760px]"
           style={{ minHeight: '530px' }}>

        {/* ── Left panel ──────────────────────────────────────── */}
        <div className="hidden md:flex flex-col items-center justify-between w-[42%] shrink-0
                        bg-[#f7f8fc] border-r border-gray-100 py-8 px-5">
          <div className="flex-1 flex items-center justify-center w-full">
            <AuthIllustration />
          </div>
          <div className="text-center">
            <p className="text-sm font-semibold text-gray-700">{leftTitle}</p>
            <p className="text-xs text-gray-400 mt-1 mb-4">{leftSub}</p>
            <button
              id="auth-mode-toggle"
              onClick={leftBtnAction}
              className="px-8 py-2 rounded-lg border border-[#2b3d7e] text-[#2b3d7e] text-sm font-medium
                hover:bg-[#2b3d7e] hover:text-white transition-all duration-200 active:scale-95"
            >
              {leftBtnLabel}
            </button>
          </div>
        </div>

        {/* ── Right panel (form) ──────────────────────────────── */}
        <div className="flex-1">
          {/* Mobile tab bar — only for login/register */}
          {isAuth && (
            <div className="flex md:hidden justify-center gap-6 pt-6 px-6">
              {['register', 'login'].map((m) => (
                <button
                  key={m}
                  id={`mobile-tab-${m}`}
                  onClick={() => setMode(m)}
                  className={`text-sm font-semibold pb-1 border-b-2 capitalize transition-colors
                    ${mode === m ? 'border-[#2b3d7e] text-[#2b3d7e]' : 'border-transparent text-gray-400'}`}
                >
                  {m}
                </button>
              ))}
            </div>
          )}

          {/* Form area */}
          <div key={mode} className="animate-in fade-in slide-in-from-right-4 duration-300 px-8 py-8">
            {/* Back button for forgot/reset on mobile */}
            {(isForgot || isReset) && (
              <button
                type="button"
                onClick={() => setMode('login')}
                className="flex items-center gap-1 text-xs text-gray-400 hover:text-[#2b3d7e] mb-4 transition-colors"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M19 12H5M12 19l-7-7 7-7"/>
                </svg>
                Back to Login
              </button>
            )}

            <h1 className="text-2xl font-bold text-gray-800 mb-1">{formTitle}</h1>
            <p className="text-sm text-gray-500 mb-5">{formSub}</p>

            {mode === 'register' && <RegisterForm />}
            {mode === 'login'    && <LoginForm />}
            {mode === 'forgot'   && (
              <ForgotPasswordForm
                onSuccess={(email) => { setForgotEmail(email); setMode('reset') }}
              />
            )}
            {mode === 'reset' && (
              <ResetPasswordForm
                prefillEmail={forgotEmail}
                onBackToLogin={() => setMode('login')}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
