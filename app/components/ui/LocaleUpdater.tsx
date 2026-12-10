'use client';

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { getClientLocale } from '@/app/lib/locale';

/**
 * Maps locale codes to HTML lang attribute values
 */
function localeToLang(locale: string | null): string {
  if (!locale) return 'en';
  if (locale === 'en') return 'en';
  if (locale.startsWith('si')) return 'si';
  if (locale.startsWith('ta')) return 'ta';
  return 'en';
}

/**
 * Client component that updates the HTML lang attribute based on the current locale
 */
export default function LocaleUpdater() {
  const searchParams = useSearchParams();
  const locale = getClientLocale(searchParams);
  const lang = localeToLang(locale);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  return null;
}
