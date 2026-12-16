'use client';

import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, X } from 'lucide-react';
import { addLocaleToUrl } from '@/app/lib/locale';
import { isLocalhostAssetUrl } from '@/app/lib/strapi';
import { NEWS_AND_BLOGS_ROUTE } from '@/app/lib/news/pageData';
import type { NewsArticle } from '@/app/lib/news/pageData';

const DISMISS_PREFIX = 'rrisl-news-popup-dismissed:';
const ENTER_MS = 40;
/** Delay before the popup appears after page load. Adjust as needed. */
export const NEWS_POPUP_SHOW_DELAY_MS = 3000;

export type NewsPopupArticle = Pick<
  NewsArticle,
  | 'slug'
  | 'title'
  | 'summary'
  | 'content'
  | 'featuredImage'
  | 'featuredImageAlt'
  | 'galleryImages'
  | 'documentId'
>;

type GalleryItem = {
  src: string;
  alt: string;
};

interface NewsPopupProps {
  article: NewsPopupArticle;
  locale?: string;
  /** Override show delay in ms. Defaults to NEWS_POPUP_SHOW_DELAY_MS (3000). */
  showDelayMs?: number;
}

function dismissKey(article: NewsPopupArticle): string {
  return `${DISMISS_PREFIX}${article.documentId || article.slug}`;
}

export default function NewsPopup({
  article,
  locale = 'en',
  showDelayMs = NEWS_POPUP_SHOW_DELAY_MS,
}: NewsPopupProps) {
  const titleId = useId();
  const [shouldRender, setShouldRender] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const delayMs = Number.isFinite(showDelayMs) ? Math.max(0, showDelayMs) : NEWS_POPUP_SHOW_DELAY_MS;

  const mediaItems = useMemo<GalleryItem[]>(() => {
    const featured: GalleryItem = {
      src: article.featuredImage,
      alt: article.featuredImageAlt || article.title,
    };
    const gallery = article.galleryImages
      .slice(0, 5)
      .filter((image) => image.src && image.src !== featured.src);

    return [featured, ...gallery];
  }, [article.featuredImage, article.featuredImageAlt, article.galleryImages, article.title]);

  const activeMedia = mediaItems[activeIndex] || mediaItems[0];

  useEffect(() => {
    setActiveIndex(0);
  }, [article.documentId, article.slug]);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(dismissKey(article))) {
        return;
      }
    } catch {
      // sessionStorage unavailable — still show the popup
    }

    let cancelled = false;
    let frameId: number | null = null;
    let enterTimer: number | null = null;

    const showTimer = window.setTimeout(() => {
      if (cancelled) return;
      setShouldRender(true);
      frameId = window.requestAnimationFrame(() => {
        enterTimer = window.setTimeout(() => {
          if (!cancelled) setIsVisible(true);
        }, ENTER_MS);
      });
    }, delayMs);

    return () => {
      cancelled = true;
      window.clearTimeout(showTimer);
      if (frameId !== null) window.cancelAnimationFrame(frameId);
      if (enterTimer !== null) window.clearTimeout(enterTimer);
    };
  }, [article, delayMs]);

  const closePopup = useCallback(() => {
    setIsVisible(false);
    try {
      sessionStorage.setItem(dismissKey(article), '1');
    } catch {
      // ignore write failures
    }
    window.setTimeout(() => setShouldRender(false), 280);
  }, [article]);

  useEffect(() => {
    if (!shouldRender) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closePopup();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [shouldRender, closePopup]);

  if (!shouldRender || !activeMedia) {
    return null;
  }

  const bodyText = article.content[0]?.trim() || article.summary;
  const articleHref = addLocaleToUrl(`${NEWS_AND_BLOGS_ROUTE}/${article.slug}`, locale);
  const showGallery = mediaItems.length > 1;

  return (
    <div
      className={`fixed inset-0 z-[200] flex min-h-dvh items-end justify-center bg-[#03140B]/80 px-0 py-0 backdrop-blur-[8px] transition-[opacity,backdrop-filter] duration-300 ease-out sm:items-center sm:px-5 sm:py-6 md:px-8 ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={closePopup}
    >
      <div
        className={`relative grid max-h-[100dvh] w-full max-w-[1080px] grid-cols-1 overflow-hidden bg-[#F4F8F0] shadow-[0_40px_120px_rgba(0,0,0,0.45)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:max-h-[88dvh] sm:rounded-[26px] lg:grid-cols-[minmax(0,1.15fr)_minmax(20rem,0.85fr)] ${
          isVisible
            ? 'translate-y-0 scale-100 opacity-100'
            : 'translate-y-6 scale-[0.985] opacity-0'
        }`}
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={closePopup}
          className="absolute right-3 top-3 z-30 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#0F3F1D]/88 text-white backdrop-blur-sm transition hover:bg-[#A1DF0A] hover:text-[#10341B] focus:outline-none focus-visible:ring-2 focus-visible:ring-white lg:right-5 lg:top-5"
          aria-label="Close news popup"
        >
          <X className="h-5 w-5" strokeWidth={2.1} aria-hidden="true" />
        </button>

        {/* Media column */}
        <div className="relative flex min-h-0 flex-col bg-[#10341B]">
          <div className="relative aspect-[16/11] w-full overflow-hidden sm:aspect-[16/10] lg:aspect-auto lg:min-h-[28rem] lg:flex-1">
            <Image
              key={activeMedia.src}
              src={activeMedia.src}
              alt={activeMedia.alt}
              fill
              priority
              sizes="(max-width: 1023px) 100vw, 620px"
              className="object-cover transition-opacity duration-300"
              unoptimized={isLocalhostAssetUrl(activeMedia.src)}
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-[#03140B]/80 via-[#03140B]/20 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-[#03140B]/35"
              aria-hidden="true"
            />

            {showGallery ? (
              <div className="absolute inset-x-0 bottom-0 z-10 p-3 sm:p-4 lg:p-5">
                <div className="flex gap-2 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {mediaItems.map((image, index) => {
                    const isActive = index === activeIndex;
                    return (
                      <button
                        key={`${image.src}-${index}`}
                        type="button"
                        onClick={() => setActiveIndex(index)}
                        aria-label={`Show photo ${index + 1}`}
                        aria-pressed={isActive}
                        className={`relative h-[3.35rem] w-[4.85rem] shrink-0 overflow-hidden rounded-xl border transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A1DF0A] sm:h-16 sm:w-[5.75rem] ${
                          isActive
                            ? 'border-[#A1DF0A] ring-2 ring-[#A1DF0A]/55'
                            : 'border-white/25 opacity-85 hover:opacity-100'
                        }`}
                      >
                        <Image
                          src={image.src}
                          alt=""
                          fill
                          sizes="92px"
                          className="object-cover"
                          unoptimized={isLocalhostAssetUrl(image.src)}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* Copy column */}
        <div className="relative flex min-h-0 flex-col justify-between gap-6 overflow-y-auto px-5 py-5 sm:px-7 sm:py-7 lg:px-9 lg:py-10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#5F8A3A] sm:text-[12px]">
              Latest from RRISL
            </p>
            <h2
              id={titleId}
              className="mt-3 max-w-[22rem] text-[1.45rem] font-semibold leading-[1.18] tracking-[-0.025em] text-[#0F3F1D] sm:mt-4 sm:max-w-none sm:text-[1.85rem] lg:text-[2rem]"
            >
              {article.title}
            </h2>

            {bodyText ? (
              <p className="mt-4 text-[15px] leading-7 text-[#1A2F20] sm:mt-5 sm:text-[16px] sm:leading-8">
                {bodyText}
              </p>
            ) : null}

            {showGallery ? (
              <p className="mt-4 text-[12px] font-medium tracking-wide text-[#3D5C45] sm:mt-5">
                Photo {activeIndex + 1} of {mediaItems.length}
              </p>
            ) : null}
          </div>

          <div className="pt-1">
            <Link
              href={articleHref}
              onClick={closePopup}
              className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#0F3F1D] px-6 text-[14px] font-semibold text-white transition hover:bg-[#164f26] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A1DF0A] focus-visible:ring-offset-2 sm:w-auto"
            >
              Read article
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
