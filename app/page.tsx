import { Suspense } from 'react';
import {
  getGlobalLayout,
  getHomePage,
  getMenuBySlug,
  getResearchManagersPage,
} from '@/app/lib/strapi';
import { mapAboutSection } from '@/app/lib/home/aboutSection';
import { extractDepartmentSlugsFromMenuItems } from '@/app/lib/home/currentResearchSection';
import { resolveHeroSlides } from '@/app/lib/home/hero';
import { mapIndustrySupportSection } from '@/app/lib/home/industrySupportSection';
import { mapHomeQuickLinksSection } from '@/app/lib/home/quickLinksSection';
import { resolveHomePageStats } from '@/app/lib/home/stats';
import { getRequestLocale } from '@/app/lib/locale.server';
import { mapResearchMegaMenuImages } from '@/app/lib/navigation/megaMenuImages';
import { mapResearchManagersMenuCopy } from '@/app/lib/navigation/researchManagersMenuCopy';
import HomeHeroWithHeader from './components/home/HomeHeroWithHeader';
import HomeNewsEventsBlock from './components/home/HomeNewsEventsBlock';
import HomeResearchBlock from './components/home/HomeResearchBlock';
import HomeResearchNetworkBlock from './components/home/HomeResearchNetworkBlock';
import HomeRubberPricesBlock from './components/home/HomeRubberPricesBlock';
import IndustrySupportSection from './components/home/IndustrySupportSection';
import HomeQuickLinksSection from './components/home/HomeQuickLinksSection';
import RubberAnnouncement from './components/home/RubberAnnouncement';
import type { HeaderCtaItem } from '@/app/lib/types';

export const revalidate = 60;

export default async function Home() {
  const locale = await getRequestLocale();

  const [
    homePage,
    fallbackHomePage,
    globalLayout,
    fallbackGlobalLayout,
    researchManagersPage,
    fallbackResearchManagersPage,
  ] = await Promise.all([
    getHomePage(locale),
    locale !== 'en' ? getHomePage('en') : Promise.resolve(null),
    getGlobalLayout(locale),
    locale !== 'en' ? getGlobalLayout('en') : Promise.resolve(null),
    getResearchManagersPage(locale),
    locale !== 'en' ? getResearchManagersPage('en') : Promise.resolve(null),
  ]);

  const effectiveHomePage = homePage?.hero
    ? homePage
    : fallbackHomePage;
  const heroSlides = resolveHeroSlides(homePage?.hero, fallbackHomePage?.hero);
  const heroStatistics = resolveHomePageStats(homePage?.stats, fallbackHomePage?.stats);

  if (!effectiveHomePage?.hero || heroSlides.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Welcome to RRISL
          </h1>
          <p className="text-lg text-gray-600">
            Content is loading...
          </p>
        </div>
      </div>
    );
  }

  const effectiveGlobalLayout = globalLayout || fallbackGlobalLayout;

  const [leftMenu, fallbackLeftMenu, rightMenu, fallbackRightMenu] = await Promise.all([
    effectiveGlobalLayout?.headerLeftMenuSlug
      ? getMenuBySlug(effectiveGlobalLayout.headerLeftMenuSlug, locale)
      : Promise.resolve(null),
    locale !== 'en' && fallbackGlobalLayout?.headerLeftMenuSlug
      ? getMenuBySlug(fallbackGlobalLayout.headerLeftMenuSlug, 'en')
      : Promise.resolve(null),
    effectiveGlobalLayout?.headerRightMenuSlug
      ? getMenuBySlug(effectiveGlobalLayout.headerRightMenuSlug, locale)
      : Promise.resolve(null),
    locale !== 'en' && fallbackGlobalLayout?.headerRightMenuSlug
      ? getMenuBySlug(fallbackGlobalLayout.headerRightMenuSlug, 'en')
      : Promise.resolve(null),
  ]);

  const leftMenuItems =
    leftMenu?.items && leftMenu.items.length > 0
      ? leftMenu.items
      : fallbackLeftMenu?.items || [];
  const researchMegaMenuImages = mapResearchMegaMenuImages(leftMenu, fallbackLeftMenu);
  const researchManagersMenuCopy = mapResearchManagersMenuCopy(
    researchManagersPage,
    fallbackResearchManagersPage,
  );
  const rightMenuFirstItem =
    rightMenu?.items && rightMenu.items.length > 0
      ? rightMenu.items[0]
      : fallbackRightMenu?.items?.[0];
  const headerCta: HeaderCtaItem | null =
    rightMenuFirstItem?.title?.trim() && rightMenuFirstItem?.url?.trim()
      ? {
          title: rightMenuFirstItem.title.trim(),
          url: rightMenuFirstItem.url.trim(),
          target: rightMenuFirstItem.target || '_self',
        }
      : null;
  const departmentSlugs = extractDepartmentSlugsFromMenuItems(leftMenuItems);

  const aboutSection = mapAboutSection(
    homePage?.aboutSection || fallbackHomePage?.aboutSection
  );
  const industrySupportSection = mapIndustrySupportSection(
    homePage?.industrysupportsection || fallbackHomePage?.industrysupportsection
  );
  const quickLinksSection = mapHomeQuickLinksSection(
    homePage?.quicklinkssection || fallbackHomePage?.quicklinkssection,
    locale
  );

  return (
    <div className="min-h-screen">
      {/* Combined Header and Hero Section */}
      <Suspense fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading...</p>
          </div>
        </div>
      }>
        <HomeHeroWithHeader
          heroes={heroSlides}
          statistics={heroStatistics}
          globalLayout={globalLayout}
          leftMenuItems={leftMenuItems}
          researchMegaMenuImages={researchMegaMenuImages}
          researchManagersMenuCopy={researchManagersMenuCopy}
          headerCta={headerCta}
        />
      </Suspense>

      {/* News & Events: events calendar + latest news slider */}
      <Suspense fallback={null}>
        <HomeNewsEventsBlock
          locale={locale}
          announcementLabel={aboutSection.announcementLabel}
          eventsSection={
            homePage?.eventsandprogramssection || fallbackHomePage?.eventsandprogramssection
          }
        />
      </Suspense>

      {/* Announcement Content Section */}
      <div className="mt-6">
        <RubberAnnouncement
          tagText={aboutSection.eyebrow}
          titlePart1={aboutSection.title}
          titlePart2={aboutSection.highlightedText}
          description={aboutSection.description}
          cta={aboutSection.cta}
        />
      </div>

      {/* Industry Support Section */}
      <IndustrySupportSection section={industrySupportSection} />

      {/* Research Section */}
      <Suspense fallback={null}>
        <HomeResearchBlock
          locale={locale}
          departmentSlugs={departmentSlugs}
          currentResearchSection={
            homePage?.currentresearchsection || fallbackHomePage?.currentresearchsection
          }
        />
      </Suspense>

      {/* Research Network Section */}
      <div className="mt-8 md:mt-16 lg:mt-[150px]">
        <Suspense fallback={null}>
          <HomeResearchNetworkBlock
            locale={locale}
            researchNetworkSection={
              homePage?.researchnetworksection || fallbackHomePage?.researchnetworksection
            }
          />
        </Suspense>
      </div>

      {/* Home Quick Links Section */}
      <div className="rrisl-home-quick-links mb-0 xl:mb-[210px]">
        <HomeQuickLinksSection section={quickLinksSection} />
      </div>

      {/* Floating Rubber Auction Prices Widget (fixed bottom-right) */}
      <Suspense fallback={null}>
        <HomeRubberPricesBlock locale={locale} />
      </Suspense>

    </div>
  );
}
