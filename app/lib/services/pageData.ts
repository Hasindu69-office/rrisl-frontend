import type { BreadcrumbItem } from '@/app/components/shared/Breadcrumb';
import { addLocaleToUrl } from '@/app/lib/locale';
import { getOptimizedImageUrl, getStrapiImageUrl } from '@/app/lib/strapi';
import type { SectionHeader, ServicesPage } from '@/app/lib/types';
import type { DepartmentServicesDirectoryViewModel } from './departmentServicesDirectory';

export interface ServicesHeroViewModel {
  title: string;
  breadcrumbItems: BreadcrumbItem[];
  backgroundImage?: string;
  backgroundImageAlt: string;
}

export interface ServicesTitleViewModel {
  part1: string;
  part2: string;
  align: 'left' | 'center' | 'right';
}

export interface ServicesSectionViewModel {
  eyebrow: string;
  title: ServicesTitleViewModel;
  description: string;
}

export interface ServicesCtaViewModel {
  title: string;
  description: string;
  buttonLabel: string;
  url: string;
}

export interface ServicesPageViewModel {
  hero: ServicesHeroViewModel;
  section: ServicesSectionViewModel;
  directory: DepartmentServicesDirectoryViewModel;
  cta: ServicesCtaViewModel;
}

const SERVICES_PAGE_FALLBACK: Omit<ServicesPageViewModel, 'directory'> = {
  hero: {
    title: 'Services',
    breadcrumbItems: [
      { label: 'Home', href: '/' },
      { label: 'Services' },
    ],
    backgroundImage: '/images/aboutus_heroimg.jpg',
    backgroundImageAlt: 'Services background',
  },
  section: {
    eyebrow: 'Our Services',
    title: {
      part1: 'Research, Extension',
      part2: '& Analytical Services',
      align: 'left',
    },
    description:
      'All research and extension departments of RRISL provide advice on every aspect of rubber agronomy and technology to stakeholders. The Institute also supports academic programs of universities and other higher education institutions by supervising students, and contributes to human resource development programs of other organizations by training teachers and stakeholders. When analytical services are provided, a nominal fee is charged to cover basic costs.',
  },
  cta: {
    title: 'Need more information about a service?',
    description: 'Contact RRISL for service availability, guidance, and fee details.',
    buttonLabel: 'Contact Us',
    url: '/contact',
  },
};

function mapBreadcrumbItems(page: ServicesPage | null | undefined): BreadcrumbItem[] {
  const breadcrumbItems =
    page?.pagehero?.Breadcrumb
      ?.filter((item) => item?.label)
      .map((item) => ({
        label: item.label,
        ...(item.href ? { href: item.href } : {}),
      })) || [];

  return breadcrumbItems.length > 0
    ? breadcrumbItems
    : SERVICES_PAGE_FALLBACK.hero.breadcrumbItems;
}

function mapSectionTitle(
  header: SectionHeader | null | undefined,
  fallback: ServicesTitleViewModel
): ServicesTitleViewModel {
  return {
    part1: header?.title?.trim() || fallback.part1,
    part2: header?.hightlightedtext?.trim() || fallback.part2,
    align:
      header?.alignment === 'center' || header?.alignment === 'right'
        ? header.alignment
        : fallback.align,
  };
}

export function mapServicesPageData(
  localizedPage: ServicesPage | null | undefined,
  fallbackPage: ServicesPage | null | undefined,
  directory: DepartmentServicesDirectoryViewModel,
  locale: string
): ServicesPageViewModel {
  const hero = localizedPage?.pagehero || fallbackPage?.pagehero;
  const heroImage = hero?.backgroundImage || fallbackPage?.pagehero?.backgroundImage || null;
  const sectionHeader = localizedPage?.sectionheader || fallbackPage?.sectionheader;
  const ctaUrl =
    localizedPage?.ctaurl?.trim() || fallbackPage?.ctaurl?.trim() || SERVICES_PAGE_FALLBACK.cta.url;

  return {
    hero: {
      title: hero?.PageTitle || SERVICES_PAGE_FALLBACK.hero.title,
      breadcrumbItems: mapBreadcrumbItems(localizedPage || fallbackPage),
      backgroundImage:
        getOptimizedImageUrl(heroImage, 'large') ||
        getOptimizedImageUrl(heroImage, 'medium') ||
        getStrapiImageUrl(heroImage) ||
        SERVICES_PAGE_FALLBACK.hero.backgroundImage,
      backgroundImageAlt:
        hero?.backgroundImageAlt ||
        heroImage?.alternativeText ||
        SERVICES_PAGE_FALLBACK.hero.backgroundImageAlt,
    },
    section: {
      eyebrow: sectionHeader?.eyebrow?.trim() || SERVICES_PAGE_FALLBACK.section.eyebrow,
      title: mapSectionTitle(sectionHeader, SERVICES_PAGE_FALLBACK.section.title),
      description:
        localizedPage?.description?.trim() ||
        fallbackPage?.description?.trim() ||
        SERVICES_PAGE_FALLBACK.section.description,
    },
    directory,
    cta: {
      title:
        localizedPage?.ctatitle?.trim() ||
        fallbackPage?.ctatitle?.trim() ||
        SERVICES_PAGE_FALLBACK.cta.title,
      description:
        localizedPage?.ctadescription?.trim() ||
        fallbackPage?.ctadescription?.trim() ||
        SERVICES_PAGE_FALLBACK.cta.description,
      buttonLabel:
        localizedPage?.ctabuttonlabel?.trim() ||
        fallbackPage?.ctabuttonlabel?.trim() ||
        SERVICES_PAGE_FALLBACK.cta.buttonLabel,
      url: addLocaleToUrl(ctaUrl, locale),
    },
  };
}
