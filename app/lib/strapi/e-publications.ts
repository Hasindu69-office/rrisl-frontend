import type { EPublicationsPage, Publication, PublicationCategory } from '../types';
import { fetchStrapi, unwrapCollection, unwrapSingleEntity, withLocaleFallback } from './client';

type PublicationCategoryRecord = Partial<PublicationCategory> & {
  id?: number;
  attributes?: Partial<PublicationCategory>;
  publication_category?: unknown;
};

type PublicationRecord = Partial<Publication> & {
  id?: number;
  attributes?: Partial<Publication>;
  publication_categories?: unknown;
  CoverImage?: unknown;
  PublicationDocument?: unknown;
  FlipbookContents?: unknown;
};

function normalizeRelation<T>(relation: unknown): T | null {
  if (!relation) {
    return null;
  }

  if (typeof relation === 'object' && relation !== null && 'data' in relation) {
    const data = (relation as { data?: unknown }).data;
    if (!data || Array.isArray(data)) {
      return null;
    }

    if (typeof data === 'object' && data !== null && 'attributes' in data) {
      return {
        ...(data as { attributes?: object }).attributes,
        id: (data as { id?: number }).id,
      } as T;
    }

    return data as T;
  }

  if (typeof relation === 'object' && relation !== null && 'attributes' in relation) {
    return {
      ...((relation as { attributes?: object }).attributes || {}),
      id: (relation as { id?: number }).id,
    } as T;
  }

  return relation as T;
}

function normalizeRelationCollection<T>(relation: unknown): T[] {
  if (!relation) {
    return [];
  }

  if (typeof relation === 'object' && relation !== null && 'data' in relation) {
    const data = (relation as { data?: unknown }).data;

    if (!Array.isArray(data)) {
      const singleItem = normalizeRelation<T>(relation);
      return singleItem ? [singleItem] : [];
    }

    return data
      .map((item) => normalizeRelation<T>(item))
      .filter((item): item is T => item !== null);
  }

  if (Array.isArray(relation)) {
    return relation
      .map((item) => normalizeRelation<T>(item))
      .filter((item): item is T => item !== null);
  }

  const singleItem = normalizeRelation<T>(relation);
  return singleItem ? [singleItem] : [];
}

function buildEPublicationsPageQuery(locale: string): string {
  const params = new URLSearchParams();

  if (locale && locale !== 'en') {
    params.set('locale', locale);
  }

  params.set('populate[pagehero][populate][backgroundImage]', 'true');
  params.set('populate[pagehero][populate][Breadcrumb]', 'true');
  params.set('populate[ErrorMessage]', 'true');

  return params.toString();
}

function buildPublicationCategoriesQuery(locale: string): string {
  const params = new URLSearchParams();

  if (locale && locale !== 'en') {
    params.set('locale', locale);
  }

  params.set('filters[IsActive][$eq]', 'true');
  params.set('sort[0]', 'DisplayOrder:asc');
  params.set('pagination[pageSize]', '100');
  params.set('populate[publication_category]', 'true');

  return params.toString();
}

function buildPublicationsQuery(locale: string): string {
  const params = new URLSearchParams();

  if (locale && locale !== 'en') {
    params.set('locale', locale);
  }

  params.set('filters[IsActive][$eq]', 'true');
  params.set('sort[0]', 'DisplayOrder:asc');
  params.set('pagination[pageSize]', '100');
  params.set('populate[publication_categories][populate][publication_category]', 'true');
  params.set('populate[CoverImage]', 'true');
  params.set('populate[PublicationDocument]', 'true');
  params.set('populate[FlipbookContents]', 'true');

  return params.toString();
}

export function buildPublicationBySlugQuery(slug: string, locale: string): string {
  const params = new URLSearchParams();

  if (locale && locale !== 'en') {
    params.set('locale', locale);
  }

  params.set('filters[slug][$eq]', slug);
  params.set('filters[IsActive][$eq]', 'true');
  params.set('pagination[pageSize]', '1');
  params.set('populate[publication_categories][populate][publication_category]', 'true');
  params.set('populate[CoverImage]', 'true');
  params.set('populate[PublicationDocument]', 'true');
  params.set('populate[FlipbookContents]', 'true');

  return params.toString();
}

function mapFlipbookContents(value: unknown): Publication['FlipbookContents'] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((entry, index) => {
      if (!entry || typeof entry !== 'object') {
        return null;
      }

      const item = entry as Record<string, unknown>;
      const title = typeof item.Title === 'string' ? item.Title.trim() : '';
      const startPage = Number(item.StartPage);

      if (!title || !Number.isFinite(startPage) || startPage < 1) {
        return null;
      }

      const endPage = Number(item.EndPage);
      const printedStart = Number(item.PrintedStartPage);
      const printedEnd = Number(item.PrintedEndPage);
      const displayOrder = Number(item.DisplayOrder);

      return {
        id: typeof item.id === 'number' ? item.id : undefined,
        Title: title,
        Authors: typeof item.Authors === 'string' ? item.Authors : null,
        StartPage: startPage,
        EndPage: Number.isFinite(endPage) && endPage >= 1 ? endPage : null,
        PrintedStartPage:
          Number.isFinite(printedStart) && printedStart >= 1 ? printedStart : null,
        PrintedEndPage: Number.isFinite(printedEnd) && printedEnd >= 1 ? printedEnd : null,
        DisplayOrder: Number.isFinite(displayOrder) && displayOrder >= 1 ? displayOrder : index + 1,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort((left, right) => left.DisplayOrder - right.DisplayOrder);
}

function mapPublicationRecord(item: PublicationRecord, locale: string): Publication {
  const attributes = item.attributes || item;
  const title = attributes.title || item.title || '';

  return {
    id: item.id || attributes.id || 0,
    documentId: item.documentId || attributes.documentId,
    title,
    slug: attributes.slug || item.slug || '',
    publication_categories: normalizeRelationCollection(
      attributes.publication_categories || item.publication_categories
    ),
    CoverImage: normalizeRelation(attributes.CoverImage || item.CoverImage),
    CoverImgAltText: attributes.CoverImgAltText || item.CoverImgAltText,
    PublicationDocument: normalizeRelation(attributes.PublicationDocument || item.PublicationDocument),
    FlipbookContents: mapFlipbookContents(attributes.FlipbookContents || item.FlipbookContents),
    DisplayOrder: attributes.DisplayOrder || item.DisplayOrder || 0,
    IsActive: attributes.IsActive ?? item.IsActive,
    createdAt: attributes.createdAt || item.createdAt,
    updatedAt: attributes.updatedAt || item.updatedAt,
    publishedAt: attributes.publishedAt || item.publishedAt,
    locale: attributes.locale || item.locale || locale,
  };
}

async function fetchEPublicationsPage(locale: string): Promise<EPublicationsPage | null> {
  const queryString = buildEPublicationsPageQuery(locale);
  const url = queryString ? `/api/e-publications-page?${queryString}` : '/api/e-publications-page';
  const response = await fetchStrapi<unknown>(url);
  return unwrapSingleEntity<EPublicationsPage>(response);
}

export async function getEPublicationsPage(locale: string = 'en'): Promise<EPublicationsPage | null> {
  return withLocaleFallback({
    locale,
    label: 'e-publications page',
    fetcher: fetchEPublicationsPage,
    hasValue: (value) => value !== null,
    emptyValue: null,
  });
}

async function fetchPublicationCategories(locale: string): Promise<PublicationCategory[]> {
  const queryString = buildPublicationCategoriesQuery(locale);
  const url = queryString
    ? `/api/publication-categories?${queryString}`
    : '/api/publication-categories';
  const response = await fetchStrapi<unknown>(url);
  const categories = unwrapCollection<PublicationCategoryRecord>(response);

  return categories.map((item) => {
    const attributes = item.attributes || item;

    return {
      id: item.id || attributes.id || 0,
      documentId: item.documentId || attributes.documentId,
      CategoryName: attributes.CategoryName || item.CategoryName || '',
      Slug: attributes.Slug || item.Slug,
      DisplayOrder: attributes.DisplayOrder || item.DisplayOrder || 0,
      IsActive: attributes.IsActive ?? item.IsActive,
      publication_category: normalizeRelation(attributes.publication_category || item.publication_category),
      createdAt: attributes.createdAt || item.createdAt,
      updatedAt: attributes.updatedAt || item.updatedAt,
      publishedAt: attributes.publishedAt || item.publishedAt,
      locale: attributes.locale || item.locale || locale,
    };
  });
}

export async function getPublicationCategories(locale: string = 'en'): Promise<PublicationCategory[]> {
  return withLocaleFallback({
    locale,
    label: 'publication categories',
    fetcher: fetchPublicationCategories,
    hasValue: (value) => value.length > 0,
    emptyValue: [],
  });
}

async function fetchPublications(locale: string): Promise<Publication[]> {
  const queryString = buildPublicationsQuery(locale);
  const url = queryString ? `/api/publications?${queryString}` : '/api/publications';
  const response = await fetchStrapi<unknown>(url);
  const publications = unwrapCollection<PublicationRecord>(response);

  return publications.map((item) => mapPublicationRecord(item, locale));
}

async function fetchPublicationBySlug(slug: string, locale: string): Promise<Publication | null> {
  const queryString = buildPublicationBySlugQuery(slug, locale);
  const response = await fetchStrapi<unknown>(`/api/publications?${queryString}`);
  const item = unwrapSingleEntity<PublicationRecord>(response);

  if (!item) {
    return null;
  }

  return mapPublicationRecord(item, locale);
}

export async function getPublications(locale: string = 'en'): Promise<Publication[]> {
  return withLocaleFallback({
    locale,
    label: 'publications',
    fetcher: fetchPublications,
    hasValue: (value) => value.length > 0,
    emptyValue: [],
  });
}

export async function getPublicationBySlug(
  slug: string,
  locale: string = 'en'
): Promise<Publication | null> {
  return withLocaleFallback({
    locale,
    label: `publication "${slug}"`,
    fetcher: (nextLocale) => fetchPublicationBySlug(slug, nextLocale),
    hasValue: (value) => value !== null,
    emptyValue: null,
  });
}

export {
  buildEPublicationsPageQuery,
  buildPublicationCategoriesQuery,
  buildPublicationsQuery,
};
