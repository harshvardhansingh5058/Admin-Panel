'use client'

export const DEFAULT_API_ERROR = 'Something went wrong, please try again'
export const IMAGE_VALIDATION_ERROR = 'Only JPG, PNG or WEBP images up to 5MB are allowed'
export const MAX_IMAGE_SIZE = 5 * 1024 * 1024 // 5MB
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']

/**
 * Check that a user-facing string is safe (not raw JSON or a JS stack trace).
 */
function isSafeMessage(msg) {
  if (typeof msg !== 'string') return false
  const trimmed = msg.trim()
  if (!trimmed) return false
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) return false
  if (/\n\s*at\s+/.test(trimmed)) return false
  if (/^Request failed with status code \d+$/i.test(trimmed)) return false
  if (/^Network Error$/i.test(trimmed)) return false
  return true
}

/**
 * Extract the payload object from an Axios error, Axios response, Fetch response data, or plain object.
 */
function extractData(errOrRes) {
  if (!errOrRes) return null
  if (errOrRes.response && errOrRes.response.data && typeof errOrRes.response.data === 'object') {
    return errOrRes.response.data
  }
  if (errOrRes.data && typeof errOrRes.data === 'object') {
    return errOrRes.data
  }
  if (typeof errOrRes === 'object') {
    return errOrRes
  }
  return null
}

/**
 * Takes a fetch response/data or error (Axios or Fetch) and returns the backend `_message`
 * if present, otherwise a friendly fallback. Never returns raw JSON or stack traces.
 */
export function getApiError(errOrRes, fallback = DEFAULT_API_ERROR) {
  if (!errOrRes) return fallback

  if (typeof errOrRes === 'string') {
    return isSafeMessage(errOrRes) ? errOrRes.trim() : fallback
  }

  const data = extractData(errOrRes)
  if (data) {
    if (isSafeMessage(data._message)) return data._message.trim()
    if (isSafeMessage(data.message)) return data.message.trim()
    if (isSafeMessage(data._error)) return data._error.trim()
  }

  return fallback
}

/**
 * Extract backend success `_message` if present, otherwise return the fallback message.
 */
export function getApiSuccess(res, fallback = 'Action completed successfully') {
  const data = extractData(res)
  if (data && isSafeMessage(data._message)) {
    return data._message.trim()
  }
  if (data && isSafeMessage(data.message)) {
    return data.message.trim()
  }
  return fallback
}

/**
 * Check whether an API response succeeded (`_status !== false`).
 */
export function isApiSuccess(res) {
  const data = extractData(res)
  if (data && typeof data._status === 'boolean') {
    return data._status
  }
  return true
}

/**
 * Extract per-field validation errors from backend `_error`.
 * Supports object maps (`{ name: "..." }`, `{ name: { message: "..." } }`),
 * Mongoose `{ errors: { name: { message: "..." } } }`,
 * and array shapes (`[{ path/field/param, msg/message }]`).
 */
export function getFieldErrors(errOrRes) {
  const data = extractData(errOrRes)
  const rawError = data?._error
  if (!rawError || typeof rawError === 'string') return {}

  const out = {}

  if (Array.isArray(rawError)) {
    rawError.forEach((item) => {
      if (!item || typeof item !== 'object') return
      const key = item.path || item.field || item.param || item.name
      const msg = item.msg || item.message
      if (key && isSafeMessage(msg)) {
        out[key] = msg.trim()
      }
    })
    return out
  }

  const source = rawError.errors && typeof rawError.errors === 'object' ? rawError.errors : rawError
  if (typeof source === 'object') {
    Object.entries(source).forEach(([key, val]) => {
      if (typeof val === 'string' && isSafeMessage(val)) {
        out[key] = val.trim()
      } else if (val && typeof val === 'object' && isSafeMessage(val.message)) {
        out[key] = val.message.trim()
      }
    })
  }

  return out
}

/**
 * Client-side validation for image uploads: JPG/JPEG/PNG/WEBP and <= 5MB.
 */
export function validateImageFile(file) {
  if (!file) {
    return { valid: false, error: IMAGE_VALIDATION_ERROR }
  }
  const type = (file.type || '').toLowerCase()
  const hasValidType = type
    ? ALLOWED_IMAGE_TYPES.includes(type)
    : /\.(jpe?g|png|webp)$/i.test(file.name || '')

  if (!hasValidType || file.size > MAX_IMAGE_SIZE) {
    return { valid: false, error: IMAGE_VALIDATION_ERROR }
  }

  return { valid: true, error: '' }
}

