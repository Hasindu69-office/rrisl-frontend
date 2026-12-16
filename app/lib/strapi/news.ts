import type { NewsAndBlogPage, NewsArticleEntity, NewsCategory } from '../types';
import {
  fetchStrapi,
  parseStrapiListPagination,
  unwrapCollection,
  unwrapSingleEntity,
  withLocaleFallback,
  type StrapiListResult,
} from './client';

export const NEWS_LIST_PAGE_SIZE_CAP = 100;

export type NewsArticlesQueryOptions = {
  locale?: string;
  page?: number;
  pageSize?: number;
  categorySlug?: string;
  featuredOnly?: boolean;
  popupOnly?: boolean;
  includeParagraph?: boolean;
  sort?: string;
};

export type NewsArticlesResult = StrapiListResult<NewsArticleEntity>;

function setLocale(params: URLSearchParams, locale: string) {
  if (locale && locale !== 'en') {
    params.set('locale', locale);
  }
}

function normalizePage(page?: number): number {
  const parsed = typeof page === 'number' && Number.isFinite(page) ? Math.floor(page) : 1;
  return Math.max(1, parsed);
}

function normalizePageSize(pageSize?: number, fallback = NEWS_LIST_PAGE_SIZE_CAP): number {
  const parsed =
    typeof pageSize === 'number' && Number.isFinite(pageSize) ? Math.floor(pageSize) : fallback;
  return Math.min(NEWS_LIST_PAGE_SIZE_CAP, Math.max(1, parsed));
}

function emptyNewsResult(page: number, pageSize: number): NewsArticlesResult {
  return {
    items: [],
    pagination: { page, pageSize, pageCount: 1, total: 0 },
  };
}

export function buildNewsAndBlogPageQuery(locale: string): string {
  const params = new URLSearchParams();

  setLocale(params, locale);
  params.set('populate[pagehero][populate][backgroundImage]', 'true');
  params.set('populate[pagehero][populate][Breadcrumb]', 'true');
  params.set('populate[ErrorMessage]', 'true');

  return params.toString();
}

export function buildNewsArticlesQuery(options: NewsArticlesQueryOptions = {}): string {
  const locale = options.locale || 'en';
  const page = normalizePage(options.page);
  const pageSize = normalizePageSize(options.pageSize);
  const includeParagraph = options.includeParagraph === true;
  const sort = options.sort || 'publishedAt:desc';
  const params = new URLSearchParams();

  setLocale(params, locale);
  params.set('populate[featuredImage]', 'true');
  params.set('populate[gallelryImages]', 'true');
  if (includeParagraph) {
    params.set('populate[paragraph]', 'true');
  }
  params.set('populate[news_categories]', 'true');
  params.set('sort[0]', sort);
  params.set('pagination[page]', String(page));
  params.set('pagination[pageSize]', String(pageSize));

  if (options.categorySlug && options.categorySlug !== 'all') {
    params.set('filters[news_categories][slug][$eq]', options.categorySlug);
  }

  if (options.featuredOnly) {
    params.set('filters[isFeatured][$eq]', 'true');
  }

  if (options.popupOnly) {
    params.set('filters[showAsPopup][$eq]', 'true');
  }

  return params.toString();
}

export function buildAllNewsArticlesQuery(locale: string): string {
  return buildNewsArticlesQuery({
    locale,
    page: 1,
    pageSize: NEWS_LIST_PAGE_SIZE_CAP,
    includeParagraph: false,
  });
}

export function buildNewsArticleBySlugQuery(slug: string, locale: string): string {
  const params = new URLSearchParams();

  setLocale(params, locale);
  params.set('filters[slug][$eq]', slug);
  params.set('populate[featuredImage]', 'true');
  params.set('populate[gallelryImages]', 'true');
  params.set('populate[paragraph]', 'true');
  params.set('populate[news_categories]', 'true');

  return params.toString();
}

export function buildNewsCategoriesQuery(locale: string): string {
  const params = new URLSearchParams();

  setLocale(params, locale);
  params.set('sort[0]', 'sortOrder:asc');

  return params.toString();
}

async function fetchNewsAndBlogPage(locale: string): Promise<NewsAndBlogPage | null> {
  const queryString = buildNewsAndBlogPageQuery(locale);
  const url = queryString ? `/api/news-and-blog-page?${queryString}` : '/api/news-and-blog-page';
  const response = await fetchStrapi<any>(url);
  return unwrapSingleEntity<NewsAndBlogPage>(response);
}

async function fetchNewsArticles(options: NewsArticlesQueryOptions): Promise<NewsArticlesResult> {
  const page = normalizePage(options.page);
  const pageSize = normalizePageSize(options.pageSize);
  const queryString = buildNewsArticlesQuery({ ...options, page, pageSize });
  const response = await fetchStrapi<any>(`/api/news?${queryString}`);
  const items = unwrapCollection<NewsArticleEntity>(response);

  return {
    items,
    pagination: parseStrapiListPagination(response, {
      page,
      pageSize,
      itemCount: items.length,
    }),
  };
}

async function fetchNewsArticleBySlug(slug: string, locale: string): Promise<NewsArticleEntity | null> {
  const queryString = buildNewsArticleBySlugQuery(slug, locale);
  const response = await fetchStrapi<any>(`/api/news?${queryString}`);
  return unwrapSingleEntity<NewsArticleEntity>(response);
}

async function fetchNewsCategories(locale: string): Promise<NewsCategory[]> {
  const queryString = buildNewsCategoriesQuery(locale);
  const response = await fetchStrapi<any>(`/api/news-categories?${queryString}`);
  return unwrapCollection<NewsCategory>(response);
}

export async function getNewsAndBlogPage(locale: string = 'en'): Promise<NewsAndBlogPage | null> {
  return withLocaleFallback({
    locale,
    label: 'news and blog page',
    fetcher: fetchNewsAndBlogPage,
    hasValue: (value) => value !== null,
    emptyValue: null,
  });
}

export async function getNewsArticles(
  options: NewsArticlesQueryOptions = {}
): Promise<NewsArticlesResult> {
  const locale = options.locale || 'en';
  const page = normalizePage(options.page);
  const pageSize = normalizePageSize(options.pageSize);

  return withLocaleFallback({
    locale,
    label: 'news articles',
    fetcher: (nextLocale) => fetchNewsArticles({ ...options, locale: nextLocale, page, pageSize }),
    hasValue: (value) => value.pagination.total > 0 || value.items.length > 0,
    emptyValue: emptyNewsResult(page, pageSize),
  });
}

export async function getAllNewsArticles(locale: string = 'en'): Promise<NewsArticleEntity[]> {
  const result = await getNewsArticles({
    locale,
    page: 1,
    pageSize: NEWS_LIST_PAGE_SIZE_CAP,
    includeParagraph: false,
  });
  return result.items;
}

export async function getNewsArticleBySlug(slug: string, locale: string = 'en'): Promise<NewsArticleEntity | null> {
  return withLocaleFallback({
    locale,
    label: `news article "${slug}"`,
    fetcher: (nextLocale) => fetchNewsArticleBySlug(slug, nextLocale),
    hasValue: (value) => value !== null,
    emptyValue: null,
  });
}

export async function getNewsCategories(locale: string = 'en'): Promise<NewsCategory[]> {
  return withLocaleFallback({
    locale,
    label: 'news categories',
    fetcher: fetchNewsCategories,
    hasValue: (value) => value.length > 0,
    emptyValue: [],
  });
}

export async function getPopupNewsArticle(
  locale: string = 'en'
): Promise<NewsArticleEntity | null> {
  const result = await getNewsArticles({
    locale,
    page: 1,
    pageSize: 1,
    popupOnly: true,
    includeParagraph: true,
    sort: 'publishedAt:desc',
  });

  return result.items[0] || null;
}
