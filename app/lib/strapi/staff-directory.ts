import type { StaffDirectoryPage, StaffMember, StaffUnit } from '../types';
import {
  fetchStrapi,
  parseStrapiListPagination,
  unwrapCollection,
  unwrapSingleEntity,
  withLocaleFallback,
} from './client';

/** Strapi caps a single response at 100 entries (rest.maxLimit). */
const PAGE_SIZE = 100;

async function fetchStaffDirectoryPage(locale: string): Promise<StaffDirectoryPage | null> {
  const params = new URLSearchParams({
    locale,
    'populate[pagehero][populate][backgroundImage]': 'true',
    'populate[pagehero][populate][Breadcrumb]': 'true',
    'populate[emptymessage]': 'true',
  });

  return unwrapSingleEntity<StaffDirectoryPage>(
    await fetchStrapi<unknown>(`/api/staff-directory-page?${params}`)
  );
}

async function fetchAllPages<T>(path: string, query: Record<string, string>): Promise<T[]> {
  const items: T[] = [];
  let page = 1;
  let pageCount = 1;

  do {
    const params = new URLSearchParams({
      ...query,
      'pagination[page]': String(page),
      'pagination[pageSize]': String(PAGE_SIZE),
    });
    const response = await fetchStrapi<unknown>(`${path}?${params}`);
    const pageItems = unwrapCollection<T>(response);

    items.push(...pageItems);
    pageCount = parseStrapiListPagination(response, {
      page,
      pageSize: PAGE_SIZE,
      itemCount: pageItems.length,
    }).pageCount;
    page += 1;
  } while (page <= pageCount);

  return items;
}

export async function getStaffDirectoryPage(
  locale: string = 'en'
): Promise<StaffDirectoryPage | null> {
  return withLocaleFallback({
    locale,
    label: 'staff directory page',
    fetcher: fetchStaffDirectoryPage,
    hasValue: (value) => value !== null,
    emptyValue: null,
  });
}

/** Filled positions only; vacant posts stay in the CMS. */
export async function getStaffMembers(locale: string = 'en'): Promise<StaffMember[]> {
  return withLocaleFallback({
    locale,
    label: 'staff members',
    fetcher: (nextLocale) =>
      fetchAllPages<StaffMember>('/api/staff-members', {
        locale: nextLocale,
        'filters[positionstatus][$eq]': 'filled',
        'sort[0]': 'sortorder:asc',
        'sort[1]': 'documentId:asc',
        'populate[staffunit]': 'true',
      }),
    hasValue: (value) => value.length > 0,
    emptyValue: [],
  });
}

export async function getStaffUnits(locale: string = 'en'): Promise<StaffUnit[]> {
  return withLocaleFallback({
    locale,
    label: 'staff units',
    fetcher: (nextLocale) =>
      fetchAllPages<StaffUnit>('/api/staff-units', {
        locale: nextLocale,
        'sort[0]': 'sortorder:asc',
        'sort[1]': 'documentId:asc',
      }),
    hasValue: (value) => value.length > 0,
    emptyValue: [],
  });
}
