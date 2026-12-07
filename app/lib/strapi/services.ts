import type { ServicesPage } from '../types';
import { fetchStrapi, unwrapSingleEntity, withLocaleFallback } from './client';

function buildServicesPageQuery(locale: string): string {
  const params = new URLSearchParams();

  if (locale && locale !== 'en') {
    params.set('locale', locale);
  }

  params.set('populate[pagehero][populate][backgroundImage]', 'true');
  params.set('populate[pagehero][populate][Breadcrumb]', 'true');
  params.set('populate[sectionheader]', 'true');

  return params.toString();
}

export async function fetchServicesPageByLocale(locale: string): Promise<ServicesPage | null> {
  const queryString = buildServicesPageQuery(locale);
  const url = queryString ? `/api/services-page?${queryString}` : '/api/services-page';
  const response = await fetchStrapi<unknown>(url);

  return unwrapSingleEntity<ServicesPage>(response);
}

export async function getServicesPage(locale: string = 'en'): Promise<ServicesPage | null> {
  return withLocaleFallback({
    locale,
    label: 'services page',
    fetcher: fetchServicesPageByLocale,
    hasValue: (value) => value !== null,
    emptyValue: null,
  });
}

export { buildServicesPageQuery };
