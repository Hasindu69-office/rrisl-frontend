/**
 * Utility functions for handling locale in URLs / cookies
 */

export const LOCALE_COOKIE_NAME = 'rrisl-locale';
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/**
 * Normalize locale values to the format expected by Strapi.
 * Example: `si-LK` -> `si`, `ta-LK` -> `ta`
 */
export function normalizeLocale(locale: string | null | undefined): string {
  if (!locale) return 'en';
  if (locale === 'en') return 'en';
  if (locale.startsWith('si')) return 'si';
  if (locale.startsWith('ta')) return 'ta';
  return locale;
}

/**
 * Read locale from the document cookie (client-side).
 */
export function getLocaleFromDocumentCookie(): string {
  if (typeof document === 'undefined') return 'en';

  const match = document.cookie.match(
    new RegExp(`(?:^|; )${LOCALE_COOKIE_NAME}=([^;]*)`)
  );
  return normalizeLocale(match?.[1] ? decodeURIComponent(match[1]) : null);
}

/**
 * Persist locale preference for subsequent navigations without `?locale=`.
 */
export function setLocaleCookie(locale: string): void {
  if (typeof document === 'undefined') return;

  const normalized = normalizeLocale(locale);
  document.cookie = `${LOCALE_COOKIE_NAME}=${encodeURIComponent(normalized)};path=/;max-age=${LOCALE_COOKIE_MAX_AGE};samesite=lax`;
}

/**
 * Client locale: explicit `?locale=` wins, otherwise the cookie.
 */
export function getClientLocale(
  searchParams?: { get(name: string): string | null } | null
): string {
  const fromQuery = searchParams?.get('locale');
  if (fromQuery) {
    return normalizeLocale(fromQuery);
  }

  return getLocaleFromDocumentCookie();
}

/**
 * Get current locale from URL search params (client-side), with cookie fallback.
 */
export function getCurrentLocaleFromUrl(): string {
  if (typeof window === 'undefined') return 'en';

  const params = new URLSearchParams(window.location.search);
  return getClientLocale(params);
}

/**
 * Add locale parameter to a URL
 * Preserves existing query parameters
 */
export function addLocaleToUrl(url: string, locale: string): string {
  const normalizedLocale = normalizeLocale(locale);

  // Don't add locale if it's already 'en' (default)
  if (normalizedLocale === 'en') {
    return url;
  }

  // Don't modify external URLs
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('//')) {
    return url;
  }

  // Handle relative URLs
  try {
    // Split URL into path and query string
    const [path, existingQuery] = url.split('?');
    const params = new URLSearchParams(existingQuery || '');
    params.set('locale', normalizedLocale);
    
    const queryString = params.toString();
    return queryString ? `${path}?${queryString}` : `${path}?locale=${normalizedLocale}`;
  } catch {
    // If parsing fails, manually append
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}locale=${normalizedLocale}`;
  }
}

/**
 * Get locale from URL search params (server-side)
 */
export function getLocaleFromSearchParams(searchParams: { locale?: string }): string {
  return normalizeLocale(searchParams.locale);
}

