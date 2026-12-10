import PageHero from '../../components/shared/PageHero';
import TrainingProgramsOverviewSection from '../../components/training-program/TrainingProgramsOverviewSection';
import { mapTrainingProgramPageData } from '../../lib/training-program/pageData';
import { getRequestLocale } from '@/app/lib/locale.server';
import { fetchTrainingProgramPageByLocale } from '../../lib/strapi';

export const revalidate = 60;

export default async function TrainingProgramPage() {
  const locale = await getRequestLocale();
  const fallbackLocale = 'en';
  const shouldFetchFallback = locale !== fallbackLocale;

  const [localizedPage, fallbackPage] = await Promise.all([
    fetchTrainingProgramPageByLocale(locale),
    shouldFetchFallback
      ? fetchTrainingProgramPageByLocale(fallbackLocale)
      : Promise.resolve(null),
  ]);

  const pageData = mapTrainingProgramPageData(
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

      <TrainingProgramsOverviewSection pageData={pageData} />
    </div>
  );
}
