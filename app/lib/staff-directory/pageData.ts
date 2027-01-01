import type { BreadcrumbItem } from '@/app/components/shared/Breadcrumb';
import { getOptimizedImageUrl, getStrapiImageUrl } from '@/app/lib/strapi';
import type { StaffDirectoryPage, StaffMember, StaffUnit } from '@/app/lib/types';

export interface StaffDirectoryEntry {
  id: string;
  name: string;
  designation: string;
  qualifications: string;
  phone: string;
}

export interface StaffDirectoryGroup {
  id: string;
  name: string;
  location: string;
  members: StaffDirectoryEntry[];
}

const FALLBACK_TITLE = 'Staff Directory';
const FALLBACK_BREADCRUMB: BreadcrumbItem[] = [
  { label: 'Home', href: '/' },
  { label: FALLBACK_TITLE },
];
const OTHER_GROUP_ID = 'other';

export function mapStaffDirectoryPage(page: StaffDirectoryPage | null, fallback: StaffDirectoryPage | null) {
  const hero = page?.pagehero || fallback?.pagehero;
  const image = hero?.backgroundImage || fallback?.pagehero?.backgroundImage || null;
  const message = page?.emptymessage || fallback?.emptymessage;
  const breadcrumbItems = (hero?.Breadcrumb ?? [])
    .filter((item) => item?.label)
    .map((item) => ({ label: item.label, ...(item.href ? { href: item.href } : {}) }));

  return {
    hero: {
      title: hero?.PageTitle || FALLBACK_TITLE,
      breadcrumbItems: breadcrumbItems.length > 0 ? breadcrumbItems : FALLBACK_BREADCRUMB,
      backgroundImage:
        getOptimizedImageUrl(image, 'large') ||
        getOptimizedImageUrl(image, 'medium') ||
        getStrapiImageUrl(image) ||
        '/images/aboutus_heroimg.jpg',
      backgroundImageAlt:
        hero?.backgroundImageAlt || image?.alternativeText || 'Staff directory background',
    },
    emptyMessage: {
      title: message?.Title || 'The staff directory is not available right now',
      description:
        message?.Description || 'Please check back later or contact the institute directly.',
    },
  };
}

/**
 * English entries decide who is listed, in which unit and order, and the phone number.
 * Translated text is laid over each entry, so a partly translated list hides nobody.
 */
export function mapStaffGroups(
  members: StaffMember[],
  units: StaffUnit[],
  localizedMembers: StaffMember[] = [],
  localizedUnits: StaffUnit[] = [],
  otherGroupName = 'Other'
): StaffDirectoryGroup[] {
  const memberTranslations = new Map(localizedMembers.map((item) => [item.documentId, item]));
  const unitTranslations = new Map(localizedUnits.map((item) => [item.documentId, item]));
  const groups = new Map<string, StaffDirectoryGroup>();

  for (const unit of units) {
    const translation = unitTranslations.get(unit.documentId);

    groups.set(unit.documentId, {
      id: unit.documentId,
      name: translation?.name || unit.name,
      location: translation?.location || unit.location || '',
      members: [],
    });
  }

  const other: StaffDirectoryGroup = {
    id: OTHER_GROUP_ID,
    name: otherGroupName,
    location: '',
    members: [],
  };

  for (const member of members) {
    const translation = memberTranslations.get(member.documentId);
    const name = (translation?.name || member.name || '').trim();

    if (!name) {
      continue;
    }

    const group = groups.get(member.staffunit?.documentId ?? '') ?? other;

    group.members.push({
      id: member.documentId,
      name,
      designation: translation?.designation || member.designation,
      qualifications: translation?.qualifications || member.qualifications || '',
      phone: member.contactnumber?.trim() || '',
    });
  }

  return [...groups.values(), other].filter((group) => group.members.length > 0);
}
