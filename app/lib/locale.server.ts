import { cookies, headers } from 'next/headers';

import { normalizeLocale } from '@/app/lib/locale';

/**
 * Resolve the active locale for Server Components / Route Handlers.
 * Middleware sets `x-rrisl-locale` from `?locale=` (if present) or the locale cookie.
 */
export async function getRequestLocale(): Promise<string> {
  const headerStore = await headers();
  const headerLocale = headerStore.get('x-rrisl-locale');
  if (headerLocale) {
    return normalizeLocale(headerLocale);
  }

  const cookieStore = await cookies();
  return normalizeLocale(cookieStore.get('rrisl-locale')?.value);
}
