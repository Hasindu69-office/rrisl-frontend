import PageHero from '../components/shared/PageHero';
import VacancyListingsSection from '../components/vacancy/VacancyListingsSection';
import VacancySearchBar from '../components/vacancy/VacancySearchBar';
import {
  getVacancyPage,
  getVacancies,
  resolveVacancyContentLocale,
} from '../lib/strapi';
import {
  mapVacancyPageData,
  mapVacancyToListItem,
} from '../lib/vacancy/pageData';
import { getRequestLocale } from '@/app/lib/locale.server';

interface VacancyPageProps {
  searchParams: Promise<{ search?: string; page?: string }>;
}

export const revalidate = 60;

const VACANCIES_PER_PAGE = 4;
const SEARCH_EMPTY_STATE: Record<string, { title: string; description: string }> = {
  en: {
    title: 'No vacancies match your search.',
    description: 'Try another job title or clear the search to see all vacancies.',
  },
  si: {
    title: 'ඔබගේ සෙවීමට ගැළපෙන පුරප්පාඩු නොමැත.',
    description: 'වෙනත් රැකියා තනතුරක් සොයන්න හෝ සියලු පුරප්පාඩු බැලීමට සෙවීම ඉවත් කරන්න.',
  },
  ta: {
    title: 'உங்கள் தேடலுக்குப் பொருந்தும் காலிப் பணியிடங்கள் இல்லை.',
    description: 'வேறு பணிப் பெயரைத் தேடுங்கள் அல்லது எல்லா காலிப் பணியிடங்களையும் பார்க்க தேடலை நீக்குங்கள்.',
  },
};

export default async function VacancyPage({ searchParams }: VacancyPageProps) {
  const [locale, params] = await Promise.all([getRequestLocale(), searchParams]);
  const search = typeof params.search === 'string' ? params.search.trim().slice(0, 100) : '';
  const parsedPage = Number.parseInt(params.page || '1', 10);
  const currentPage = Number.isNaN(parsedPage) ? 1 : parsedPage;
  const [vacancyPage, fallbackPage, contentLocale] = await Promise.all([
    getVacancyPage(locale),
    locale === 'en' ? Promise.resolve(null) : getVacancyPage('en'),
    resolveVacancyContentLocale(locale),
  ]);
  const vacancyResponse = await getVacancies({
    search,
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
          search,
          locale: contentLocale,
          page: safeCurrentPage,
          pageSize: VACANCIES_PER_PAGE,
          state: 'open',
        });
  const jobs = finalVacancyResponse.items.map(mapVacancyToListItem);
  const emptyState = search ? SEARCH_EMPTY_STATE[locale] || SEARCH_EMPTY_STATE.en : pageData.emptyState;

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
          locale={locale}
          search={search}
        />
        <VacancyListingsSection
          currentPage={safeCurrentPage}
          emptyStateDescription={emptyState.description}
          emptyStateTitle={emptyState.title}
          jobs={jobs}
          jobDetailsLabel={pageData.labels.jobDetailsLabel}
          locale={locale}
          search={search}
          totalPages={Math.max(1, finalVacancyResponse.pagination.pageCount || 1)}
        />
      </div>
    </div>
  );
}
