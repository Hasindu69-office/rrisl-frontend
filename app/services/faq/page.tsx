import PageHero from '../../components/shared/PageHero';
import FaqIntroSection from '../../components/faq/FaqIntroSection';
import { mapFaqPageData } from '../../lib/faq/pageData';
import { getRequestLocale } from '@/app/lib/locale.server';
import { fetchFaqPageByLocale, fetchFaqsByLocale } from '../../lib/strapi';

export const revalidate = 60;

export default async function FaqPage() {
  const locale = await getRequestLocale();
  const fallbackLocale = 'en';
  const shouldFetchFallback = locale !== fallbackLocale;

  const [localizedPage, localizedFaqs, fallbackPage, fallbackFaqs] = await Promise.all([
    fetchFaqPageByLocale(locale),
    fetchFaqsByLocale(locale),
    shouldFetchFallback ? fetchFaqPageByLocale(fallbackLocale) : Promise.resolve(null),
    shouldFetchFallback ? fetchFaqsByLocale(fallbackLocale) : Promise.resolve([]),
  ]);

  const pageData = mapFaqPageData(localizedPage, fallbackPage || localizedPage, localizedFaqs, fallbackFaqs);

  return (
    <div className="min-h-screen bg-[#F6F8F3]">
      <PageHero
        title={pageData.hero.title}
        breadcrumbItems={pageData.hero.breadcrumbItems}
        backgroundImage={pageData.hero.backgroundImage}
        backgroundImageAlt={pageData.hero.backgroundImageAlt}
        locale={locale}
      />

      <FaqIntroSection section={pageData.section} items={pageData.items} />
    </div>
  );
}
