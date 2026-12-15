import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import type { Footer } from '../types';
import { fetchStrapi, unwrapSingleEntity, withLocaleFallback } from './client';

const FOOTER_REVALIDATE_SECONDS = 300;

function buildFooterQuery(locale: string): string {
  const params = new URLSearchParams();

  if (locale && locale !== 'en') {
    params.set('locale', locale);
  }

  params.set('populate[FooterLogo]', 'true');
  params.set('populate[FooterBackgroundImage]', 'true');
  params.set('populate[TopicandLinks][populate][Links]', 'true');
  params.set('populate[ContactInfo][populate][PhoneNumber]', 'true');
  params.set('populate[ForInformation][populate][Items]', 'true');
  params.set('populate[SocialLinks][populate][Icon]', 'true');

  return params.toString();
}

async function fetchFooter(locale: string): Promise<Footer | null> {
  const queryString = buildFooterQuery(locale);
  const url = queryString ? `/api/footer?${queryString}` : '/api/footer';
  const response = await fetchStrapi<unknown>(url, {
    next: {
      revalidate: FOOTER_REVALIDATE_SECONDS,
      tags: ['footer', `footer:${locale}`],
    },
  });

  return unwrapSingleEntity<Footer>(response);
}

async function loadFooter(locale: string): Promise<Footer | null> {
  return withLocaleFallback({
    locale,
    label: 'footer',
    fetcher: fetchFooter,
    hasValue: (value) => value !== null,
    emptyValue: null,
  });
}

export const getFooter = cache(async (locale: string = 'en'): Promise<Footer | null> => {
  return unstable_cache(
    () => loadFooter(locale),
    ['footer', locale],
    {
      revalidate: FOOTER_REVALIDATE_SECONDS,
      tags: ['footer', `footer:${locale}`],
    }
  )();
});

export { buildFooterQuery };
