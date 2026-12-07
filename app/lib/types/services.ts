import type { AboutPageBreadcrumbItem, SectionHeader } from './shared';
import type { StrapiImage } from './strapi';

export interface ServicesPageHero {
  id: number;
  PageTitle: string;
  backgroundImageAlt?: string | null;
  Breadcrumb?: AboutPageBreadcrumbItem[] | null;
  backgroundImage?: StrapiImage | null;
}

export interface ServicesPage {
  id: number;
  documentId?: string;
  createdAt?: string;
  updatedAt?: string;
  publishedAt?: string;
  locale?: string;
  pagehero?: ServicesPageHero | null;
  sectionheader?: SectionHeader | null;
  description?: string | null;
  ctatitle?: string | null;
  ctadescription?: string | null;
  ctabuttonlabel?: string | null;
  ctaurl?: string | null;
}
