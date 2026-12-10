import type { Publication, PublicationCategory } from '@/app/lib/types';

/** Category filter slugs where flipbook download must stay disabled. */
export const DOWNLOAD_RESTRICTED_CATEGORY_SLUGS = new Set([
  'handbooks-of-rubber',
  'advisory-circulars',
]);

function normalizeCategorySlug(value: string | null | undefined): string | null {
  const slug = value?.trim().toLowerCase();
  return slug || null;
}

/**
 * Returns false when the publication belongs to a download-restricted category,
 * including any ancestor category in the publication category tree.
 */
export function isPublicationDownloadAllowed(
  publication: Publication | null | undefined,
  categories: PublicationCategory[] = []
): boolean {
  if (!publication) {
    return true;
  }

  const categoryById = new Map(
    categories.filter((category) => category.id).map((category) => [category.id, category])
  );

  const collectAncestorSlugs = (categoryId: number): string[] => {
    const slugs: string[] = [];
    const seen = new Set<number>();
    let current = categoryById.get(categoryId);

    while (current && !seen.has(current.id)) {
      seen.add(current.id);

      const slug = normalizeCategorySlug(current.Slug);
      if (slug) {
        slugs.push(slug);
      }

      const parentId = current.publication_category?.id;
      current = parentId ? categoryById.get(parentId) : undefined;
    }

    return slugs;
  };

  for (const relation of publication.publication_categories || []) {
    if (!relation?.id) {
      continue;
    }

    const slugs = categoryById.has(relation.id)
      ? collectAncestorSlugs(relation.id)
      : [normalizeCategorySlug(relation.Slug)].filter((slug): slug is string => Boolean(slug));

    if (slugs.some((slug) => DOWNLOAD_RESTRICTED_CATEGORY_SLUGS.has(slug))) {
      return false;
    }
  }

  return true;
}
