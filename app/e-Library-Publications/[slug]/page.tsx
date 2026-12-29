import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import PdfFlipbookViewer from '@/app/components/e-library/PdfFlipbookViewer';
import PageHero from '@/app/components/shared/PageHero';
import { isPublicationDownloadAllowed } from '@/app/lib/e-publications/downloadPolicy';
import {
  E_LIBRARY_PUBLICATIONS_ROUTE,
  mapEPublicationsPageData,
} from '@/app/lib/e-publications/pageData';
import { hasDownloadableFlipbookSections } from '@/app/lib/e-publications/sectionDownload';
import { addLocaleToUrl } from '@/app/lib/locale';
import { getRequestLocale } from '@/app/lib/locale.server';
import {
  getEPublicationsPage,
  getPublicationBySlug,
  getPublicationCategories,
  getPublications,
  getStrapiMediaUrl,
} from '@/app/lib/strapi';

interface PublicationReaderPageProps {
  params: Promise<{ slug: string }>;
}

export const revalidate = 60;

function decodeSlug(slug: string): string {
  try {
    return decodeURIComponent(slug);
  } catch {
    return slug;
  }
}

export async function generateStaticParams() {
  const publications = await getPublications('en');
  return publications
    .map((publication) => publication.slug?.trim())
    .filter((slug): slug is string => Boolean(slug))
    .map((slug) => ({ slug }));
}

export default async function PublicationReaderPage({
  params,
}: PublicationReaderPageProps) {
  const [{ slug }, locale] = await Promise.all([params, getRequestLocale()]);
  const requestedSlug = decodeSlug(slug);

  const [page, fallbackPage, resolvedPublication, categories] = await Promise.all([
    getEPublicationsPage(locale),
    locale !== 'en' ? getEPublicationsPage('en') : Promise.resolve(null),
    getPublicationBySlug(requestedSlug, locale),
    getPublicationCategories(locale),
  ]);

  const pageData = mapEPublicationsPageData(page, fallbackPage, [], [], locale);
  const pdfUrl = getStrapiMediaUrl(resolvedPublication?.PublicationDocument) || '';
  const title = resolvedPublication?.title?.trim() || 'Publication';
  const allowDownload = isPublicationDownloadAllowed(resolvedPublication, categories);
  const hasSectionDownloads =
    allowDownload && hasDownloadableFlipbookSections(resolvedPublication?.FlipbookContents);

  if (!resolvedPublication || !pdfUrl) {
    notFound();
  }

  const canonicalSlug = resolvedPublication.slug?.trim();
  if (canonicalSlug && canonicalSlug !== requestedSlug && canonicalSlug !== slug) {
    redirect(
      addLocaleToUrl(`${E_LIBRARY_PUBLICATIONS_ROUTE}/${encodeURIComponent(canonicalSlug)}`, locale)
    );
  }

  const homeBreadcrumbItem = pageData.hero.breadcrumbItems[0] || { label: 'Home', href: '/' };
  const listingBreadcrumbItem = pageData.hero.breadcrumbItems[1] || {
    label: pageData.hero.title,
    href: E_LIBRARY_PUBLICATIONS_ROUTE,
  };
  const backHref = addLocaleToUrl(E_LIBRARY_PUBLICATIONS_ROUTE, locale);

  return (
    <div className="min-h-screen overflow-x-clip bg-white text-[#0F3F1D]">
      <PageHero
        title={pageData.hero.title}
        breadcrumbItems={[
          homeBreadcrumbItem,
          listingBreadcrumbItem.href
            ? listingBreadcrumbItem
            : { ...listingBreadcrumbItem, href: E_LIBRARY_PUBLICATIONS_ROUTE },
          { label: title },
        ]}
        backgroundImage={pageData.hero.backgroundImage}
        backgroundImageAlt={pageData.hero.backgroundImageAlt}
        locale={locale}
      />

      <section className="mb-56 px-4 py-10 md:mb-64 md:px-6 md:py-14 lg:mb-72 lg:px-36">
        <div className="mx-auto w-full max-w-[1480px]">
          <Link
            href={backHref}
            className="mb-8 inline-flex items-center gap-2 rounded-full border border-[#DCECCB] bg-white px-5 py-2.5 text-sm font-bold text-[#2E7D32] shadow-sm transition hover:border-[#A1DF0A]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to e-Library
          </Link>

          <div className="mb-6">
            <h1 className="text-section-title font-bold leading-tight text-[#0F3F1D]">{title}</h1>
            <p className="mt-2 text-sm text-[#557062] md:text-base">
              {!allowDownload
                ? 'Flip through the pages like a book. Download is not available for this publication.'
                : hasSectionDownloads
                  ? 'Flip through the pages like a book. Use the toolbar to download the full PDF, or Download this section for the article you are viewing.'
                  : 'Flip through the pages like a book, or download the original PDF from the viewer toolbar.'}
            </p>
          </div>

          <PdfFlipbookViewer
            pdfUrl={pdfUrl}
            title={title}
            contents={resolvedPublication.FlipbookContents}
            allowDownload={allowDownload}
          />
        </div>
      </section>
    </div>
  );
}
