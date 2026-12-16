import type {
  IndustrySupportCard,
  IndustrySupportSection,
} from '@/app/lib/types';
import { getOptimizedImageUrl, getStrapiImageUrl } from '@/app/lib/strapi';

export interface IndustrySupportCardViewModel {
  id: number;
  title: string;
  description: string;
  url: string | null;
  showButton: boolean;
  showPoints: boolean;
  points: string[];
  imageSrc: string;
  imageAlt: string;
  iconSrc: string | null;
  iconAlt: string;
}

export interface IndustrySupportSectionViewModel {
  eyebrow: string;
  title: string;
  highlightedText: string;
  outlineText: string;
  backgroundImageSrc: string;
  backgroundImageAlt: string;
  plantImageSrc: string;
  plantImageAlt: string;
  cards: IndustrySupportCardViewModel[];
}

const DEFAULT_CARD_IMAGE = '/images/section6_img1.png';

const INDUSTRY_SUPPORT_SECTION_FALLBACKS: IndustrySupportSectionViewModel = {
  eyebrow: 'What We Do',
  title: 'How We',
  highlightedText: 'Support The Industry',
  outlineText: 'What We Do',
  backgroundImageSrc: '/images/Howwesupportindustrybackgroundimg.webp',
  backgroundImageAlt: 'Rubber plantation and latex tapping background',
  plantImageSrc: '/images/Plantimg.webp',
  plantImageAlt: 'Growing plant representing industry support',
  cards: [
    {
      id: 1,
      title: 'Laboratory Services',
      description: 'Soil testing, plant diagnostics, and quality analysis.',
      url: null,
      showButton: true,
      showPoints: true,
      points: [
        'Latex & rubber testing',
        'Soil & plant analysis',
        'Quality assurance',
      ],
      imageSrc: DEFAULT_CARD_IMAGE,
      imageAlt: 'Laboratory Services',
      iconSrc: null,
      iconAlt: 'Laboratory Services',
    },
    {
      id: 2,
      title: 'Field Advisory Services',
      description: 'Providing expert, on-ground support for rubber growers.',
      url: null,
      showButton: true,
      showPoints: true,
      points: [
        'On-farm technical guidance',
        'Crop health support',
        'Best-practice advisories',
      ],
      imageSrc: DEFAULT_CARD_IMAGE,
      imageAlt: 'Field Advisory Services',
      iconSrc: null,
      iconAlt: 'Field Advisory Services',
    },
    {
      id: 3,
      title: 'Statistics & Market Insights',
      description: 'Trusted rubber production data and industry analysis.',
      url: null,
      showButton: true,
      showPoints: true,
      points: [
        'Production statistics',
        'Market trend analysis',
        'Industry data reports',
      ],
      imageSrc: DEFAULT_CARD_IMAGE,
      imageAlt: 'Statistics & Market Insights',
      iconSrc: null,
      iconAlt: 'Statistics & Market Insights',
    },
    {
      id: 4,
      title: 'Rubber Clone Development',
      description: 'High-performing clones for sustainable cultivation.',
      url: null,
      showButton: true,
      showPoints: true,
      points: [
        'High-yield clone breeding',
        'Field performance trials',
        'Sustainable cultivation',
      ],
      imageSrc: DEFAULT_CARD_IMAGE,
      imageAlt: 'Rubber Clone Development',
      iconSrc: null,
      iconAlt: 'Rubber Clone Development',
    },
    {
      id: 5,
      title: 'Training & Development',
      description: 'Workshops and programs to boost industry knowledge.',
      url: null,
      showButton: true,
      showPoints: true,
      points: [
        'Industry workshops',
        'Skills development programs',
        'Extension training',
      ],
      imageSrc: DEFAULT_CARD_IMAGE,
      imageAlt: 'Training & Development',
      iconSrc: null,
      iconAlt: 'Training & Development',
    },
    {
      id: 6,
      title: 'Research & Innovation',
      description: 'Advancing rubber science through multidisciplinary research.',
      url: null,
      showButton: true,
      showPoints: true,
      points: [
        'Multidisciplinary research',
        'Applied rubber science',
        'Innovation partnerships',
      ],
      imageSrc: DEFAULT_CARD_IMAGE,
      imageAlt: 'Research & Innovation',
      iconSrc: null,
      iconAlt: 'Research & Innovation',
    },
  ],
};

function resolveCardImage(card: IndustrySupportCard): { src: string; alt: string } {
  const image = card.image;
  const src =
    getOptimizedImageUrl(image, 'medium') ||
    getOptimizedImageUrl(image, 'small') ||
    getStrapiImageUrl(image) ||
    DEFAULT_CARD_IMAGE;

  return {
    src,
    alt: image?.alternativeText || card.title || 'Industry support service',
  };
}

function resolveCardIcon(card: IndustrySupportCard): { src: string | null; alt: string } {
  const icon = card.icon;
  const src = getStrapiImageUrl(icon);

  return {
    src,
    alt: icon?.alternativeText || card.title || 'Service icon',
  };
}

function normalizeCards(
  cards: IndustrySupportCard[] | null | undefined
): IndustrySupportCardViewModel[] {
  if (!Array.isArray(cards)) {
    return [];
  }

  return cards
    .filter((card): card is IndustrySupportCard => Boolean(card))
    .sort((left, right) => {
      const leftOrder = left.sortorder ?? Number.MAX_SAFE_INTEGER;
      const rightOrder = right.sortorder ?? Number.MAX_SAFE_INTEGER;

      if (leftOrder !== rightOrder) {
        return leftOrder - rightOrder;
      }

      return left.id - right.id;
    })
    .slice(0, 6)
    .map((card) => {
      const image = resolveCardImage(card);
      const icon = resolveCardIcon(card);
      const url = card.url?.trim() || null;
      const points = Array.isArray(card.points)
        ? card.points
            .map((item) => item?.point?.trim())
            .filter((point): point is string => Boolean(point))
        : [];

      return {
        id: card.id,
        title: card.title || '',
        description: card.description || '',
        url,
        showButton: Boolean(card.showbutton),
        showPoints: Boolean(card.showpoints),
        points,
        imageSrc: image.src,
        imageAlt: image.alt,
        iconSrc: icon.src,
        iconAlt: icon.alt,
      };
    })
    .filter((card) => card.title || card.description || card.points.length > 0);
}

export function mapIndustrySupportSection(
  section: IndustrySupportSection | null | undefined
): IndustrySupportSectionViewModel {
  const backgroundImage = section?.backgroundImage;
  const plantImage = section?.plantimage;
  const cards = normalizeCards(section?.supporttheindustrycard);

  return {
    eyebrow:
      section?.supporttheindustrysection?.eyebrow || INDUSTRY_SUPPORT_SECTION_FALLBACKS.eyebrow,
    title:
      section?.supporttheindustrysection?.title || INDUSTRY_SUPPORT_SECTION_FALLBACKS.title,
    highlightedText:
      section?.supporttheindustrysection?.hightlightedtext ||
      INDUSTRY_SUPPORT_SECTION_FALLBACKS.highlightedText,
    outlineText: section?.outlinetext || INDUSTRY_SUPPORT_SECTION_FALLBACKS.outlineText,
    backgroundImageSrc:
      getOptimizedImageUrl(backgroundImage, 'large') ||
      getOptimizedImageUrl(backgroundImage, 'medium') ||
      getStrapiImageUrl(backgroundImage) ||
      INDUSTRY_SUPPORT_SECTION_FALLBACKS.backgroundImageSrc,
    backgroundImageAlt:
      backgroundImage?.alternativeText || INDUSTRY_SUPPORT_SECTION_FALLBACKS.backgroundImageAlt,
    plantImageSrc:
      getOptimizedImageUrl(plantImage, 'large') ||
      getOptimizedImageUrl(plantImage, 'medium') ||
      getStrapiImageUrl(plantImage) ||
      INDUSTRY_SUPPORT_SECTION_FALLBACKS.plantImageSrc,
    plantImageAlt: plantImage?.alternativeText || INDUSTRY_SUPPORT_SECTION_FALLBACKS.plantImageAlt,
    cards: cards.length > 0 ? cards : INDUSTRY_SUPPORT_SECTION_FALLBACKS.cards,
  };
}
