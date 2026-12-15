import { addLocaleToUrl } from '@/app/lib/locale';
import { mapRubberPricePageData } from '@/app/lib/rubber-prices/pageData';
import type { RubberAuctionPrice, RubberPricePage } from '@/app/lib/types';

const RUBBER_PRICES_ROUTE = '/rubber-prices';
const MAX_WIDGET_ENTRIES = 3;

/**
 * Widget-only strings. These are not editable in Strapi (the rubber price page
 * single type has no fields for them), mirroring how other UI-only labels are
 * handled in the rubber prices mapper.
 */
const WIDGET_LABELS = {
  openWidget: 'Open auction prices widget',
  closeWidget: 'Close auction prices widget',
  viewAllPrices: 'View all auction prices',
  viewSheet: 'View auction sheet',
  chipTitle: 'Auction Prices',
} as const;

export interface HomeRubberPricesWidgetEntryViewModel {
  id: string;
  /** e.g. "02 Dec 2026" */
  compactDate: string;
  /** e.g. "02 December 2026" */
  displayDate: string;
  imageSrc: string;
  imageAlt: string;
}

export interface HomeRubberPricesWidgetViewModel {
  /** Chip + panel title — auction-focused, not the page hero title. */
  title: string;
  latestUpdateLabel: string;
  recentUpdatesLabel: string;
  auctionPriceLabel: string;
  openFullSheetLabel: string;
  viewSheetLabel: string;
  openWidgetLabel: string;
  closeWidgetLabel: string;
  closeViewerLabel: string;
  viewAllLabel: string;
  previousLabel: string;
  nextLabel: string;
  quickSwitchLabel: string;
  pageHref: string;
  /** Newest first. Always contains at least one entry. */
  entries: HomeRubberPricesWidgetEntryViewModel[];
}

function formatDate(date: string, month: 'short' | 'long'): string {
  const parsed = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month,
    year: 'numeric',
  }).format(parsed);
}

export function mapHomeRubberPricesWidget(
  localizedPage: RubberPricePage | null | undefined,
  fallbackPage: RubberPricePage | null | undefined,
  prices: RubberAuctionPrice[],
  locale: string
): HomeRubberPricesWidgetViewModel | null {
  const pageData = mapRubberPricePageData(localizedPage, fallbackPage, prices);

  if (!pageData.latestEntry) {
    return null;
  }

  const entries = pageData.entries.slice(0, MAX_WIDGET_ENTRIES).map(
    (entry): HomeRubberPricesWidgetEntryViewModel => ({
      id: entry.id,
      compactDate: formatDate(entry.date, 'short'),
      displayDate: formatDate(entry.date, 'long'),
      imageSrc: entry.imageSrc,
      imageAlt: entry.imageAlt,
    })
  );

  const { content } = pageData;

  return {
    title: content.auctionPriceLabel || WIDGET_LABELS.chipTitle,
    latestUpdateLabel: content.latestUpdateLabel,
    recentUpdatesLabel: content.recentUpdatesLabel,
    auctionPriceLabel: content.auctionPriceLabel,
    openFullSheetLabel: content.openFullSheetButtonLabel,
    viewSheetLabel: WIDGET_LABELS.viewSheet,
    openWidgetLabel: WIDGET_LABELS.openWidget,
    closeWidgetLabel: WIDGET_LABELS.closeWidget,
    closeViewerLabel: content.closeArchiveViewerLabel,
    viewAllLabel: WIDGET_LABELS.viewAllPrices,
    previousLabel: content.previousButtonLabel,
    nextLabel: content.nextButtonLabel,
    quickSwitchLabel: content.quickSwitchLabel,
    pageHref: addLocaleToUrl(RUBBER_PRICES_ROUTE, locale),
    entries,
  };
}
