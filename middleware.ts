import { NextRequest, NextResponse } from 'next/server';
import { normalizeLocale } from '@/app/lib/locale';

const LOCALE_COOKIE = 'rrisl-locale';
const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export function middleware(request: NextRequest) {
  const queryLocale = request.nextUrl.searchParams.get('locale');
  const cookieLocale = request.cookies.get(LOCALE_COOKIE)?.value;

  // Explicit URL locale wins; otherwise keep the user's cookie preference.
  const locale = normalizeLocale(queryLocale ?? cookieLocale);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-rrisl-locale', locale);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  if (normalizeLocale(cookieLocale) !== locale) {
    response.cookies.set(LOCALE_COOKIE, locale, {
      path: '/',
      sameSite: 'lax',
      maxAge: LOCALE_COOKIE_MAX_AGE,
    });
  }

  return response;
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};
