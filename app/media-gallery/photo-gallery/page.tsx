import PageHero from '../../components/shared/PageHero';
import MediaAlbumSlider from '../../components/media-gallery/MediaAlbumSlider';
import { getRequestLocale } from '@/app/lib/locale.server';
import { getPhotoGalleryAlbums, getPhotoGalleryPage } from '../../lib/strapi';
import { mapPhotoGalleryPageData } from '../../lib/photo-gallery/pageData';

export const revalidate = 60;

export default async function PhotoGalleryPage() {
  const locale = await getRequestLocale();
  const [page, albums] = await Promise.all([
    getPhotoGalleryPage(locale),
    getPhotoGalleryAlbums(locale),
  ]);
  const pageData = mapPhotoGalleryPageData(page, albums);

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
