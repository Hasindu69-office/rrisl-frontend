import PageHero from '../components/shared/PageHero';
import LibraryAboutSection from '../components/library/LibraryAboutSection';
import LibraryArticleFeatureSection from '../components/library/LibraryArticleFeatureSection';
import LibraryLibrarianSection from '../components/library/LibraryLibrarianSection';
import LibraryServicesSection from '../components/library/LibraryServicesSection';
import { mapLibraryPageData } from '../lib/library/pageData';
import { normalizeLocale } from '../lib/locale';
import { fetchLibraryPageByLocale } from '../lib/strapi';

interface LibraryPageProps {
  searchParams: Promise<{ locale?: string }>;
}

export default async function LibraryPage({ searchParams }: LibraryPageProps) {
  const params = await searchParams;
  const locale = normalizeLocale(params.locale);
  const fallbackLocale = 'en';
  const shouldFetchFallback = locale !== fallbackLocale;

  const [localizedPage, fallbackPage] = await Promise.all([
    fetchLibraryPageByLocale(locale),
    shouldFetchFallback
      ? fetchLibraryPageByLocale(fallbackLocale)
      : Promise.resolve(null),
  ]);

  const pageData = mapLibraryPageData(
    localizedPage,
    fallbackPage || localizedPage
  );

  return (
    <div className="min-h-screen bg-[#F6F8F3]">
      <PageHero
        title={pageData.hero.title}
        breadcrumbItems={pageData.hero.breadcrumbItems}
        backgroundImage={pageData.hero.backgroundImage}
        backgroundImageAlt={pageData.hero.backgroundImageAlt}
        locale={locale}
      />

      <LibraryAboutSection
        about={pageData.about}
        activities={pageData.activities}
      />
      <LibraryLibrarianSection librarian={pageData.librarian} />
      <LibraryServicesSection services={pageData.services} />
      <LibraryArticleFeatureSection article={pageData.article} />
    </div>
  );
}
