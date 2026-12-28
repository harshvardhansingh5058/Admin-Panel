'use client'
import { resolveImageUrl } from '@/lib/imageUrl';

import React, { useState, useEffect, useRef } from 'react'
import { adminApi as api, clearToken, initAuthHeader } from '@/lib/adminApi'
import { getApiError, getApiSuccess, getFieldErrors, isApiSuccess, validateImageFile } from '@/lib/apiError'
import { useRouter } from 'next/navigation'
import ThemeSwitcher from './shared/ThemeSwitcher'

// ── Helpers ───────────────────────────────────────────────────────────────────
function getInitials(name = '') {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'AD'
}

function InputField({ label, id, type = 'text', value, onChange, disabled, placeholder, error }) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-xs font-medium text-text-muted uppercase tracking-wide">{label}</label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        disabled={disabled}
        placeholder={placeholder || label}
        className={`h-9 px-3 rounded-lg border text-sm text-text-primary bg-input-bg placeholder:text-text-muted outline-none transition
          ${disabled ? 'bg-surface-muted text-text-muted cursor-not-allowed border-border/70' : 'border-border focus:border-primary focus:ring-2 focus:ring-primary/15'}
          ${error ? 'border-danger focus:border-danger focus:ring-danger/15' : ''}
        `}
      />
      {error && <p className="text-[11px] text-danger">{error}</p>}
    </div>
  )
}

function Section({ title, description, action, children }) {
  return (
    <div className="bg-surface rounded-xl border border-border shadow-xs overflow-hidden">
      <div className="px-6 py-4 border-b border-border flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-text-primary">{title}</h2>
          {description && <p className="text-xs text-text-muted mt-0.5">{description}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <div className="p-6">{children}</div>
    </div>
  )
}

function Toast({ msg, type }) {
  if (!msg) return null
  return (
    <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-medium animate-in slide-in-from-bottom-4 duration-300
      ${type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>
      {type === 'success' ? '✓' : '✕'} {msg}
    </div>
  )
}

// ── Main Component ─────────────────────────────────────────────────────────────
export default function AdminProfile() {
  const router = useRouter()
  const fileInputRef = useRef(null)

  const [loading, setLoading]       = useState(true)
  const [saving, setSaving]         = useState(false)
  const [pwdSaving, setPwdSaving]   = useState(false)
  const [toast, setToast]           = useState({ msg: '', type: 'success' })

  const [profile, setProfile] = useState({
    name: '', email: '', phone: '', alternatePhone: '',
    profileImage: '', address: '', city: '', state: '',
    country: '', pincode: '',
  })
  const [imgPreview, setImgPreview] = useState('')
  const [errors, setErrors]         = useState({})
  const [isEditing, setIsEditing]   = useState(false)   // profile locked by default
  const savedProfile                = React.useRef({})   // snapshot before edit
  const savedImgPreview             = React.useRef('')    // full URL snapshot for cancel

  const [pwd, setPwd] = useState({ current: '', newPwd: '', confirm: '' })
  const [pwdErrors, setPwdErrors] = useState({})
  const [showPwd, setShowPwd]     = useState({ current: false, newPwd: false, confirm: false })

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast({ msg: '', type: 'success' }), 3500)
  }

  // ── Fetch profile via GET /profile (axios adminApi — Bearer token auto-attached) ──
  useEffect(() => {
    initAuthHeader()   // restore token into axios defaults after page reload
    const loadProfile = async () => {
      try {
        const res = await api.get('/profile')
        // Same pattern as BrandsSection — _baseUrl from backend + image path
        const baseUrl = res.data?._baseUrl ?? ''
        const d = res.data?._data || res.data?.data || res.data
        setProfile({
          name:           d.name           || '',
          email:          d.email          || '',
          phone:          d.phone          || '',
          alternatePhone: d.alternatePhone || '',
          profileImage:   d.profileImage   || '',
          address:        d.address        || '',
          city:           d.city           || '',
          state:          d.state          || '',
          country:        d.country        || '',
          pincode:        d.pincode        || '',
        })
        // Save snapshot for Cancel
        savedProfile.current = {
          name:           d.name           || '',
          email:          d.email          || '',
          phone:          d.phone          || '',
          alternatePhone: d.alternatePhone || '',
          profileImage:   d.profileImage   || '',
          address:        d.address        || '',
          city:           d.city           || '',
          state:          d.state          || '',
          country:        d.country        || '',
          pincode:        d.pincode        || '',
        }
        // Build full image URL: resolveImageUrl(baseUrl, path)
        const fullImgUrl = d.profileImage ? resolveImageUrl(baseUrl, d.profileImage) : ''
        if (fullImgUrl) {
          setImgPreview(fullImgUrl)
          savedImgPreview.current = fullImgUrl   // save full URL for Cancel restore
        }
      } catch (err) {
        showToast(getApiError(err), 'error')
      } finally {
        setLoading(false)
      }
    }
    loadProfile()
  }, [])

  // ── Image select ─────────────────────────────────────────────────────────────
  const handleImageSelect = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const check = validateImageFile(file)
    if (!check.valid) {
      e.target.value = ''
      showToast(check.error, 'error')
      return
    }
    const reader = new FileReader()
    reader.onload = (ev) => setImgPreview(ev.target.result)
    reader.readAsDataURL(file)
    setProfile(p => ({ ...p, profileImage: file }))
  }

  // ── Update profile via PUT /profile (axios adminApi — Bearer token auto-attached) ──
  const validateProfile = () => {
    const next = {}
    if (!profile.name.trim())  next.name  = 'Name is required'
    if (!profile.email.trim()) next.email = 'Email is required'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSave = async () => {
    if (!validateProfile()) return
    setSaving(true)
    try {
      // Always send as FormData — multer on backend parses both text fields & image file
      const formData = new FormData()
      Object.entries(profile).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) formData.append(k, v)
      })

      const res = await api.put('/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })

      if (!isApiSuccess(res)) {
        const fieldErrs = getFieldErrors(res)
        if (Object.keys(fieldErrs).length > 0) setErrors(fieldErrs)
        else showToast(getApiError(res), 'error')
        return
      }

      // Sync state with server response — same pattern as BrandsSection
      const baseUrl = res.data?._baseUrl ?? ''
      const updated = res.data?._data || res.data?.data || res.data
      let fullImgUrl = savedImgPreview.current
      if (updated?.name) {
        setProfile(p => ({
          ...p,
          name:           updated.name           || p.name,
          phone:          updated.phone          || p.phone,
          alternatePhone: updated.alternatePhone || p.alternatePhone,
          profileImage:   updated.profileImage   || p.profileImage,
          address:        updated.address        || p.address,
          city:           updated.city           || p.city,
          state:          updated.state          || p.state,
          country:        updated.country        || p.country,
          pincode:        updated.pincode        || p.pincode,
        }))
        // resolveImageUrl(baseUrl, image) path — same as brands: resolveImageUrl(baseUrl, b.image)
        if (updated.profileImage) {
          fullImgUrl = updated.profileImage.startsWith('http')
            ? updated.profileImage
            : resolveImageUrl(baseUrl, updated.profileImage)
          setImgPreview(fullImgUrl)
          savedImgPreview.current = fullImgUrl   // update snapshot after save
        }
      }

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('admin-profile-updated', {
          detail: {
            name: updated?.name || profile.name,
            profileImage: fullImgUrl,
          },
        }))
      }

      showToast(getApiSuccess(res, 'Profile updated successfully!'))
      setIsEditing(false)   // lock fields after successful save
      // Update snapshot
      savedProfile.current = updated?.profileImage
        ? { ...profile, profileImage: updated.profileImage }
        : { ...profile }
    } catch (err) {
      const fieldErrs = getFieldErrors(err)
      if (Object.keys(fieldErrs).length > 0) setErrors(fieldErrs)
      else showToast(getApiError(err), 'error')
    } finally {
      setSaving(false)
    }
  }


const STRONG_PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d])\S{8,}$/

// ── Change password ───────────────────────────────────────────────────────────
  const validatePwd = () => {
    const next = {}
    if (!pwd.current.trim())      next.current = 'Current password is required'
    if (!pwd.newPwd.trim())       next.newPwd  = 'New password is required'
    else if (!STRONG_PASSWORD_REGEX.test(pwd.newPwd))
      next.newPwd = 'New password must be 8+ characters and include uppercase, lowercase, number and special character'
    if (pwd.newPwd !== pwd.confirm) next.confirm = 'Passwords do not match'
    setPwdErrors(next)
    return Object.keys(next).length === 0
  }

  const handleChangePwd = async () => {
    if (!validatePwd()) return
    setPwdSaving(true)
    try {
      const res = await api.put('/change-password', {
        currentPassword:  pwd.current,
        newPassword:      pwd.newPwd,
        confirmPassword:  pwd.confirm,
      })
      if (!isApiSuccess(res)) {
        const fieldErrs = getFieldErrors(res)
        if (fieldErrs.currentPassword && !fieldErrs.current) fieldErrs.current = fieldErrs.currentPassword
        if (fieldErrs.newPassword && !fieldErrs.newPwd) fieldErrs.newPwd = fieldErrs.newPassword
        if (fieldErrs.confirmPassword && !fieldErrs.confirm) fieldErrs.confirm = fieldErrs.confirmPassword
        if (Object.keys(fieldErrs).length > 0) setPwdErrors(fieldErrs)
        else showToast(getApiError(res), 'error')
        return
      }
      setPwd({ current: '', newPwd: '', confirm: '' })
      showToast(getApiSuccess(res, 'Password changed successfully!'))
    } catch (err) {
      const fieldErrs = getFieldErrors(err)
      if (fieldErrs.currentPassword && !fieldErrs.current) fieldErrs.current = fieldErrs.currentPassword
      if (fieldErrs.newPassword && !fieldErrs.newPwd) fieldErrs.newPwd = fieldErrs.newPassword
      if (fieldErrs.confirmPassword && !fieldErrs.confirm) fieldErrs.confirm = fieldErrs.confirmPassword
      if (Object.keys(fieldErrs).length > 0) setPwdErrors(fieldErrs)
      else showToast(getApiError(err), 'error')
    } finally {
      setPwdSaving(false)
    }
  }

  // ── Logout ────────────────────────────────────────────────────────────────────
  const handleLogout = () => {
    clearToken()
    router.replace('/auth')
  }

  // ── Cancel edit — restore snapshot ──────────────────────────────────────────
  const handleCancel = () => {
    setProfile({ ...savedProfile.current })
    // Restore full image URL from snapshot (not raw path)
    setImgPreview(savedImgPreview.current)
    setErrors({})
    setIsEditing(false)
  }

  const set = (k) => (e) => {
    setProfile(p => ({ ...p, [k]: e.target.value }))
    if (errors[k]) setErrors(p => ({ ...p, [k]: '' }))
  }

  // ── Loading skeleton ──────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="max-w-3xl mx-auto space-y-4 animate-pulse">
        {[80, 200, 260, 180].map((h, i) => (
          <div key={i} className="bg-surface rounded-xl border border-border" style={{ height: h }} />
        ))}
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5 pb-10">
      <Toast msg={toast.msg} type={toast.type} />

      {/* ── Header ── */}
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 rounded-xl p-6 flex items-center gap-5 text-white shadow-md">
        <div className="relative group">
          <div
            className={`w-20 h-20 rounded-full border-4 border-white/30 overflow-hidden bg-indigo-500 flex items-center justify-center shadow-lg ${isEditing ? 'cursor-pointer' : 'cursor-default'}`}
            onClick={() => isEditing && fileInputRef.current?.click()}
          >
            {imgPreview
              ? <img src={imgPreview} alt="avatar" className="w-full h-full object-cover" />
              : <span className="text-2xl font-bold text-white">{getInitials(profile.name)}</span>
            }
          </div>
          {isEditing && (
            <div
              className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/>
                <circle cx="12" cy="13" r="4"/>
              </svg>
            </div>
          )}
          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageSelect} disabled={!isEditing} />
        </div>

        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold truncate">{profile.name || 'Admin User'}</h1>
          <p className="text-indigo-200 text-sm truncate">{profile.email}</p>
          <span className="inline-flex items-center gap-1 mt-2 px-2.5 py-0.5 rounded-full bg-white/15 text-xs font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block"></span> Admin
          </span>
        </div>

        <button
          onClick={handleLogout}
          className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium transition"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>
          </svg>
          Logout
        </button>
      </div>

      {/* ── Personal Info ── */}
      <Section
        title="Personal Information"
        description="Update your name and contact details"
        action={
          !isEditing
            ? (
              <button
                id="edit-profile-btn"
                onClick={() => { savedProfile.current = { ...profile }; setIsEditing(true) }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 hover:bg-emerald-500/20 text-primary text-xs font-semibold transition"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                Edit Profile
              </button>
            ) : null
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <InputField label="Full Name"      id="p-name"  value={profile.name}           onChange={set('name')}  error={errors.name}  disabled={!isEditing} />
          <InputField label="Email Address"  id="p-email" type="email" value={profile.email} onChange={set('email')} disabled
            placeholder="Email cannot be changed" />
          <InputField label="Phone"          id="p-phone" type="tel" value={profile.phone}    onChange={set('phone')} error={errors.phone} disabled={!isEditing} />
          <InputField label="Alternate Phone" id="p-alt"  type="tel" value={profile.alternatePhone} onChange={set('alternatePhone')} error={errors.alternatePhone} disabled={!isEditing} />
        </div>
      </Section>

      {/* ── Address ── */}
      <Section title="Address Details" description="Your location and address information">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <InputField label="Address" id="p-addr" value={profile.address} onChange={set('address')} error={errors.address} disabled={!isEditing} />
          </div>
          <InputField label="City"     id="p-city"    value={profile.city}    onChange={set('city')}    error={errors.city}    disabled={!isEditing} />
          <InputField label="State"    id="p-state"   value={profile.state}   onChange={set('state')}   error={errors.state}   disabled={!isEditing} />
          <InputField label="Country"  id="p-country" value={profile.country} onChange={set('country')} error={errors.country} disabled={!isEditing} />
          <InputField label="Pincode"  id="p-pin"     value={profile.pincode} onChange={set('pincode')} error={errors.pincode} disabled={!isEditing} />
        </div>
      </Section>

      {/* ── Save / Cancel Buttons (only in edit mode) ── */}
      {isEditing && (
        <div className="flex justify-end gap-3">
          <button
            id="cancel-profile-btn"
            onClick={handleCancel}
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2 rounded-lg border border-border bg-surface hover:bg-surface-muted text-text-secondary text-sm font-semibold transition disabled:opacity-60 cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            Cancel
          </button>
          <button
            id="save-profile-btn"
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2 rounded-lg bg-primary hover:bg-emerald-700 text-primary-foreground text-sm font-semibold shadow-sm transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {saving ? (
              <><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg> Saving...</>
            ) : (
              <><svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg> Save Changes</>
            )}
          </button>
        </div>
      )}

      {/* ── Change Password ── */}
      <Section title="Change Password" description="Use a strong password with letters, numbers, and symbols">
        <div className="space-y-4">
          {[
            { key: 'current', label: 'Current Password', id: 'pwd-current' },
            { key: 'newPwd',  label: 'New Password',     id: 'pwd-new'     },
            { key: 'confirm', label: 'Confirm Password', id: 'pwd-confirm'  },
          ].map(({ key, label, id }) => (
            <div key={key} className="flex flex-col gap-1">
              <label htmlFor={id} className="text-xs font-medium text-text-muted uppercase tracking-wide">{label}</label>
              <div className="relative">
                <input
                  id={id}
                  type={showPwd[key] ? 'text' : 'password'}
                  value={pwd[key]}
                  onChange={e => { setPwd(p => ({ ...p, [key]: e.target.value })); if (pwdErrors[key]) setPwdErrors(p => ({ ...p, [key]: '' })) }}
                  placeholder={label}
                  className={`w-full h-9 px-3 pr-10 rounded-lg border text-sm text-text-primary bg-input-bg placeholder:text-text-muted outline-none transition
                    ${pwdErrors[key] ? 'border-danger focus:ring-danger/15' : 'border-border focus:border-primary focus:ring-2 focus:ring-primary/15'}`}
                />
                <button type="button" onClick={() => setShowPwd(p => ({ ...p, [key]: !p[key] }))}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary transition">
                  {showPwd[key]
                    ? <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
                    : <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                  }
                </button>
              </div>
              {pwdErrors[key] && <p className="text-[11px] text-danger">{pwdErrors[key]}</p>}
            </div>
          ))}

          <div className="flex justify-end pt-1">
            <button
              onClick={handleChangePwd}
              disabled={pwdSaving}
              className="flex items-center gap-2 px-5 py-2 rounded-lg bg-primary hover:bg-emerald-700 text-primary-foreground text-sm font-semibold shadow-sm transition disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              {pwdSaving ? (
                <><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg> Updating...</>
              ) : (
                <><svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg> Update Password</>
              )}
            </button>
          </div>
        </div>
      </Section>

      {/* ── Appearance ── */}
      <Section title="Appearance" description="Choose how the admin panel looks across light and dark modes">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-text-primary">Theme Mode</p>
            <p className="text-xs text-text-muted mt-0.5">Select Light, Dark, or match your system preference</p>
          </div>
          <ThemeSwitcher showLabels />
        </div>
      </Section>
    </div>
  )
}
