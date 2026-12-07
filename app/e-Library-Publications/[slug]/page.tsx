import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import PdfFlipbookViewer from '@/app/components/e-library/PdfFlipbookViewer';
import PageHero from '@/app/components/shared/PageHero';
import {
  E_LIBRARY_PUBLICATIONS_ROUTE,
  mapEPublicationsPageData,
} from '@/app/lib/e-publications/pageData';
import { addLocaleToUrl, normalizeLocale } from '@/app/lib/locale';
import {
  getEPublicationsPage,
  getPublicationBySlug,
  getPublications,
  getStrapiMediaUrl,
} from '@/app/lib/strapi';

interface PublicationReaderPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ locale?: string }>;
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
  searchParams,
}: PublicationReaderPageProps) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const locale = normalizeLocale(query.locale);

  const [page, fallbackPage, publication, fallbackPublication] = await Promise.all([
    getEPublicationsPage(locale),
    locale !== 'en' ? getEPublicationsPage('en') : Promise.resolve(null),
    getPublicationBySlug(slug, locale),
    locale !== 'en' ? getPublicationBySlug(slug, 'en') : Promise.resolve(null),
  ]);

  const pageData = mapEPublicationsPageData(page, fallbackPage, [], [], locale);
  const resolvedPublication = publication || fallbackPublication;
  const pdfUrl = getStrapiMediaUrl(resolvedPublication?.PublicationDocument) || '';
  const title = resolvedPublication?.title?.trim() || 'Publication';

  if (!resolvedPublication || !pdfUrl) {
    notFound();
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
            <h1 className="text-2xl font-bold leading-tight text-[#0F3F1D] md:text-4xl">{title}</h1>
            <p className="mt-2 text-sm text-[#557062] md:text-base">
              Flip through the pages like a book, or download the original PDF from the viewer toolbar.
            </p>
          </div>

          <PdfFlipbookViewer
            pdfUrl={pdfUrl}
            title={title}
            contents={resolvedPublication.FlipbookContents}
          />
        </div>
      </section>
    </div>
  );
}
