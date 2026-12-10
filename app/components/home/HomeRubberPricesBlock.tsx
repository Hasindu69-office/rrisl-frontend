import { getLatestRubberAuctionPrices, getRubberPricePage } from '@/app/lib/strapi';
import { mapHomeRubberPricesWidget } from '@/app/lib/home/rubberPricesWidget';
import RubberPricesWidget from './RubberPricesWidget';

interface HomeRubberPricesBlockProps {
  locale: string;
}

export default async function HomeRubberPricesBlock({ locale }: HomeRubberPricesBlockProps) {
  const [rubberPricePage, fallbackRubberPricePage, latestRubberAuctionPrices] = await Promise.all([
    getRubberPricePage(locale),
    locale !== 'en' ? getRubberPricePage('en') : Promise.resolve(null),
    getLatestRubberAuctionPrices(6),
  ]);

  const widget = mapHomeRubberPricesWidget(
    rubberPricePage,
    fallbackRubberPricePage,
    latestRubberAuctionPrices,
    locale
  );

  return <RubberPricesWidget widget={widget} />;
}
