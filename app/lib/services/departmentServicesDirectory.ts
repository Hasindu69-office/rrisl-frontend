import { addLocaleToUrl } from '@/app/lib/locale';
import type {
  DepartmentServiceDetail,
  DepartmentServiceGroup,
  DepartmentServiceSection,
  DepartmentSingleTypePage,
  DepartmentStructuredServiceItem,
} from '@/app/lib/types';

const CONTACT_DETAIL_LABEL = 'contact details';

export interface DepartmentServicesDirectoryGroupViewModel {
  key: string;
  title: string;
  description?: string;
  contact: string;
  href: string;
}

export interface DepartmentServicesDirectoryDepartmentViewModel {
  slug: string;
  name: string;
  href: string;
  groups: DepartmentServicesDirectoryGroupViewModel[];
  /** True when the department only has legacy service cards (no structured groups). */
  isLegacyOnly: boolean;
}

export interface DepartmentServicesDirectoryViewModel {
  departments: DepartmentServicesDirectoryDepartmentViewModel[];
}

function humanizeSlug(slug: string): string {
  return slug
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function sortByOrder<T extends { sortorder?: number | null }>(items: T[]): T[] {
  return [...items].sort((left, right) => {
    const leftOrder = typeof left.sortorder === 'number' ? left.sortorder : Number.MAX_SAFE_INTEGER;
    const rightOrder = typeof right.sortorder === 'number' ? right.sortorder : Number.MAX_SAFE_INTEGER;
    return leftOrder - rightOrder;
  });
}

function extractContactFromDetails(
  details: DepartmentServiceDetail[] | null | undefined
): string | undefined {
  if (!details?.length) {
    return undefined;
  }

  const contactDetail = sortByOrder(details).find(
    (detail) => detail.label?.trim().toLowerCase() === CONTACT_DETAIL_LABEL && detail.value?.trim()
  );

  return contactDetail?.value?.trim() || undefined;
}

function extractGroupContact(
  items: DepartmentStructuredServiceItem[] | null | undefined
): string | undefined {
  if (!items?.length) {
    return undefined;
  }

  for (const item of sortByOrder(items)) {
    const contact = extractContactFromDetails(item.details);
    if (contact) {
      return contact;
    }
  }

  return undefined;
}

function buildDepartmentServicesHref(
  slug: string,
  locale: string,
  serviceKey?: string
): string {
  const path = serviceKey
    ? `/departments/${slug}?service=${encodeURIComponent(serviceKey)}`
    : `/departments/${slug}`;

  return `${addLocaleToUrl(path, locale)}#services`;
}

function mapServiceGroupsForDirectory(
  section: DepartmentServiceSection | null | undefined,
  slug: string,
  locale: string
): DepartmentServicesDirectoryGroupViewModel[] {
  const groups = sortByOrder(section?.servicegroups || []).filter(
    (group): group is DepartmentServiceGroup => Boolean(group?.title?.trim())
  );

  return groups
    .map((group, index) => {
      const title = group.title!.trim();
      const key = group.servicekey?.trim() || slugify(title) || `service-group-${index}`;
      const contact = extractGroupContact(group.items);

      // Services without contact details are omitted from the directory.
      if (!contact) {
        return null;
      }

      return {
        key,
        title,
        description: group.description?.trim() || undefined,
        contact,
        href: buildDepartmentServicesHref(slug, locale, key),
      };
    })
    .filter(
      (group): group is DepartmentServicesDirectoryGroupViewModel => group !== null
    );
}

export function mapDepartmentServicesDirectory(
  entries: Array<{
    slug: string;
    page: DepartmentSingleTypePage | null | undefined;
    fallbackPage?: DepartmentSingleTypePage | null;
  }>,
  locale: string
): DepartmentServicesDirectoryViewModel {
  const departments = entries
    .map(({ slug, page, fallbackPage }) => {
      const isPresent =
        page?.servicesectionpresent ?? fallbackPage?.servicesectionpresent;

      if (isPresent !== true) {
        return null;
      }

      const section = page?.servicesection || fallbackPage?.servicesection || null;
      if (!section) {
        return null;
      }

      const groups = mapServiceGroupsForDirectory(section, slug, locale);

      if (groups.length === 0) {
        return null;
      }

      const name =
        page?.departmenttitle?.trim() ||
        fallbackPage?.departmenttitle?.trim() ||
        humanizeSlug(slug);

      return {
        slug,
        name,
        href: buildDepartmentServicesHref(slug, locale),
        groups,
        isLegacyOnly: false,
      } satisfies DepartmentServicesDirectoryDepartmentViewModel;
    })
    .filter(
      (department): department is DepartmentServicesDirectoryDepartmentViewModel =>
        department !== null
    );

  return { departments };
}
