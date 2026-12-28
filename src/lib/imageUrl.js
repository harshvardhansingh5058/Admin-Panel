/**
 * Resolve an image URL supporting both full Cloudinary URLs (https://...)
 * and legacy local filenames / /uploads/... paths combined with backend _baseUrl.
 */
export function resolveImageUrl(baseUrl, imagePath) {
  if (!imagePath || typeof imagePath !== 'string') return '';
  const trimmed = imagePath.trim();
  if (!trimmed) return '';
  if (/^(https?:\/\/|data:|blob:)/i.test(trimmed)) return trimmed;

  const trimmedBase = typeof baseUrl === 'string' ? baseUrl.trim() : '';
  if (trimmed.startsWith('/uploads/')) {
    const fallbackApi =
      process.env.NEXT_PUBLIC_USER_API_BASE ||
      process.env.NEXT_PUBLIC_ADMIN_API_BASE ||
      'http://localhost:8000';
    const candidate = /^https?:\/\//i.test(trimmedBase) ? trimmedBase : fallbackApi;
    try {
      return `${new URL(candidate).origin}${trimmed}`;
    } catch {
      // Fall through
    }
  }

  return `${trimmedBase}${trimmed}`;
}
