/**
 * Resolve an image URL supporting both full Cloudinary URLs (https://...)
 * and legacy local filenames combined with backend _baseUrl.
 */
export function resolveImageUrl(baseUrl, imagePath) {
  if (!imagePath || typeof imagePath !== 'string') return '';
  const trimmed = imagePath.trim();
  if (!trimmed) return '';
  if (/^(https?:\/\/|data:|blob:)/i.test(trimmed)) return trimmed;
  return `${baseUrl || ''}${trimmed}`;
}
