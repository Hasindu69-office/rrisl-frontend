import PageHero from '../components/shared/PageHero';
import SeniorManagementShowcaseSection from '../components/senior-management/SeniorManagementShowcaseSection';
import { mapSeniorManagementPageData } from '../lib/senior-management/pageData';
import { getRequestLocale } from '@/app/lib/locale.server';
import { getSeniorManagementMembers, getSeniorManagementPage } from '../lib/strapi';

export const revalidate = 60;

export default async function SeniorManagementPage() {
  const locale = await getRequestLocale();
  const [page, fallbackPage, members, fallbackMembers] = await Promise.all([
    getSeniorManagementPage(locale),
    locale !== 'en' ? getSeniorManagementPage('en') : Promise.resolve(null),
    getSeniorManagementMembers(locale),
    locale !== 'en' ? getSeniorManagementMembers('en') : Promise.resolve([]),
  ]);
  const viewModel = mapSeniorManagementPageData(
    page,
    fallbackPage,
    members,
    fallbackMembers
  );

  return (
    <div className="rrisl-senior-management-page min-h-screen bg-[#FFFFFF] pb-6 md:pb-40 lg:pb-44">
      <PageHero
        title={viewModel.hero.title}
        breadcrumbItems={viewModel.hero.breadcrumbItems}
        backgroundImage={viewModel.hero.backgroundImage}
        backgroundImageAlt={viewModel.hero.backgroundImageAlt}
        locale={locale}
      />
      <SeniorManagementShowcaseSection items={viewModel.items} />
    </div>
  );
}
