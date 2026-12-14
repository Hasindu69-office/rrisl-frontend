import {
  getEventCategories,
  getEventPage,
  getEvents,
  getNewsArticles,
} from '@/app/lib/strapi';
import { mapHomeEventsProgramsSection } from '@/app/lib/home/eventsProgramsSection';
import { mapEventsPageData } from '@/app/lib/events/pageData';
import { mapNewsArticle } from '@/app/lib/news/pageData';
import type {
  HomeEventsAndProgramsSection,
  HomeUpdateSliderItem,
  NewsArticleEntity,
} from '@/app/lib/types';
import NewsEventsSection from './NewsEventsSection';

const ANNOUNCEMENT_CATEGORY = 'annoucement';
const HOME_NEWS_PAGE_SIZE = 24;
const HOME_EVENTS_PAGE_SIZE = 100;

function normalizeCategoryName(value: string | null | undefined): string {
  return (value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');
}

function isAnnouncementArticle(article: NewsArticleEntity): boolean {
  return (article.news_categories || []).some((category) => {
    const slug = category.slug?.trim().toLowerCase();
    return (
      slug === ANNOUNCEMENT_CATEGORY ||
      normalizeCategoryName(category.name) === ANNOUNCEMENT_CATEGORY
    );
  });
}

interface HomeNewsEventsBlockProps {
  locale: string;
  announcementLabel: string;
  eventsSection?: HomeEventsAndProgramsSection | null;
}

export default async function HomeNewsEventsBlock({
  locale,
  announcementLabel,
  eventsSection,
}: HomeNewsEventsBlockProps) {
  const [
    localizedNews,
    fallbackNews,
    localizedEvents,
    fallbackEvents,
    localizedEventCategories,
    fallbackEventCategories,
    localizedEventPage,
    fallbackEventPage,
  ] = await Promise.all([
    getNewsArticles({
      locale,
      page: 1,
      pageSize: HOME_NEWS_PAGE_SIZE,
      includeParagraph: false,
    }),
    locale !== 'en'
      ? getNewsArticles({
          locale: 'en',
          page: 1,
          pageSize: HOME_NEWS_PAGE_SIZE,
          includeParagraph: false,
        })
      : Promise.resolve({
          items: [] as NewsArticleEntity[],
          pagination: { page: 1, pageSize: HOME_NEWS_PAGE_SIZE, pageCount: 1, total: 0 },
        }),
    getEvents({
      locale,
      page: 1,
      pageSize: HOME_EVENTS_PAGE_SIZE,
      includeParagraph: false,
      sort: 'dateandtime:desc',
    }),
    locale !== 'en'
      ? getEvents({
          locale: 'en',
          page: 1,
          pageSize: HOME_EVENTS_PAGE_SIZE,
          includeParagraph: false,
          sort: 'dateandtime:desc',
        })
      : Promise.resolve({
          items: [] as Awaited<ReturnType<typeof getEvents>>['items'],
          pagination: { page: 1, pageSize: HOME_EVENTS_PAGE_SIZE, pageCount: 1, total: 0 },
        }),
    getEventCategories(locale),
    locale !== 'en' ? getEventCategories('en') : Promise.resolve([]),
    getEventPage(locale),
    locale !== 'en' ? getEventPage('en') : Promise.resolve(null),
  ]);

  const eventPageData = mapEventsPageData(
    localizedEventPage,
    fallbackEventPage,
    localizedEventCategories,
    fallbackEventCategories
  );
  const homeEventsProgramsSection = mapHomeEventsProgramsSection(
    eventsSection,
    {
      upcoming: eventPageData.labels.upcoming,
      past: eventPageData.labels.past,
      previous: eventPageData.labels.previous,
      next: eventPageData.labels.next,
    },
    localizedEvents.items.length > 0 ? localizedEvents.items : fallbackEvents.items,
    fallbackEvents.items,
    localizedEventCategories,
    fallbackEventCategories
  );
  const effectiveNewsArticles =
    localizedNews.items.length > 0 ? localizedNews.items : fallbackNews.items;
  const validSliderArticles = effectiveNewsArticles.filter(
    (article) => Boolean(article.slug?.trim() && article.title?.trim())
  );
  const announcementArticles = validSliderArticles.filter(isAnnouncementArticle);
  const regularArticles = validSliderArticles
    .filter((article) => !isAnnouncementArticle(article))
    .slice(0, 6);
  const updateSliderItems: HomeUpdateSliderItem[] = [
    ...announcementArticles,
    ...regularArticles,
  ].map((article) => {
    const mapped = mapNewsArticle(article);

    return {
      id: `article-${article.documentId || article.id}`,
      kind: isAnnouncementArticle(article) ? 'announcement' : 'article',
      title: article.title!.trim(),
      imageSrc: mapped?.featuredImage || '',
      imageAlt: mapped?.featuredImageAlt || article.title!.trim(),
      galleryImages: (mapped?.galleryImages || []).filter(
        (image, index, all) =>
          image.src !== mapped?.featuredImage &&
          all.findIndex((other) => other.src === image.src) === index
      ),
      publishedAt: article.publishedAt,
      slug: article.slug!.trim(),
    };
  });

  return (
    <NewsEventsSection
      items={updateSliderItems}
      label={announcementLabel}
      eventsCalendar={{
        events: homeEventsProgramsSection.events,
        upcomingLabel: homeEventsProgramsSection.upcomingLabel,
        pastLabel: homeEventsProgramsSection.pastLabel,
        title:
          `${homeEventsProgramsSection.titlePart1}${homeEventsProgramsSection.titlePart2}`.trim(),
        emptyMessage: homeEventsProgramsSection.upcomingEmptyTitle,
      }}
    />
  );
}
