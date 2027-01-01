import type { AboutPageBreadcrumbItem, ErrorMessageContent } from './shared';
import type { StrapiImage } from './strapi';

export interface StaffDirectoryPageHero {
  id: number;
  PageTitle?: string | null;
  backgroundImageAlt?: string | null;
  Breadcrumb?: AboutPageBreadcrumbItem[] | null;
  backgroundImage?: StrapiImage | null;
}

export interface StaffDirectoryPage {
  id: number;
  documentId?: string;
  locale?: string;
  pagehero?: StaffDirectoryPageHero | null;
  emptymessage?: ErrorMessageContent | null;
}

export interface StaffUnit {
  id: number;
  documentId: string;
  locale?: string;
  name: string;
  location?: string | null;
  sortorder?: number | null;
}

export interface StaffMember {
  id: number;
  documentId: string;
  locale?: string;
  name?: string | null;
  designation: string;
  qualifications?: string | null;
  contactnumber?: string | null;
  positionstatus: 'filled' | 'vacant';
  sortorder?: number | null;
  staffunit?: StaffUnit | null;
}
