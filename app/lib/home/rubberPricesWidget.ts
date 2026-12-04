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
  openWidget: 'Open rubber prices widget',
  closeWidget: 'Close rubber prices widget',
  viewAllPrices: 'View all rubber prices',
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
  title: string;
  latestUpdateLabel: string;
  recentUpdatesLabel: string;
  auctionPriceLabel: string;
  openFullSheetLabel: string;
  openWidgetLabel: string;
  closeWidgetLabel: string;
  viewAllLabel: string;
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

  const { content, hero } = pageData;

  return {
    title: hero.title,
    latestUpdateLabel: content.latestUpdateLabel,
    recentUpdatesLabel: content.recentUpdatesLabel,
    auctionPriceLabel: content.auctionPriceLabel,
    openFullSheetLabel: content.openFullSheetButtonLabel,
    openWidgetLabel: WIDGET_LABELS.openWidget,
    closeWidgetLabel: WIDGET_LABELS.closeWidget,
    viewAllLabel: WIDGET_LABELS.viewAllPrices,
    pageHref: addLocaleToUrl(RUBBER_PRICES_ROUTE, locale),
    entries,
  };
}
