import { environment } from '../../environments/environment';

/** Relative backend paths (e.g. `Uploads/x.jpg`) get the backend origin. */
export function getThumbnailUrl(url?: string | null): string {
  if (!url) return 'https://via.placeholder.com/400x225?text=No+Thumbnail';
  if (url.startsWith('http')) return url;
  return `${environment.apiBaseUrl}/${url.replace(/^\/+/, '')}`;
}

/** Human-readable error message from an HttpErrorResponse-ish value. */
export function errorMessage(err: unknown): string {
  if (!err || typeof err !== 'object') return 'Something went wrong. Please try again.';
  const e = err as { error?: { message?: string; title?: string }; message?: string };
  if (typeof e.error === 'string' && e.error) return e.error;
  if (e.error?.message) return e.error.message;
  if (e.message) return e.message;
  return 'Something went wrong. Please try again.';
}

export function formatDate(value?: string | null): string {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? value : d.toLocaleDateString();
}
