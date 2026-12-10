import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import type { GlobalLayout, Menu, StrapiResponse } from '../types';
import { fetchStrapi, unwrapSingleEntity, withLocaleFallback } from './client';
import { buildQueryString } from './query';

const LAYOUT_REVALIDATE_SECONDS = 300;

async function fetchGlobalLayout(locale: string): Promise<GlobalLayout | null> {
  const queryString = buildQueryString({
    'populate[0]': 'logo',
    'populate[1]': 'favicon',
    locale,
  });

  const response = await fetchStrapi<StrapiResponse<GlobalLayout>>(
    `/api/global-layout?${queryString}`,
    {
      next: {
        revalidate: LAYOUT_REVALIDATE_SECONDS,
        tags: ['global-layout', `global-layout:${locale}`],
      },
    }
  );
  return unwrapSingleEntity<GlobalLayout>(response);
}

async function loadGlobalLayout(locale: string): Promise<GlobalLayout | null> {
  return withLocaleFallback({
    locale,
    label: 'global layout',
    fetcher: fetchGlobalLayout,
    hasValue: (value) => value !== null,
    emptyValue: null,
  });
}

export const getGlobalLayout = cache(async (locale: string = 'en'): Promise<GlobalLayout | null> => {
  return unstable_cache(
    () => loadGlobalLayout(locale),
    ['global-layout', locale],
    {
      revalidate: LAYOUT_REVALIDATE_SECONDS,
      tags: ['global-layout', `global-layout:${locale}`],
    }
  )();
});

async function fetchMenuBySlug(slug: string, locale: string): Promise<Menu | null> {
  const queryString = buildQueryString({
    'filters[slug][$eq]': slug,
    locale,
    'populate[0]': 'researchdepartmentbackgroundimg',
    'populate[1]': 'estateandsubstationbackgroundimg',
  });

  const response = await fetchStrapi<StrapiResponse<Menu>>(`/api/tree-menus/menu?${queryString}`, {
    next: {
      revalidate: LAYOUT_REVALIDATE_SECONDS,
      tags: ['menus', `menu:${slug}`, `menu:${slug}:${locale}`],
    },
  });
  return unwrapSingleEntity<Menu>(response);
}

async function loadMenuBySlug(slug: string, locale: string): Promise<Menu | null> {
  return withLocaleFallback({
    locale,
    label: `menu with slug "${slug}"`,
    fetcher: (nextLocale) => fetchMenuBySlug(slug, nextLocale),
    hasValue: (value) => value !== null,
    emptyValue: null,
  });
}

export const getMenuBySlug = cache(
  async (slug: string, locale: string = 'en'): Promise<Menu | null> => {
    return unstable_cache(
      () => loadMenuBySlug(slug, locale),
      ['menu', slug, locale],
      {
        revalidate: LAYOUT_REVALIDATE_SECONDS,
        tags: ['menus', `menu:${slug}`, `menu:${slug}:${locale}`],
      }
    )();
  }
);
