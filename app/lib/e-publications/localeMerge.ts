import type { Publication, PublicationCategory } from '../types';

/**
 * The English catalog defines which e-Library entries exist and how they relate.
 * Translations only overlay display text, matched by Strapi `documentId`
 * (numeric `id` values differ per locale).
 */

const LIBRARY_ROOT_KEYS = new Set(['the-library', 'library']);

type Localizable = { documentId?: string };

export function pickText(...values: (string | null | undefined)[]): string {
  for (const value of values) {
    const text = value?.trim();
    if (text) {
      return text;
    }
  }

  return '';
}

export function slugifyCategoryKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function resolveCategoryFilterId(category: PublicationCategory): string {
  return (
    category.Slug?.trim() || slugifyCategoryKey(category.CategoryName || '') || String(category.id)
  );
}

/** The catch-all root is recognised by its canonical slug, so it also works once translated. */
export function isLibraryRootCategory(category: PublicationCategory): boolean {
  const label = (category.CategoryName || '').trim().toLowerCase();

  return (
    LIBRARY_ROOT_KEYS.has(resolveCategoryFilterId(category).toLowerCase()) ||
    label === 'the library' ||
    label === 'library'
  );
}

export function mergeCategoryTranslation(
  english: PublicationCategory,
  translation: PublicationCategory | undefined
): PublicationCategory {
  if (!translation) {
    return english;
  }

  return {
    ...english,
    // Pin before replacing the name, which may be the source of the filter id.
    Slug: resolveCategoryFilterId(english),
    CategoryName: pickText(translation.CategoryName, english.CategoryName),
  };
}

export function mergePublicationTranslation(
  english: Publication,
  translation: Publication | undefined
): Publication {
  if (!translation) {
    return english;
  }

  // `locale` describes the language of the displayed text.
  const title = pickText(translation.title);

  return {
    ...english,
    title: title || english.title,
    locale: title ? translation.locale : english.locale,
    // Fields shared across locales in the CMS: prefer English, backfill from the translation.
    CoverImage: english.CoverImage || translation.CoverImage || null,
    CoverImgAltText: english.CoverImgAltText || translation.CoverImgAltText,
    PublicationDocument: english.PublicationDocument || translation.PublicationDocument || null,
    FlipbookContents: english.FlipbookContents?.length
      ? english.FlipbookContents
      : translation.FlipbookContents || english.FlipbookContents,
  };
}

export function needsSharedFieldBackfill(english: Publication): boolean {
  return !english.CoverImage || !english.PublicationDocument || !english.CoverImgAltText;
}

export function mergeTranslations<T extends Localizable>(
  english: T[],
  translations: T[],
  merge: (base: T, translation: T) => T
): T[] {
  const byDocumentId = new Map<string, T>();
  for (const translation of translations) {
    if (translation.documentId) {
      byDocumentId.set(translation.documentId, translation);
    }
  }

  return english.map((item) => {
    const translation = item.documentId ? byDocumentId.get(item.documentId) : undefined;
    return translation ? merge(item, translation) : item;
  });
}
