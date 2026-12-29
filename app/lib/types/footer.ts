import type { StrapiImage } from './strapi';

export interface FooterLinkItem {
  id: number;
  Label: string;
  URL: string;
  openinnewtab: boolean;
}

export interface FooterLinkGroup {
  id: number;
  GroupTitle: string;
  Links: FooterLinkItem[];
}

export interface FooterPhoneLine {
  id: number;
  Label?: string | null;
  Number: string;
}

export interface FooterContactInfo {
  id: number;
  Title: string;
  Address: string;
  PhoneNumber: FooterPhoneLine[];
  FaxNumber?: string | null;
  EmailAddress: string;
  SecondaryEmailAddress?: string | null;
}

export interface FooterSocialLink {
  id: number;
  label: string;
  Icon?: StrapiImage | null;
  Url: string;
}

export type FooterInformationIconKey = 'rti' | 'gic' | 'phone';

export interface FooterInformationItem {
  id: number;
  Title: string;
  Subtitle?: string | null;
  URL: string;
  openinnewtab: boolean;
  IconKey: FooterInformationIconKey;
}

export interface FooterInformationSection {
  id: number;
  Title: string;
  Items: FooterInformationItem[];
}

export interface Footer {
  id: number;
  FooterLogo: StrapiImage | null;
  FooterBackgroundImage: StrapiImage | null;
  TopicandLinks: FooterLinkGroup[];
  ContactInfo: FooterContactInfo | null;
  ForInformation?: FooterInformationSection | null;
  AllrightsreserveText: string;
  SocialLinks: FooterSocialLink[];
}
