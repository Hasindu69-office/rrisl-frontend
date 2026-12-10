import { PDFDocument } from 'pdf-lib';
import type { FlipbookContentItem } from '@/app/lib/types/e-publications';

export interface ResolvedFlipbookSection {
  item: FlipbookContentItem;
  startPage: number;
  endPage: number;
}

function isValidStartPage(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 1;
}

function sortContents(
  contents: FlipbookContentItem[] | null | undefined
): FlipbookContentItem[] {
  if (!Array.isArray(contents) || contents.length === 0) {
    return [];
  }

  return [...contents]
    .filter((item) => item?.Title?.trim() && isValidStartPage(item.StartPage))
    .sort((left, right) => (left.DisplayOrder || 0) - (right.DisplayOrder || 0));
}

export function hasDownloadableFlipbookSections(
  contents: FlipbookContentItem[] | null | undefined
): boolean {
  return sortContents(contents).length > 0;
}

function buildResolvedSections(
  contents: FlipbookContentItem[] | null | undefined,
  pageCount: number
): ResolvedFlipbookSection[] {
  const items = sortContents(contents);
  if (items.length === 0) {
    return [];
  }

  const safePageCount =
    Number.isFinite(pageCount) && pageCount >= 1 ? Math.floor(pageCount) : Number.MAX_SAFE_INTEGER;

  return items.map((item, index) => {
    const startPage = Math.floor(item.StartPage);
    const nextStart = items[index + 1] ? Math.floor(items[index + 1].StartPage) : null;

    let endPage: number;
    if (isValidStartPage(item.EndPage) && item.EndPage >= startPage) {
      endPage = Math.floor(item.EndPage);
    } else if (nextStart !== null && nextStart > startPage) {
      endPage = nextStart - 1;
    } else {
      endPage = safePageCount;
    }

    return {
      item,
      startPage,
      endPage: Math.min(endPage, safePageCount),
    };
  });
}

function findSectionContainingPage(
  sections: ResolvedFlipbookSection[],
  page: number
): ResolvedFlipbookSection | null {
  if (!Number.isFinite(page) || page < 1) {
    return null;
  }

  return (
    sections.find((section) => page >= section.startPage && page <= section.endPage) || null
  );
}

/**
 * Resolves which TOC section contains `page`.
 * Missing EndPage falls back to next item StartPage - 1, else pageCount.
 */
export function resolveActiveFlipbookSection(
  contents: FlipbookContentItem[] | null | undefined,
  page: number,
  pageCount: number
): ResolvedFlipbookSection | null {
  return findSectionContainingPage(buildResolvedSections(contents, pageCount), page);
}

/**
 * Resolves the active TOC section for a visible flipbook spread.
 *
 * In double-page mode pdflip's `page` is only the left page. A TOC jump to an odd
 * StartPage often lands as the right page (e.g. 24–25), so left-only matching
 * wrongly picks the previous article. Prefer:
 * 1) a section whose StartPage is visible in the spread (TOC navigation),
 * 2) otherwise the section containing the rightmost visible page.
 */
export function resolveActiveFlipbookSectionFromPages(
  contents: FlipbookContentItem[] | null | undefined,
  visiblePages: number[] | null | undefined,
  fallbackPage: number,
  pageCount: number
): ResolvedFlipbookSection | null {
  const sections = buildResolvedSections(contents, pageCount);
  if (sections.length === 0) {
    return null;
  }

  const pages = (Array.isArray(visiblePages) ? visiblePages : [])
    .filter((page) => Number.isFinite(page) && page >= 1)
    .map((page) => Math.floor(page));

  if (pages.length === 0 && Number.isFinite(fallbackPage) && fallbackPage >= 1) {
    pages.push(Math.floor(fallbackPage));
  }

  if (pages.length === 0) {
    return null;
  }

  const uniquePages = [...new Set(pages)].sort((left, right) => left - right);
  const visibleStarts = new Set(uniquePages);

  // Prefer a section that begins on a currently visible page (typical TOC click).
  for (let index = sections.length - 1; index >= 0; index -= 1) {
    const section = sections[index];
    if (visibleStarts.has(section.startPage)) {
      return section;
    }
  }

  // Otherwise use the rightmost page so boundary spreads pick the newer article.
  for (let index = uniquePages.length - 1; index >= 0; index -= 1) {
    const match = findSectionContainingPage(sections, uniquePages[index]);
    if (match) {
      return match;
    }
  }

  return null;
}

function truncateFilenameSlug(value: string, maxLength: number): string {
  // Prefer grapheme-safe truncation so Sinhala clusters are not split mid-character.
  const Segmenter = (Intl as typeof Intl & {
    Segmenter?: new (
      locales?: string | string[],
      options?: { granularity?: 'grapheme' | 'word' | 'sentence' }
    ) => { segment: (input: string) => Iterable<{ segment: string }> };
  }).Segmenter;

  if (typeof Segmenter === 'function') {
    let result = '';
    for (const { segment } of new Segmenter(undefined, { granularity: 'grapheme' }).segment(
      value
    )) {
      if (result.length + segment.length > maxLength) {
        break;
      }
      result += segment;
    }
    return result;
  }

  return value.slice(0, maxLength);
}

export function slugifySectionFilename(title: string): string {
  // Keep Unicode letters, numbers, and marks (Sinhala/Tamil vowel signs, etc.).
  const slug = title
    .normalize('NFC')
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '-')
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, '-')
    .replace(/^-+|-+$/g, '');

  const truncated = truncateFilenameSlug(slug, 80).replace(/-+$/g, '');

  return truncated || 'section';
}

export async function extractPdfPageRange(
  pdfUrl: string,
  startPage: number,
  endPage: number
): Promise<Uint8Array> {
  if (!pdfUrl) {
    throw new Error('Publication document is unavailable.');
  }

  if (!Number.isFinite(startPage) || !Number.isFinite(endPage) || startPage < 1 || endPage < startPage) {
    throw new Error('Invalid section page range.');
  }

  const response = await fetch(pdfUrl);
  if (!response.ok) {
    throw new Error(`Failed to fetch PDF (${response.status}).`);
  }

  const sourceBytes = await response.arrayBuffer();
  const sourcePdf = await PDFDocument.load(sourceBytes, { ignoreEncryption: true });
  const totalPages = sourcePdf.getPageCount();

  if (totalPages < 1) {
    throw new Error('The PDF has no pages to download.');
  }

  const from = Math.min(Math.floor(startPage), totalPages);
  const to = Math.min(Math.floor(endPage), totalPages);

  if (from > to) {
    throw new Error('Section page range is outside this PDF.');
  }

  // pdf-lib uses 0-based page indexes.
  const pageIndexes = Array.from({ length: to - from + 1 }, (_, offset) => from - 1 + offset);
  const targetPdf = await PDFDocument.create();
  const copiedPages = await targetPdf.copyPages(sourcePdf, pageIndexes);
  copiedPages.forEach((page) => targetPdf.addPage(page));

  return targetPdf.save();
}

export function downloadPdfBytes(bytes: Uint8Array, filename: string): void {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy], { type: 'application/pdf' });
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename.endsWith('.pdf') ? filename : `${filename}.pdf`;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
}
