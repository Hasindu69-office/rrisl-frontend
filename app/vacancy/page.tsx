import PageHero from '../components/shared/PageHero';
import VacancyListingsSection from '../components/vacancy/VacancyListingsSection';
import VacancySearchBar from '../components/vacancy/VacancySearchBar';
import {
  getVacancyDepartments,
  getVacancyPage,
  getVacancies,
  resolveVacancyContentLocale,
} from '../lib/strapi';
import {
  mapVacancyCategories,
  mapVacancyPageData,
  mapVacancyToListItem,
} from '../lib/vacancy/pageData';
import { getRequestLocale } from '@/app/lib/locale.server';

interface VacancyPageProps {
  searchParams: Promise<{ category?: string; page?: string }>;
}

export const revalidate = 60;

const VACANCIES_PER_PAGE = 4;

export default async function VacancyPage({ searchParams }: VacancyPageProps) {
  const [locale, params] = await Promise.all([getRequestLocale(), searchParams]);
  const parsedPage = Number.parseInt(params.page || '1', 10);
  const currentPage = Number.isNaN(parsedPage) ? 1 : parsedPage;
  const [vacancyPage, fallbackPage, contentLocale] = await Promise.all([
    getVacancyPage(locale),
    locale === 'en' ? Promise.resolve(null) : getVacancyPage('en'),
    resolveVacancyContentLocale(locale),
  ]);
  const departments = await getVacancyDepartments(contentLocale);
  const categories = mapVacancyCategories(departments);
  const selectedCategory =
    params.category && categories.includes(params.category) ? params.category : undefined;
  const vacancyResponse = await getVacancies({
    category: selectedCategory,
    locale: contentLocale,
    page: currentPage,
    pageSize: VACANCIES_PER_PAGE,
    state: 'open',
  });
  const pageData = mapVacancyPageData(vacancyPage, fallbackPage);
  const totalPages = Math.max(1, vacancyResponse.pagination.pageCount || 1);
  const safeCurrentPage = Math.min(Math.max(currentPage, 1), totalPages);
  const finalVacancyResponse =
    safeCurrentPage === currentPage
      ? vacancyResponse
      : await getVacancies({
          category: selectedCategory,
          locale: contentLocale,
          page: safeCurrentPage,
          pageSize: VACANCIES_PER_PAGE,
          state: 'open',
        });
  const jobs = finalVacancyResponse.items.map(mapVacancyToListItem);

  return (
    <div className="min-h-screen bg-[#F6F8F3]">
      <PageHero
        title={pageData.hero.title}
        breadcrumbItems={pageData.hero.breadcrumbItems}
        backgroundImage={pageData.hero.backgroundImage}
        backgroundImageAlt={pageData.hero.backgroundImageAlt}
        locale={locale}
      />

      <div className="relative mb-48">
        <VacancySearchBar
          categories={categories}
          locale={locale}
          searchButtonLabel={pageData.labels.searchButtonLabel}
          searchCategoryLabel={pageData.labels.searchCategoryLabel}
          selectedCategory={selectedCategory}
        />
        <VacancyListingsSection
          currentPage={safeCurrentPage}
          emptyStateDescription={pageData.emptyState.description}
          emptyStateTitle={pageData.emptyState.title}
          jobs={jobs}
          jobDetailsLabel={pageData.labels.jobDetailsLabel}
          locale={locale}
          selectedCategory={selectedCategory}
          totalPages={Math.max(1, finalVacancyResponse.pagination.pageCount || 1)}
        />
      </div>
    </div>
  );
}
