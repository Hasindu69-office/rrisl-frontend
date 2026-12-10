import PageHero from '../../components/shared/PageHero';
import MediaAlbumSlider from '../../components/media-gallery/MediaAlbumSlider';
import { getRequestLocale } from '@/app/lib/locale.server';
import { mapVideoGalleryPageData } from '../../lib/video-gallery/pageData';
import { getVideoGalleryAlbums, getVideoGalleryPage } from '../../lib/strapi';

export const revalidate = 60;

export default async function VideoGalleryPage() {
  const locale = await getRequestLocale();
  const [page, albums] = await Promise.all([
    getVideoGalleryPage(locale),
    getVideoGalleryAlbums(locale),
  ]);
  const pageData = mapVideoGalleryPageData(page, albums);

  return (
    <div className="min-h-screen bg-white">
      <PageHero
        title={pageData.hero.title}
        breadcrumbItems={pageData.hero.breadcrumbItems}
        backgroundImage={pageData.hero.backgroundImage}
        backgroundImageAlt={pageData.hero.backgroundImageAlt}
        locale={locale}
      />

      <MediaAlbumSlider slides={pageData.slides} locale={locale} />
    </div>
  );
}
