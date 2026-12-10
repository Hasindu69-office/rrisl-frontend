import type { EventCategory, EventEntity, EventPage } from '../types';
import {
  fetchStrapi,
  parseStrapiListPagination,
  unwrapCollection,
  unwrapSingleEntity,
  withLocaleFallback,
  type StrapiListResult,
} from './client';

export const EVENTS_LIST_PAGE_SIZE_CAP = 100;

export type EventsQueryOptions = {
  locale?: string;
  page?: number;
  pageSize?: number;
  categorySlug?: string;
  /** ISO date-time; when set, only events on/after this moment are returned. */
  upcomingFrom?: string;
  includeParagraph?: boolean;
  sort?: string;
};

export type EventsResult = StrapiListResult<EventEntity>;

function setLocale(params: URLSearchParams, locale: string) {
  if (locale && locale !== 'en') {
    params.set('locale', locale);
  }
}

function normalizePage(page?: number): number {
  const parsed = typeof page === 'number' && Number.isFinite(page) ? Math.floor(page) : 1;
  return Math.max(1, parsed);
}

function normalizePageSize(pageSize?: number, fallback = EVENTS_LIST_PAGE_SIZE_CAP): number {
  const parsed =
    typeof pageSize === 'number' && Number.isFinite(pageSize) ? Math.floor(pageSize) : fallback;
  return Math.min(EVENTS_LIST_PAGE_SIZE_CAP, Math.max(1, parsed));
}

function emptyEventsResult(page: number, pageSize: number): EventsResult {
  return {
    items: [],
    pagination: { page, pageSize, pageCount: 1, total: 0 },
  };
}

export function buildEventPageQuery(locale: string): string {
  const params = new URLSearchParams();

  setLocale(params, locale);
  params.set('populate[pagehero][populate][backgroundImage]', 'true');
  params.set('populate[pagehero][populate][Breadcrumb]', 'true');
  params.set('populate[sectionheader]', 'true');

  return params.toString();
}

export function buildEventsQuery(options: EventsQueryOptions = {}): string {
  const locale = options.locale || 'en';
  const page = normalizePage(options.page);
  const pageSize = normalizePageSize(options.pageSize);
  const includeParagraph = options.includeParagraph === true;
  const sort = options.sort || 'dateandtime:asc';
  const params = new URLSearchParams();

  setLocale(params, locale);
  params.set('populate[featuredImage]', 'true');
  if (includeParagraph) {
    params.set('populate[galleryimages]', 'true');
    params.set('populate[paragraph]', 'true');
  }
  params.set('populate[event_categories]', 'true');
  params.set('sort[0]', sort);
  params.set('pagination[page]', String(page));
  params.set('pagination[pageSize]', String(pageSize));

  if (options.categorySlug && options.categorySlug !== 'all') {
    params.set('filters[event_categories][slug][$eq]', options.categorySlug);
  }

  if (options.upcomingFrom) {
    params.set('filters[dateandtime][$gte]', options.upcomingFrom);
  }

  return params.toString();
}

export function buildAllEventsQuery(locale: string): string {
  return buildEventsQuery({
    locale,
    page: 1,
    pageSize: EVENTS_LIST_PAGE_SIZE_CAP,
    includeParagraph: false,
  });
}

export function buildEventBySlugQuery(slug: string, locale: string): string {
  const params = new URLSearchParams();

  setLocale(params, locale);
  params.set('filters[slug][$eq]', slug);
  params.set('populate[featuredImage]', 'true');
  params.set('populate[galleryimages]', 'true');
  params.set('populate[paragraph]', 'true');
  params.set('populate[event_categories]', 'true');

  return params.toString();
}

export function buildEventCategoriesQuery(locale: string): string {
  const params = new URLSearchParams();

  setLocale(params, locale);
  params.set('sort[0]', 'sortOrder:asc');

  return params.toString();
}

async function fetchEventPage(locale: string): Promise<EventPage | null> {
  const queryString = buildEventPageQuery(locale);
  const url = queryString ? `/api/event-page?${queryString}` : '/api/event-page';
  const response = await fetchStrapi<any>(url);
  return unwrapSingleEntity<EventPage>(response);
}

async function fetchEvents(options: EventsQueryOptions): Promise<EventsResult> {
  const page = normalizePage(options.page);
  const pageSize = normalizePageSize(options.pageSize);
  const queryString = buildEventsQuery({ ...options, page, pageSize });
  const response = await fetchStrapi<any>(`/api/events?${queryString}`);
  const items = unwrapCollection<EventEntity>(response);

  return {
    items,
    pagination: parseStrapiListPagination(response, {
      page,
      pageSize,
      itemCount: items.length,
    }),
  };
}

async function fetchEventBySlug(slug: string, locale: string): Promise<EventEntity | null> {
  const queryString = buildEventBySlugQuery(slug, locale);
  const response = await fetchStrapi<any>(`/api/events?${queryString}`);
  return unwrapSingleEntity<EventEntity>(response);
}

async function fetchEventCategories(locale: string): Promise<EventCategory[]> {
  const queryString = buildEventCategoriesQuery(locale);
  const response = await fetchStrapi<any>(`/api/event-categories?${queryString}`);
  return unwrapCollection<EventCategory>(response);
}

export async function getEventPage(locale: string = 'en'): Promise<EventPage | null> {
  return withLocaleFallback({
    locale,
    label: 'event page',
    fetcher: fetchEventPage,
    hasValue: (value) => value !== null,
    emptyValue: null,
  });
}

export async function getEvents(options: EventsQueryOptions = {}): Promise<EventsResult> {
  const locale = options.locale || 'en';
  const page = normalizePage(options.page);
  const pageSize = normalizePageSize(options.pageSize);

  return withLocaleFallback({
    locale,
    label: 'events',
    fetcher: (nextLocale) => fetchEvents({ ...options, locale: nextLocale, page, pageSize }),
    hasValue: (value) => value.pagination.total > 0 || value.items.length > 0,
    emptyValue: emptyEventsResult(page, pageSize),
  });
}

export async function getAllEvents(locale: string = 'en'): Promise<EventEntity[]> {
  const result = await getEvents({
    locale,
    page: 1,
    pageSize: EVENTS_LIST_PAGE_SIZE_CAP,
    includeParagraph: false,
  });
  return result.items;
}

export async function getEventBySlug(slug: string, locale: string = 'en'): Promise<EventEntity | null> {
  return withLocaleFallback({
    locale,
    label: `event "${slug}"`,
    fetcher: (nextLocale) => fetchEventBySlug(slug, nextLocale),
    hasValue: (value) => value !== null,
    emptyValue: null,
  });
}

export async function getEventCategories(locale: string = 'en'): Promise<EventCategory[]> {
  return withLocaleFallback({
    locale,
    label: 'event categories',
    fetcher: fetchEventCategories,
    hasValue: (value) => value.length > 0,
    emptyValue: [],
  });
}
