import type { AboutPageBreadcrumbItem, SectionHeader } from './shared';
import type { StrapiImage, StrapiMedia } from './strapi';

export interface LibraryPageHero {
  id: number;
  PageTitle: string;
  backgroundImageAlt?: string | null;
  Breadcrumb?: AboutPageBreadcrumbItem[] | null;
  backgroundImage?: StrapiImage | null;
}

export interface LibraryParagraph {
  id: number;
  paragraph: string;
}

export interface LibraryActivityItem {
  id: number;
  text: string;
}

export interface LibraryEmailItem {
  id: number;
  email?: string | null;
}

export interface LibraryLibrarianProfile {
  id: number;
  name: string;
  role: string;
  education: string;
  phone?: string | null;
  email?: LibraryEmailItem[] | null;
  paragraph?: LibraryParagraph[] | null;
  portrait?: StrapiImage | null;
}

export interface LibraryServiceItem {
  id: number;
  title: string;
  description?: string | null;
  requestformlabel?: string | null;
  requestform?: StrapiMedia | null;
}

export interface LibraryArticleFeature {
  id: number;
  eyebrow?: string | null;
  title: string;
  supportingText?: string | null;
  buttonLabel?: string | null;
  document?: StrapiMedia | null;
}

export interface LibraryPage {
  id: number;
  documentId?: string;
  createdAt?: string;
  updatedAt?: string;
  publishedAt?: string;
  locale?: string;
  pagehero?: LibraryPageHero | null;
  aboutsection?: SectionHeader | null;
  aboutparagraphs?: LibraryParagraph[] | null;
  activitiessection?: SectionHeader | null;
  activities?: LibraryActivityItem[] | null;
  librariansection?: SectionHeader | null;
  librarian?: LibraryLibrarianProfile | null;
  servicessection?: SectionHeader | null;
  services?: LibraryServiceItem[] | null;
  articlefeature?: LibraryArticleFeature | null;
}
