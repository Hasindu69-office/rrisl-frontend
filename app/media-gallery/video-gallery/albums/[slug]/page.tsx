import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PageHero from '../../../../components/shared/PageHero';
import VideoAlbumShowcase from '../../../../components/media-gallery/VideoAlbumShowcase';
import { getRequestLocale } from '@/app/lib/locale.server';
import { mapVideoGalleryAlbumData } from '../../../../lib/video-gallery/pageData';
import {
  getVideoGalleryAlbumBySlug,
  getVideoGalleryAlbumSlugs,
  getVideoGalleryPage,
} from '../../../../lib/strapi';

interface VideoAlbumPageProps {
  params: Promise<{ slug: string }>;
}

export const revalidate = 60;

export async function generateStaticParams() {
  return getVideoGalleryAlbumSlugs('en');
}

export async function generateMetadata({
  params,
}: VideoAlbumPageProps): Promise<Metadata> {
  const [{ slug }, locale] = await Promise.all([params, getRequestLocale()]);
  const album = await getVideoGalleryAlbumBySlug(slug, locale);

  return {
    title: album ? `${album.videoalbumname} | Video Gallery` : 'Video Gallery Album',
    description: album?.videoalbumsummary,
  };
}

export default async function VideoAlbumPage({
  params,
}: VideoAlbumPageProps) {
  const [{ slug }, locale] = await Promise.all([params, getRequestLocale()]);
  const [albumRecord, page] = await Promise.all([
    getVideoGalleryAlbumBySlug(slug, locale),
    getVideoGalleryPage(locale),
  ]);

  if (!albumRecord) {
    notFound();
  }

  const album = mapVideoGalleryAlbumData(albumRecord, page);

  return (
    <div className="min-h-screen bg-[#F6F8F3]">
      <PageHero
        title={album.title}
        breadcrumbItems={[
          { label: album.labels.home, href: '/' },
          {
            label: album.labels.videoGallery,
            href: '/media-gallery/video-gallery',
          },
          { label: album.labels.album },
        ]}
        backgroundImage={album.coverImage}
        backgroundImageAlt={album.imageAlt}
        locale={locale}
      />

      <VideoAlbumShowcase album={album} />
    </div>
  );
}
