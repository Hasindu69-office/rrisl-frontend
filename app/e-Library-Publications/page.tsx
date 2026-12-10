import PageHero from '../components/shared/PageHero';
import ELibrarySection from '../components/e-library/ELibrarySection';
import { getRequestLocale } from '@/app/lib/locale.server';
import {
  getEPublicationsPage,
  getPublicationCategories,
  getPublications,
} from '../lib/strapi';
import { mapEPublicationsPageData } from '../lib/e-publications/pageData';

interface ELibraryPublicationsPageProps {
  searchParams: Promise<{ category?: string }>;
}

export const revalidate = 60;

export default async function ELibraryPublicationsPage({
  searchParams,
}: ELibraryPublicationsPageProps) {
  const [locale, params] = await Promise.all([getRequestLocale(), searchParams]);
  const category = params.category?.trim() || undefined;
  const [page, fallbackPage, categories, publications] = await Promise.all([
    getEPublicationsPage(locale),
    locale !== 'en' ? getEPublicationsPage('en') : Promise.resolve(null),
    getPublicationCategories(locale),
    getPublications(locale),
  ]);
  const pageData = mapEPublicationsPageData(
    page,
    fallbackPage,
    categories,
    publications,
    locale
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

      <ELibrarySection
        filters={pageData.filters}
        initialActiveFilterId={category}
        itemLabel={pageData.itemLabel}
        filterLibraryLabel={pageData.filterLibraryLabel}
        resetButtonLabel={pageData.resetButtonLabel}
        searchLibraryLabel={pageData.searchLibraryLabel}
        readMoreLabel={pageData.readMoreLabel}
        emptyState={pageData.emptyState}
      />
    </div>
  );
}
