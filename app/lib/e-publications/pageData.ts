import type { BreadcrumbItem } from '@/app/components/shared/Breadcrumb';
import type { PublicationCardItem } from '@/app/components/shared/PublicationCard';
import type { ELibraryFilterNode } from '@/app/components/e-library/ELibrarySection';
import { addLocaleToUrl } from '@/app/lib/locale';
import { getOptimizedImageUrl, getStrapiImageUrl } from '@/app/lib/strapi';
import type { EPublicationsPage, EPublicationsPageHero, Publication, PublicationCategory } from '@/app/lib/types';
import { isLibraryRootCategory, pickText, resolveCategoryFilterId } from './localeMerge';

export const E_LIBRARY_PUBLICATIONS_ROUTE = '/e-Library-Publications';

export interface EPublicationsHeroViewModel {
  title: string;
  breadcrumbItems: BreadcrumbItem[];
  backgroundImage?: string;
  backgroundImageAlt: string;
}

export interface EPublicationsEmptyState {
  title: string;
  description: string;
}

export interface EPublicationsPageViewModel {
  hero: EPublicationsHeroViewModel;
  itemLabel: string;
  filterLibraryLabel: string;
  resetButtonLabel: string;
  searchLibraryLabel: string;
  readMoreLabel: string;
  emptyState: EPublicationsEmptyState;
  filters: ELibraryFilterNode[];
}

const SHARED_BOOK_IMAGE = '/images/departments/recommendationBook.webp';

const E_PUBLICATIONS_FALLBACK: EPublicationsPageViewModel = {
  hero: {
    title: 'e-Library/Publications',
    breadcrumbItems: [
      { label: 'Home', href: '/' },
      { label: 'e-Library/Publications' },
    ],
    backgroundImage: '/images/aboutus_heroimg.jpg',
    backgroundImageAlt: 'e-Library/Publications background',
  },
  itemLabel: 'items',
  filterLibraryLabel: 'Filter Library',
  resetButtonLabel: 'Reset',
  searchLibraryLabel: 'Search Library',
  readMoreLabel: 'Read More',
  emptyState: {
    title: 'No publications found',
    description: 'Please check back later for upcoming publications and library resources.',
  },
  filters: [],
};

function mapBreadcrumbItems(hero: EPublicationsPageHero | null | undefined): BreadcrumbItem[] {
  return (
    hero?.Breadcrumb
      ?.filter((item) => item?.label?.trim())
      .map((item) => ({
        label: item.label,
        ...(item.href ? { href: item.href } : {}),
      })) || []
  );
}

function resolveBreadcrumbItems(
  hero: EPublicationsPageHero | null | undefined,
  fallbackHero: EPublicationsPageHero | null | undefined
): BreadcrumbItem[] {
  const items = mapBreadcrumbItems(hero);
  if (items.length > 0) {
    return items;
  }

  const fallbackItems = mapBreadcrumbItems(fallbackHero);
  return fallbackItems.length > 0 ? fallbackItems : E_PUBLICATIONS_FALLBACK.hero.breadcrumbItems;
}

function mapPublicationToCard(
  publication: Publication,
  locale: string = 'en'
): PublicationCardItem {
  const title = publication.title?.trim() || 'Untitled Publication';
  const slug = publication.slug?.trim() || '';
  const imageSrc =
    getOptimizedImageUrl(publication.CoverImage, 'medium') ||
    getOptimizedImageUrl(publication.CoverImage, 'small') ||
    getStrapiImageUrl(publication.CoverImage) ||
    SHARED_BOOK_IMAGE;
  const readerHref = slug
    ? addLocaleToUrl(`${E_LIBRARY_PUBLICATIONS_ROUTE}/${slug}`, locale)
    : '';

  return {
    id: String(publication.id || publication.documentId || slug || title),
    title,
    imageSrc,
    imageAlt:
      publication.CoverImgAltText ||
      publication.CoverImage?.alternativeText ||
      title,
    fallbackImageSrc: SHARED_BOOK_IMAGE,
    readMoreHref: readerHref,
    openInNewTab: false,
    readMoreAriaLabel: `Open flipbook reader for ${title}`,
  };
}

function mapHero(
  localizedPage: EPublicationsPage | null | undefined,
  fallbackPage: EPublicationsPage | null | undefined
): EPublicationsHeroViewModel {
  const hero = localizedPage?.pagehero || fallbackPage?.pagehero;
  const fallbackHero = fallbackPage?.pagehero;
  const image = hero?.backgroundImage || fallbackHero?.backgroundImage || null;

  return {
    title: pickText(hero?.PageTitle, fallbackHero?.PageTitle, E_PUBLICATIONS_FALLBACK.hero.title),
    breadcrumbItems: resolveBreadcrumbItems(hero, fallbackHero),
    backgroundImage:
      getOptimizedImageUrl(image, 'large') ||
      getOptimizedImageUrl(image, 'medium') ||
      getStrapiImageUrl(image) ||
      E_PUBLICATIONS_FALLBACK.hero.backgroundImage,
    backgroundImageAlt: pickText(
      hero?.backgroundImageAlt,
      fallbackHero?.backgroundImageAlt,
      image?.alternativeText,
      E_PUBLICATIONS_FALLBACK.hero.backgroundImageAlt
    ),
  };
}

function withoutLibraryRootCategories(
  nodes: ELibraryFilterNode[],
  libraryRootIds: Set<string>
): ELibraryFilterNode[] {
  const result: ELibraryFilterNode[] = [];

  for (const node of nodes) {
    // Remove the catch-all "The Library" / "Library" root and promote its children.
    if (libraryRootIds.has(node.id)) {
      result.push(...(node.children || []));
      continue;
    }

    result.push(node);
  }

  return result;
}

function buildCategoryTree(
  categories: PublicationCategory[],
  publications: Publication[],
  locale: string = 'en'
): ELibraryFilterNode[] {
  const categoryMap = new Map<number, ELibraryFilterNode>();
  const childrenByParent = new Map<number, ELibraryFilterNode[]>();
  const rootNodes: ELibraryFilterNode[] = [];
  const categoryIdByNodeId = new Map<string, number>();
  const libraryRootIds = new Set<string>();

  for (const category of categories) {
    if (!category.id || !category.CategoryName?.trim()) {
      continue;
    }

    const filterId = resolveCategoryFilterId(category);
    if (isLibraryRootCategory(category)) {
      libraryRootIds.add(filterId);
    }

    categoryMap.set(category.id, {
      id: filterId,
      label: category.CategoryName.trim(),
      publications: [],
      children: [],
    });
    categoryIdByNodeId.set(filterId, category.id);
  }

  for (const publication of publications) {
    const publicationCard = mapPublicationToCard(publication, locale);
    const categoryRelations = publication.publication_categories || [];

    for (const categoryRelation of categoryRelations) {
      const categoryId = categoryRelation?.id;
      if (!categoryId) {
        continue;
      }

      const categoryNode = categoryMap.get(categoryId);
      if (!categoryNode) {
        continue;
      }

      categoryNode.publications = [...(categoryNode.publications || []), publicationCard];
    }
  }

  for (const category of categories) {
    const node = categoryMap.get(category.id);
    if (!node) {
      continue;
    }

    const parentId = category.publication_category?.id;

    if (!parentId || !categoryMap.has(parentId)) {
      rootNodes.push(node);
      continue;
    }

    const siblings = childrenByParent.get(parentId) || [];
    siblings.push(node);
    childrenByParent.set(parentId, siblings);
  }

  const attachChildren = (nodes: ELibraryFilterNode[]): ELibraryFilterNode[] =>
    nodes.map((node): ELibraryFilterNode => {
      const numericId = categoryIdByNodeId.get(node.id);
      const childNodes = attachChildren(
        numericId ? childrenByParent.get(numericId) || [] : []
      );

      return {
        ...node,
        publications: node.publications || [],
        children: childNodes,
      };
    });

  return withoutLibraryRootCategories(attachChildren(rootNodes), libraryRootIds);
}

export function mapEPublicationsPageData(
  localizedPage: EPublicationsPage | null | undefined,
  fallbackPage: EPublicationsPage | null | undefined,
  categories: PublicationCategory[],
  publications: Publication[],
  locale: string = 'en'
): EPublicationsPageViewModel {
  return {
    hero: mapHero(localizedPage, fallbackPage),
    itemLabel:
      localizedPage?.LabelItems ||
      fallbackPage?.LabelItems ||
      E_PUBLICATIONS_FALLBACK.itemLabel,
    filterLibraryLabel:
      localizedPage?.LabelFilterLibrary ||
      fallbackPage?.LabelFilterLibrary ||
      E_PUBLICATIONS_FALLBACK.filterLibraryLabel,
    resetButtonLabel:
      localizedPage?.LabelResetButton ||
      fallbackPage?.LabelResetButton ||
      E_PUBLICATIONS_FALLBACK.resetButtonLabel,
    searchLibraryLabel:
      localizedPage?.LabelSearchLibrary ||
      fallbackPage?.LabelSearchLibrary ||
      E_PUBLICATIONS_FALLBACK.searchLibraryLabel,
    readMoreLabel:
      localizedPage?.LabelReadMore ||
      fallbackPage?.LabelReadMore ||
      E_PUBLICATIONS_FALLBACK.readMoreLabel,
    emptyState: {
      title:
        localizedPage?.ErrorMessage?.Title ||
        fallbackPage?.ErrorMessage?.Title ||
        localizedPage?.ErrorMessage?.title ||
        fallbackPage?.ErrorMessage?.title ||
        E_PUBLICATIONS_FALLBACK.emptyState.title,
      description:
        localizedPage?.ErrorMessage?.Description ||
        fallbackPage?.ErrorMessage?.Description ||
        localizedPage?.ErrorMessage?.description ||
        fallbackPage?.ErrorMessage?.description ||
        E_PUBLICATIONS_FALLBACK.emptyState.description,
    },
    filters: buildCategoryTree(categories, publications, locale),
  };
}
