import type { Footer, FooterInformationIconKey } from '@/app/lib/types';
import { getStrapiUrl } from '@/app/lib/strapi/client';

export interface FooterLink {
  label: string;
  href: string;
  openInNewTab?: boolean;
}

export interface FooterLinkGroupData {
  title: string;
  links: FooterLink[];
}

export interface FooterPhone {
  label: string;
  number: string;
}

export type FooterSocialType = 'facebook' | 'instagram' | 'linkedin' | 'youtube';

export interface FooterSocialLink {
  type: FooterSocialType;
  label: string;
  href: string;
}

export interface FooterInformationItemData {
  title: string;
  subtitle?: string;
  href: string;
  openInNewTab?: boolean;
  iconKey: FooterInformationIconKey;
}

export interface FooterInformationSectionData {
  title: string;
  items: FooterInformationItemData[];
}

export interface FooterConfig {
  logo: {
    src: string;
    alt: string;
  };
  backgroundImage: {
    src: string;
    alt: string;
  };
  linkGroups: FooterLinkGroupData[];
  contactTitle: string;
  addressLines: string[];
  phones: FooterPhone[];
  fax: string;
  emails: string[];
  informationSection: FooterInformationSectionData;
  socialLinks: FooterSocialLink[];
  rightsText: string;
}

export const footerConfig: FooterConfig = {
  logo: {
    src: '/images/rrisl_logo.png',
    alt: 'Rubber Research Institute of Sri Lanka logo',
  },
  backgroundImage: {
    src: '/images/footer_bg.png',
    alt: '',
  },
  linkGroups: [
    {
      title: 'Quick Links',
      links: [
        { label: 'About us', href: '#' },
        { label: 'Services', href: '#' },
        { label: 'Statistics', href: '#' },
        { label: 'Privacy policy', href: '#' },
        { label: 'Terms and conditions', href: '#' },
      ],
    },
    {
      title: 'Important links',
      links: [
        { label: 'Vacancies', href: '#' },
        { label: 'Bid notice', href: '#' },
        { label: 'Statistics', href: '#' },
        { label: 'Annual report', href: '#' },
        { label: 'Rubber prices', href: '#' },
        { label: 'Rubber research act', href: '#' },
      ],
    },
  ],
  contactTitle: 'Contact us',
  addressLines: [
    'Rubber Research Institute of Sri Lanka,',
    'Dartonfield, Agalawatta, 12200',
  ],
  phones: [
    { label: '', number: '034-2247426' },
    { label: '', number: '034-2247383' },
    { label: '', number: '034-2248459' },
    { label: '', number: '034-2295540' },
  ],
  fax: '034-2247427',
  emails: ['dirrri@sltnet.lk', 'info@rrisl.gov.lk'],
  informationSection: {
    title: 'For Information',
    items: [
      {
        title: 'RTI',
        subtitle: 'Right to Information',
        href: 'https://www.rti.gov.lk',
        openInNewTab: true,
        iconKey: 'rti',
      },
      {
        title: 'Government Information Centre',
        href: 'https://gic.gov.lk',
        openInNewTab: true,
        iconKey: 'gic',
      },
      {
        title: 'Call 1919',
        href: 'tel:1919',
        openInNewTab: false,
        iconKey: 'phone',
      },
    ],
  },
  socialLinks: [
    { type: 'facebook', label: 'Facebook', href: '#' },
    { type: 'instagram', label: 'Instagram', href: '#' },
    { type: 'linkedin', label: 'LinkedIn', href: '#' },
    { type: 'youtube', label: 'YouTube', href: '#' },
  ],
  rightsText: `\u00A9 ${new Date().getFullYear()} Rubber Research Institute of Sri Lanka. All rights reserved.`,
};

function toAbsoluteMediaUrl(url: string | null | undefined): string | null {
  if (!url) {
    return null;
  }

  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }

  return getStrapiUrl(url);
}

function splitAddressLines(address: string | null | undefined): string[] {
  if (!address) {
    return footerConfig.addressLines;
  }

  return address
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function resolveSocialType(label: string, url: string): FooterSocialType | null {
  const source = `${label.trim().toLowerCase()} ${url.trim().toLowerCase()}`;

  if (source.includes('facebook')) {
    return 'facebook';
  }

  if (source.includes('instagram')) {
    return 'instagram';
  }

  if (source.includes('linkedin')) {
    return 'linkedin';
  }

  if (source.includes('youtube') || source.includes('youtu.be')) {
    return 'youtube';
  }

  return null;
}

export function mapFooterToConfig(footer: Footer | null | undefined): FooterConfig {
  if (!footer) {
    return footerConfig;
  }

  const linkGroups = footer.TopicandLinks?.length
    ? footer.TopicandLinks.map((group) => ({
        title: group.GroupTitle,
        links: group.Links.map((link) => ({
          label: link.Label,
          href: link.URL,
          openInNewTab: link.openinnewtab,
        })),
      }))
    : footerConfig.linkGroups;

  const socialLinks = footer.SocialLinks?.length
    ? footer.SocialLinks
        .map((link) => {
          const type = resolveSocialType(link.label, link.Url);

          return type
            ? {
                type,
                label: link.label,
                href: link.Url,
              }
            : null;
        })
        .filter((link): link is FooterSocialLink => link !== null)
    : footerConfig.socialLinks;

  const informationItems = footer.ForInformation?.Items?.length
    ? footer.ForInformation.Items.map((item) => ({
        title: item.Title,
        subtitle: item.Subtitle?.trim() || undefined,
        href: item.URL,
        openInNewTab: item.openinnewtab,
        iconKey: item.IconKey,
      }))
    : footerConfig.informationSection.items;

  const informationSection: FooterInformationSectionData = {
    title: footer.ForInformation?.Title || footerConfig.informationSection.title,
    items: informationItems,
  };

  return {
    logo: {
      src: toAbsoluteMediaUrl(footer.FooterLogo?.url) || footerConfig.logo.src,
      alt: footer.FooterLogo?.alternativeText || footerConfig.logo.alt,
    },
    backgroundImage: {
      src:
        toAbsoluteMediaUrl(footer.FooterBackgroundImage?.url) ||
        footerConfig.backgroundImage.src,
      alt: footer.FooterBackgroundImage?.alternativeText || footerConfig.backgroundImage.alt,
    },
    linkGroups,
    contactTitle: footer.ContactInfo?.Title || footerConfig.contactTitle,
    addressLines: splitAddressLines(footer.ContactInfo?.Address),
    ...mapContactPhonesAndFax(footer.ContactInfo),
    emails: mapContactEmails(footer.ContactInfo),
    informationSection,
    socialLinks: socialLinks.length ? socialLinks : footerConfig.socialLinks,
    rightsText: footer.AllrightsreserveText || footerConfig.rightsText,
  };
}

function mapContactEmails(contactInfo: Footer['ContactInfo'] | null | undefined): string[] {
  if (!contactInfo) {
    return footerConfig.emails;
  }

  const primary = contactInfo.EmailAddress?.trim() || footerConfig.emails[0];
  const secondary = contactInfo.SecondaryEmailAddress?.trim();

  if (!secondary || secondary.toLowerCase() === primary.toLowerCase()) {
    return [primary];
  }

  return [primary, secondary];
}

function isFaxLabel(label: string | null | undefined) {
  return Boolean(label?.trim().toLowerCase().includes('fax'));
}

function mapContactPhonesAndFax(
  contactInfo: Footer['ContactInfo'] | null | undefined
): Pick<FooterConfig, 'phones' | 'fax'> {
  if (!contactInfo?.PhoneNumber?.length && !contactInfo?.FaxNumber) {
    return {
      phones: footerConfig.phones,
      fax: footerConfig.fax,
    };
  }

  const phoneLines = contactInfo.PhoneNumber || [];
  const faxFromField = contactInfo.FaxNumber?.trim() || '';
  const faxFromPhones = phoneLines.find((phone) => isFaxLabel(phone.Label))?.Number?.trim() || '';

  const phones = phoneLines
    .filter((phone) => !isFaxLabel(phone.Label))
    .map((phone) => ({
      label: phone.Label?.trim() || '',
      number: phone.Number,
    }));

  return {
    phones: phones.length ? phones : footerConfig.phones,
    fax: faxFromField || faxFromPhones || footerConfig.fax,
  };
}
