import PageHero from '../components/shared/PageHero';
import ServicesSection from '../components/services/ServicesSection';
import { extractDepartmentSlugsFromMenuItems } from '../lib/home/currentResearchSection';
import { normalizeLocale } from '../lib/locale';
import { mapDepartmentServicesDirectory } from '../lib/services/departmentServicesDirectory';
import { mapServicesPageData } from '../lib/services/pageData';
import {
  fetchServicesPageByLocale,
  getDepartmentServicesSummary,
  getGlobalLayout,
  getMenuBySlug,
} from '../lib/strapi';

interface ServicesPageProps {
  searchParams: Promise<{ locale?: string }>;
}

export default async function ServicesPage({ searchParams }: ServicesPageProps) {
  const params = await searchParams;
  const locale = normalizeLocale(params.locale);
  const fallbackLocale = 'en';
  const shouldFetchFallback = locale !== fallbackLocale;

  const [localizedPage, fallbackPage, globalLayout, fallbackGlobalLayout] = await Promise.all([
    fetchServicesPageByLocale(locale),
    shouldFetchFallback ? fetchServicesPageByLocale(fallbackLocale) : Promise.resolve(null),
    getGlobalLayout(locale),
    shouldFetchFallback ? getGlobalLayout(fallbackLocale) : Promise.resolve(null),
  ]);

  const effectiveGlobalLayout = globalLayout || fallbackGlobalLayout;
  const [leftMenu, fallbackLeftMenu] = await Promise.all([
    effectiveGlobalLayout?.headerLeftMenuSlug
      ? getMenuBySlug(effectiveGlobalLayout.headerLeftMenuSlug, locale)
      : Promise.resolve(null),
    shouldFetchFallback && fallbackGlobalLayout?.headerLeftMenuSlug
      ? getMenuBySlug(fallbackGlobalLayout.headerLeftMenuSlug, fallbackLocale)
      : Promise.resolve(null),
  ]);

  const leftMenuItems =
    leftMenu?.items && leftMenu.items.length > 0
      ? leftMenu.items
      : fallbackLeftMenu?.items || [];
  const departmentSlugs = extractDepartmentSlugsFromMenuItems(leftMenuItems);

  const [departmentPages, fallbackDepartmentPages] = await Promise.all([
    Promise.all(departmentSlugs.map((slug) => getDepartmentServicesSummary(slug, locale))),
    shouldFetchFallback
      ? Promise.all(
          departmentSlugs.map((slug) => getDepartmentServicesSummary(slug, fallbackLocale))
        )
      : Promise.resolve(Array(departmentSlugs.length).fill(null)),
  ]);

  const directory = mapDepartmentServicesDirectory(
    departmentSlugs.map((slug, index) => ({
      slug,
      page: departmentPages[index],
      fallbackPage: fallbackDepartmentPages[index],
    })),
    locale
  );

  const pageData = mapServicesPageData(
    localizedPage,
    fallbackPage || localizedPage,
    directory,
    locale
  );

  return (
    <div className="min-h-screen bg-[#F6F8F3] pb-56 md:pb-64 lg:pb-72">
      <PageHero
        title={pageData.hero.title}
        breadcrumbItems={pageData.hero.breadcrumbItems}
        backgroundImage={pageData.hero.backgroundImage}
        backgroundImageAlt={pageData.hero.backgroundImageAlt}
        locale={locale}
      />

      <ServicesSection
        section={pageData.section}
        directory={pageData.directory}
        cta={pageData.cta}
      />
    </div>
  );
}
