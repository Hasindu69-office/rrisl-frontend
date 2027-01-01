import type { Metadata } from 'next';
import PageHero from '../components/shared/PageHero';
import StaffDirectorySection from '../components/staff-directory/StaffDirectorySection';
import { getStaffDirectoryLabels } from '../components/staff-directory/staffDirectoryLabels';
import { mapStaffDirectoryPage, mapStaffGroups } from '../lib/staff-directory/pageData';
import { getStaffDirectoryPage, getStaffMembers, getStaffUnits } from '../lib/strapi';
import { getRequestLocale } from '@/app/lib/locale.server';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Staff Directory | RRISL',
  description:
    'Names, designations and contact numbers of staff at the Rubber Research Institute of Sri Lanka, by department.',
};

export default async function StaffDirectoryPage() {
  const locale = await getRequestLocale();
  const isTranslated = locale !== 'en';
  const [page, fallbackPage, members, units, localizedMembers, localizedUnits] = await Promise.all([
    getStaffDirectoryPage(locale),
    isTranslated ? getStaffDirectoryPage('en') : null,
    getStaffMembers('en'),
    getStaffUnits('en'),
    isTranslated ? getStaffMembers(locale) : [],
    isTranslated ? getStaffUnits(locale) : [],
  ]);
  const { hero, emptyMessage } = mapStaffDirectoryPage(page, fallbackPage);
  const labels = getStaffDirectoryLabels(locale);
  const groups = mapStaffGroups(members, units, localizedMembers, localizedUnits, labels.other);

  return (
    <div className="min-h-screen bg-white">
      <PageHero
        title={hero.title}
        breadcrumbItems={hero.breadcrumbItems}
        backgroundImage={hero.backgroundImage}
        backgroundImageAlt={hero.backgroundImageAlt}
        locale={locale}
      />
      <StaffDirectorySection groups={groups} labels={labels} emptyMessage={emptyMessage} />
    </div>
  );
}
