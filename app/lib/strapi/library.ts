import type { LibraryPage } from '../types';
import { fetchStrapi, unwrapSingleEntity, withLocaleFallback } from './client';

function buildLibraryPageQuery(locale: string): string {
  const params = new URLSearchParams();

  if (locale && locale !== 'en') {
    params.set('locale', locale);
  }

  params.set('populate[pagehero][populate][backgroundImage]', 'true');
  params.set('populate[pagehero][populate][Breadcrumb]', 'true');
  params.set('populate[aboutsection]', 'true');
  params.set('populate[aboutparagraphs]', 'true');
  params.set('populate[activitiessection]', 'true');
  params.set('populate[activities]', 'true');
  params.set('populate[librariansection]', 'true');
  params.set('populate[librarian][populate][email]', 'true');
  params.set('populate[librarian][populate][paragraph]', 'true');
  params.set('populate[librarian][populate][portrait]', 'true');
  params.set('populate[servicessection]', 'true');
  params.set('populate[services][populate][requestform]', 'true');
  params.set('populate[articlefeature][populate][document]', 'true');

  return params.toString();
}

export async function fetchLibraryPageByLocale(
  locale: string
): Promise<LibraryPage | null> {
  const queryString = buildLibraryPageQuery(locale);
  const url = queryString
    ? `/api/library-page?${queryString}`
    : '/api/library-page';
  const response = await fetchStrapi<unknown>(url);

  return unwrapSingleEntity<LibraryPage>(response);
}

export async function getLibraryPage(
  locale: string = 'en'
): Promise<LibraryPage | null> {
  return withLocaleFallback({
    locale,
    label: 'library page',
    fetcher: fetchLibraryPageByLocale,
    hasValue: (value) => value !== null,
    emptyValue: null,
  });
}

export { buildLibraryPageQuery };
