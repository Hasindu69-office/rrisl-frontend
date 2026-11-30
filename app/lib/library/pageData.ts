import type { BreadcrumbItem } from '@/app/components/shared/Breadcrumb';
import {
  getOptimizedImageUrl,
  getStrapiImageUrl,
  getStrapiMediaUrl,
} from '@/app/lib/strapi';
import type { LibraryPage, SectionHeader } from '@/app/lib/types';

export interface LibraryHeroViewModel {
  title: string;
  breadcrumbItems: BreadcrumbItem[];
  backgroundImage?: string;
  backgroundImageAlt: string;
}

export interface LibrarySectionTitleViewModel {
  eyebrow: string;
  part1: string;
  part2: string;
  align: 'left' | 'center';
}

export interface LibraryAboutViewModel {
  header: LibrarySectionTitleViewModel;
  paragraphs: string[];
}

export interface LibraryActivitiesViewModel {
  header: LibrarySectionTitleViewModel;
  items: string[];
}

export interface LibraryLibrarianViewModel {
  header: LibrarySectionTitleViewModel;
  name: string;
  role: string;
  education: string;
  emails: string[];
  phone: string;
  biography: string[];
  portraitSrc: string;
  portraitAlt: string;
}

export interface LibraryServiceViewModel {
  id: string;
  title: string;
  description: string;
  requestFormUrl: string;
  requestFormLabel: string;
}

export interface LibraryServicesViewModel {
  header: LibrarySectionTitleViewModel;
  items: LibraryServiceViewModel[];
}

export interface LibraryArticleFeatureViewModel {
  eyebrow: string;
  title: string;
  supportingText: string;
  buttonLabel: string;
  documentUrl: string;
}

export interface LibraryPageViewModel {
  hero: LibraryHeroViewModel;
  about: LibraryAboutViewModel;
  activities: LibraryActivitiesViewModel;
  librarian: LibraryLibrarianViewModel;
  services: LibraryServicesViewModel;
  article: LibraryArticleFeatureViewModel;
}

const LIBRARY_PAGE_FALLBACK: LibraryPageViewModel = {
  hero: {
    title: 'The Library',
    breadcrumbItems: [
      { label: 'Home', href: '/' },
      { label: 'The Library' },
    ],
    backgroundImage: '/images/library/library-hero.jpg',
    backgroundImageAlt: 'Researchers reading in the RRISL library',
  },
  about: {
    header: {
      eyebrow: 'Information & Knowledge',
      part1: 'About the',
      part2: 'Library',
      align: 'left',
    },
    paragraphs: [
      'The Library of the Rubber Research Institute of Sri Lanka (RRISL), located at Dartonfield, was established in 1953 with the primary responsibility of meeting the information needs of the rubber sector. Subsequently, the Ratmalana Library was established in 1975, and the collection of books and periodicals related to rubber technology was transferred to the Ratmalana Library to facilitate access to specialized information resources.',
      'The primary objective of the RRISL Library is to provide relevant and up-to-date information resources and services to research scientists, extension officers, and the general public. The Library supports research, development, and extension activities by facilitating access to scientific literature, technical information, and other knowledge resources essential for the effective implementation of research and development programmes in the rubber industry. Through its information services and resource facilities, the Library plays an important role in supporting knowledge dissemination, research advancement, and the sustainable development of Sri Lanka\'s rubber sector.',
    ],
  },
  activities: {
    header: {
      eyebrow: 'What we do',
      part1: 'Major',
      part2: 'Activities',
      align: 'left',
    },
    items: [
      'Collecting, disseminating of information on natural rubber and related areas.',
      'Maintaining processing and publishing of institute\'s regular publications.',
      'Participation in AGRINET activities.',
    ],
  },
  librarian: {
    header: {
      eyebrow: 'Meet the team',
      part1: 'About the',
      part2: 'Librarian',
      align: 'left',
    },
    name: 'Mrs. Chanika Wijesekara',
    role: 'Librarian & Publication Officer',
    education: 'BA (SL), MSSc (SL), PhD (SL — Reading)',
    emails: ['chaniwijesekara@gmail.com', 'chanikaw@rrisl.gov.lk'],
    phone: '074 3246672',
    biography: [
      'Mrs. Chanika Wijesekara is currently serving as the Librarian and Publication Officer at the Rubber Research Institute of Sri Lanka (RRISL). She holds a Bachelor of Arts Special Degree in Library and Information Science from the University of Kelaniya, which she completed in 2015 with Second Class Upper Division Honours. In 2017, she successfully completed the Diploma in Tamil (Basic Course) at the Institute of Human Resource Advancement, University of Colombo. Subsequently, she obtained her Master of Social Sciences (MSSc) degree from the University of Kelaniya in 2019. She is currently reading for a PhD at the University of Kelaniya.',
      'Mrs. Wijesekara has a strong academic and research background, with more than eight research articles published in academic journals, institutional bulletins, and local and international conference proceedings. Her academic interests and professional experience encompass library and information science, research, academic publications, and knowledge management. Through her professional responsibilities at RRISL, she contributes to the management and development of library resources, dissemination of research information, and coordination of institutional publications.',
    ],
    portraitSrc: '/images/library/librarian-portrait.webp',
    portraitAlt: 'Portrait of Mrs. Chanika Wijesekara, Librarian and Publication Officer',
  },
  services: {
    header: {
      eyebrow: 'How we help',
      part1: 'Library',
      part2: 'Services',
      align: 'left',
    },
    items: [
      {
        id: 'lending',
        title: 'Lending',
        description: '',
        requestFormUrl: '',
        requestFormLabel: 'Request form',
      },
      {
        id: 'reference',
        title: 'Reference',
        description: '',
        requestFormUrl: '',
        requestFormLabel: 'Request form',
      },
      {
        id: 'inter-library-loans',
        title: 'Inter-Library Loans',
        description: 'Submit a request to borrow materials from partner libraries.',
        requestFormUrl: '',
        requestFormLabel: 'Request form',
      },
      {
        id: 'photocopying',
        title: 'Photocopying',
        description: '',
        requestFormUrl: '',
        requestFormLabel: 'Request form',
      },
      {
        id: 'indexing-services',
        title: 'Indexing Services',
        description: '',
        requestFormUrl: '',
        requestFormLabel: 'Request form',
      },
      {
        id: 'content-pages-service',
        title: 'Content Pages Service',
        description: '',
        requestFormUrl: '',
        requestFormLabel: 'Request form',
      },
      {
        id: 'current-awareness-services',
        title: 'Current Awareness Services',
        description: '',
        requestFormUrl: '',
        requestFormLabel: 'Request form',
      },
      {
        id: 'sdi-services',
        title: 'Selective Dissemination of Information (SDI) Services',
        description: '',
        requestFormUrl: '',
        requestFormLabel: 'Request form',
      },
      {
        id: 'document-delivery-service',
        title: 'Document Delivery Service',
        description: 'Request delivery of journal articles and research documents.',
        requestFormUrl: '',
        requestFormLabel: 'Request form',
      },
      {
        id: 'internet-searching',
        title: 'Internet Searching',
        description: '',
        requestFormUrl: '',
        requestFormLabel: 'Request form',
      },
    ],
  },
  article: {
    eyebrow: 'Featured reading',
    title:
      'පුස්තකාලය හා ප්‍රකාශන අංශය මගින් රබර් ක්ෂේත්‍රයට සිදුවන නිහඬ මෙහෙවර',
    supportingText:
      'Explore how the Library and Publication Unit quietly supports research, extension, and knowledge sharing across Sri Lanka\'s rubber sector.',
    buttonLabel: 'Read article',
    documentUrl: '',
  },
};

function mapBreadcrumbItems(page: LibraryPage | null | undefined): BreadcrumbItem[] {
  const breadcrumbItems =
    page?.pagehero?.Breadcrumb?.filter((item) => item?.label).map((item) => ({
      label: item.label,
      ...(item.href ? { href: item.href } : {}),
    })) || [];

  return breadcrumbItems.length > 0
    ? breadcrumbItems
    : LIBRARY_PAGE_FALLBACK.hero.breadcrumbItems;
}

function mapSectionTitle(
  header: SectionHeader | null | undefined,
  fallback: LibrarySectionTitleViewModel
): LibrarySectionTitleViewModel {
  const part1 = header?.title?.trim() || fallback.part1;
  const part2 = header?.hightlightedtext?.trim() || fallback.part2;

  // GradientTitle only inserts a space when part1 ends with whitespace.
  // Ensure CMS/fallback titles keep that trailing space for inline headings.
  const spacedPart1 =
    part1 && part2 && !/\s$/.test(part1) ? `${part1} ` : part1;

  return {
    eyebrow: header?.eyebrow?.trim() || fallback.eyebrow,
    part1: spacedPart1,
    part2,
    align: header?.alignment === 'center' ? 'center' : fallback.align,
  };
}

function slugifyServiceId(title: string, index: number): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return slug || `service-${index + 1}`;
}

function mapServices(
  localizedPage: LibraryPage | null | undefined,
  fallbackPage: LibraryPage | null | undefined
): LibraryServiceViewModel[] {
  const sourceServices =
    localizedPage?.services?.length
      ? localizedPage.services
      : fallbackPage?.services || [];

  if (!sourceServices.length) {
    return LIBRARY_PAGE_FALLBACK.services.items;
  }

  return sourceServices.map((service, index) => {
    const title = service.title?.trim() || LIBRARY_PAGE_FALLBACK.services.items[index]?.title || `Service ${index + 1}`;
    const fallbackMatch = LIBRARY_PAGE_FALLBACK.services.items.find(
      (item) => item.title.toLowerCase() === title.toLowerCase()
    );

    return {
      id: slugifyServiceId(title, index),
      title,
      description:
        service.description?.trim() ||
        fallbackMatch?.description ||
        '',
      requestFormUrl: getStrapiMediaUrl(service.requestform) || '',
      requestFormLabel:
        service.requestformlabel?.trim() ||
        fallbackMatch?.requestFormLabel ||
        'Request form',
    };
  });
}

export function mapLibraryPageData(
  localizedPage: LibraryPage | null | undefined,
  fallbackPage: LibraryPage | null | undefined
): LibraryPageViewModel {
  const hero = localizedPage?.pagehero || fallbackPage?.pagehero;
  const heroImage =
    hero?.backgroundImage || fallbackPage?.pagehero?.backgroundImage || null;

  const aboutParagraphs =
    (localizedPage?.aboutparagraphs?.length
      ? localizedPage.aboutparagraphs
      : fallbackPage?.aboutparagraphs
    )
      ?.map((item) => item.paragraph?.trim())
      .filter((paragraph): paragraph is string => Boolean(paragraph)) || [];

  const activities =
    (localizedPage?.activities?.length
      ? localizedPage.activities
      : fallbackPage?.activities
    )
      ?.map((item) => item.text?.trim())
      .filter((text): text is string => Boolean(text)) || [];

  const librarian =
    localizedPage?.librarian || fallbackPage?.librarian || null;
  const librarianPortrait =
    librarian?.portrait ||
    fallbackPage?.librarian?.portrait ||
    null;
  const librarianEmails =
    librarian?.email
      ?.map((item) => item.email?.trim())
      .filter((email): email is string => Boolean(email)) || [];
  const librarianBiography =
    librarian?.paragraph
      ?.map((item) => item.paragraph?.trim())
      .filter((paragraph): paragraph is string => Boolean(paragraph)) || [];

  const article =
    localizedPage?.articlefeature || fallbackPage?.articlefeature || null;

  return {
    hero: {
      title: hero?.PageTitle?.trim() || LIBRARY_PAGE_FALLBACK.hero.title,
      breadcrumbItems: mapBreadcrumbItems(localizedPage || fallbackPage),
      backgroundImage:
        getOptimizedImageUrl(heroImage, 'large') ||
        getOptimizedImageUrl(heroImage, 'medium') ||
        getStrapiImageUrl(heroImage) ||
        LIBRARY_PAGE_FALLBACK.hero.backgroundImage,
      backgroundImageAlt:
        hero?.backgroundImageAlt?.trim() ||
        heroImage?.alternativeText ||
        LIBRARY_PAGE_FALLBACK.hero.backgroundImageAlt,
    },
    about: {
      header: mapSectionTitle(
        localizedPage?.aboutsection || fallbackPage?.aboutsection,
        LIBRARY_PAGE_FALLBACK.about.header
      ),
      paragraphs:
        aboutParagraphs.length > 0
          ? aboutParagraphs
          : LIBRARY_PAGE_FALLBACK.about.paragraphs,
    },
    activities: {
      header: mapSectionTitle(
        localizedPage?.activitiessection || fallbackPage?.activitiessection,
        LIBRARY_PAGE_FALLBACK.activities.header
      ),
      items:
        activities.length > 0
          ? activities
          : LIBRARY_PAGE_FALLBACK.activities.items,
    },
    librarian: {
      header: mapSectionTitle(
        localizedPage?.librariansection || fallbackPage?.librariansection,
        LIBRARY_PAGE_FALLBACK.librarian.header
      ),
      name: librarian?.name?.trim() || LIBRARY_PAGE_FALLBACK.librarian.name,
      role: librarian?.role?.trim() || LIBRARY_PAGE_FALLBACK.librarian.role,
      education:
        librarian?.education?.trim() ||
        LIBRARY_PAGE_FALLBACK.librarian.education,
      emails:
        librarianEmails.length > 0
          ? librarianEmails
          : LIBRARY_PAGE_FALLBACK.librarian.emails,
      phone:
        librarian?.phone?.trim() || LIBRARY_PAGE_FALLBACK.librarian.phone,
      biography:
        librarianBiography.length > 0
          ? librarianBiography
          : LIBRARY_PAGE_FALLBACK.librarian.biography,
      portraitSrc:
        getOptimizedImageUrl(librarianPortrait, 'medium') ||
        getOptimizedImageUrl(librarianPortrait, 'small') ||
        getStrapiImageUrl(librarianPortrait) ||
        LIBRARY_PAGE_FALLBACK.librarian.portraitSrc,
      portraitAlt:
        librarianPortrait?.alternativeText ||
        LIBRARY_PAGE_FALLBACK.librarian.portraitAlt,
    },
    services: {
      header: mapSectionTitle(
        localizedPage?.servicessection || fallbackPage?.servicessection,
        LIBRARY_PAGE_FALLBACK.services.header
      ),
      items: mapServices(localizedPage, fallbackPage),
    },
    article: {
      eyebrow:
        article?.eyebrow?.trim() || LIBRARY_PAGE_FALLBACK.article.eyebrow,
      title: article?.title?.trim() || LIBRARY_PAGE_FALLBACK.article.title,
      supportingText:
        article?.supportingText?.trim() ||
        LIBRARY_PAGE_FALLBACK.article.supportingText,
      buttonLabel:
        article?.buttonLabel?.trim() ||
        LIBRARY_PAGE_FALLBACK.article.buttonLabel,
      documentUrl: getStrapiMediaUrl(article?.document) || '',
    },
  };
}

export { LIBRARY_PAGE_FALLBACK };
