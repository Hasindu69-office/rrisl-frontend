'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { isLocalhostAssetUrl } from '@/app/lib/strapi';
import type { HomeUpdateSliderImage, HomeUpdateSliderItem } from '@/app/lib/types';
import { addLocaleToUrl, getClientLocale } from '@/app/lib/locale';
import { useSearchParams } from 'next/navigation';
import { NEWS_AND_BLOGS_ROUTE } from '@/app/lib/news/pageData';

interface AnnouncementSliderProps {
  items: HomeUpdateSliderItem[];
}

/**
 * Limit title length without forcing manual line breaks.
 */
function formatTitle(title: string): string {
  if (!title) return '';
  const words = title.split(/\s+/).filter(word => word.length > 0);

  if (words.length > 10) {
    return words.slice(0, 10).join(' ') + '...';
  }

  return words.join(' ');
}

export default function AnnouncementSlider({ items }: AnnouncementSliderProps) {
  const searchParams = useSearchParams();
  const currentLocale = getClientLocale(searchParams);
  const [currentIndex, setCurrentIndex] = useState(() => items.length);
  const [windowWidth, setWindowWidth] = useState(() =>
    typeof window === 'undefined' ? 0 : window.innerWidth
  );
  const [transitionEnabled, setTransitionEnabled] = useState(true);

  // Detect screen size for responsive calculations - only after mount to prevent hydration errors
  useEffect(() => {
    const updateWidth = () => {
      setWindowWidth(window.innerWidth);
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  // Create a circular array for infinite loop - 3 sets are enough for jump logic
  const totalItems = items.length;
  const displayItems = [...items, ...items, ...items];

  // Handle seamless jump when reaching boundaries
  // This effect resets the index to the middle set without animation
  useEffect(() => {
    if (totalItems === 0) return;

    // Boundary check for end (completed transition into the third set)
    if (currentIndex >= totalItems * 2) {
      const timer = setTimeout(() => {
        setTransitionEnabled(false);
        setCurrentIndex(totalItems);
      }, 500); // Match transition duration
      return () => clearTimeout(timer);
    }

    // Boundary check for start (completed transition into the first set)
    if (currentIndex < totalItems) {
      const timer = setTimeout(() => {
        setTransitionEnabled(false);
        setCurrentIndex(totalItems * 2 - 1);
      }, 500); // Match transition duration
      return () => clearTimeout(timer);
    }

    // Re-enable transition after jump
    if (!transitionEnabled) {
      const timer = setTimeout(() => {
        setTransitionEnabled(true);
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [currentIndex, totalItems, transitionEnabled]);

  // Auto-slide functionality
  useEffect(() => {
    if (totalItems === 0 || !transitionEnabled) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => prev + 1);
    }, 2000);

    return () => clearInterval(interval);
  }, [totalItems, transitionEnabled]);

  // Calculate responsive values based on screen size
  // Use default desktop values during SSR to prevent hydration mismatch
  const isMobile = windowWidth > 0 && windowWidth < 640;
  const isTablet = windowWidth >= 640 && windowWidth < 1024;

  // Card dimensions. The track fills whatever width the parent gives it (the cards
  // simply overflow and get clipped), so only the card size needs to scale.
  const baseCardWidth = 303;
  const baseCardGap = 16;
  const mobileScale = 0.85;
  const tabletScale = 0.92;

  const scale = isMobile ? mobileScale : isTablet ? tabletScale : 1;
  const cardWidth = baseCardWidth * scale;
  const cardGap = baseCardGap * scale;

  const transformValue = currentIndex * (cardWidth + cardGap);
  const activeIndex = totalItems > 0 ? ((currentIndex % totalItems) + totalItems) % totalItems : 0;

  const goToItem = (index: number) => {
    setTransitionEnabled(true);
    setCurrentIndex(totalItems + index);
  };

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="w-full min-w-0" style={{ position: 'relative' }}>
      {/* Slider track - fills the available width, extra cards are clipped */}
      <div
        className="relative w-full"
        style={{
          overflow: 'hidden',
          minWidth: 0,
        }}
      >
        <div
          className={`flex ${transitionEnabled ? 'transition-transform duration-500 ease-in-out' : ''}`}
          style={{
            gap: `${cardGap}px`,
            transform: `translateX(-${transformValue}px)`,
            willChange: 'transform'
          }}
        >
          {displayItems.map((item, index) => {
            const originalIndex = index % totalItems;
            const actualItem = items[originalIndex];

            // Leftmost card in current view is "selected"
            const isSelected = index === currentIndex;

            return (
              <div
                key={`${item.id}-${index}`}
                className="flex-shrink-0"
                style={{
                  width: `${cardWidth}px`,
                  height: `${cardWidth * (307 / 303)}px`,
                }}
              >
                <Link
                  href={addLocaleToUrl(`${NEWS_AND_BLOGS_ROUTE}/${actualItem.slug}`, currentLocale)}
                  className="relative block hover:opacity-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#A1DF0A]"
                  style={{
                    overflow: 'visible',
                    transform: `scale(${scale})`,
                    transformOrigin: 'top left',
                    width: `${baseCardWidth}px`,
                    height: `${baseCardWidth * (307 / 303)}px`
                  }}
                  aria-label={`${actualItem.kind === 'announcement' ? 'Read announcement' : 'Read article'}: ${actualItem.title}`}
                >
                  {/* Card with SVG Path Shape - Scale all content together */}
                  {/* SVG Container with Path Shape */}
                  <svg
                    width="303"
                    height="307"
                    viewBox="0 0 303 307"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="absolute inset-0 w-full h-full"
                  >
                    <defs>
                      <clipPath id={`announcement-clip-selected-${index}`}>
                        <path d="M302.356 120.082C304.387 106.195 301.886 93.9417 289.599 85.352C281.697 79.8071 272.557 80.5993 263.54 80.3765C240.23 79.8071 223.757 63.2467 222.915 39.9778C222.717 34.3339 224.203 28.4672 221.057 23.1451C217.812 11.4859 209.44 5.09934 198.565 1.2377C197.005 0.816884 195.419 0 193.859 0C140.279 0.0990163 86.7238 -0.272295 33.1935 0.66836C9.06641 1.06443 1.31305 10.2729 0.297439 34.4329C0.0992707 39.359 0.0744996 44.3098 0.0744996 49.2606C0.0249574 114.71 0.000186296 180.16 0.0249574 245.635C0.0249574 255.932 -0.197982 266.255 0.569921 276.503C1.9571 295.539 10.2059 303.906 29.1062 305.787C39.3367 306.802 49.6415 307.396 59.9215 306.01C101.19 307.446 142.459 307.025 183.727 305.936C213.329 307.396 242.93 307.371 272.507 305.812C293.166 304.698 302.108 295.588 302.356 274.226C302.951 222.836 302.43 171.447 302.356 120.082ZM39.9807 155.852C40.278 155.926 40.5257 156.025 40.7486 156.149C40.5009 156.099 40.2284 156 39.9807 155.852Z" />
                      </clipPath>
                      <clipPath id={`announcement-clip-unselected-${index}`}>
                        <path d="M193.859 0.5C194.558 0.500061 195.282 0.683772 196.056 0.936523C196.792 1.17674 197.623 1.49789 198.408 1.71191C209.184 5.54055 217.39 11.8328 220.576 23.2793L220.594 23.3428L220.627 23.3994C222.137 25.9553 222.546 28.6543 222.592 31.4492C222.614 32.8496 222.547 34.2617 222.484 35.6934C222.422 37.1189 222.365 38.562 222.416 39.9951V39.9961C223.267 63.5246 239.949 80.2998 263.527 80.876C272.487 81.0974 281.287 80.3498 288.948 85.5107L289.312 85.7617C295.37 89.9967 298.998 95.1195 300.871 100.885C302.747 106.66 302.87 113.112 301.861 120.01L301.856 120.046V120.083C301.931 171.453 302.451 222.835 301.856 274.22C301.733 284.844 299.447 292.311 294.724 297.267C290.149 302.066 283.202 304.598 273.434 305.255L272.48 305.312C242.921 306.871 213.336 306.896 183.752 305.437L183.733 305.436H183.715C142.451 306.525 101.193 306.945 59.9392 305.51L59.8962 305.509L59.8542 305.515C49.6339 306.893 39.3765 306.303 29.156 305.289C19.7634 304.354 13.1109 301.816 8.62866 297.229C4.14676 292.641 1.75746 285.926 1.06812 276.467V276.466L0.936279 274.548C0.329493 264.955 0.525145 255.303 0.525146 245.635C0.500375 180.16 0.525409 114.71 0.574951 49.2607L0.581787 45.5498C0.59803 41.8414 0.648364 38.1402 0.796631 34.4541C1.30335 22.3999 3.49148 14.2161 8.44214 8.98242C13.2286 3.92259 20.6974 1.51814 32.0867 1.19336L33.2019 1.16797C86.7268 0.227409 140.274 0.599023 193.859 0.5ZM40.1023 155.366L39.7234 156.28C40.023 156.46 40.3505 156.579 40.6511 156.639L40.991 155.712C40.7276 155.566 40.4392 155.45 40.1023 155.366Z" />
                      </clipPath>
                    </defs>
                    {/* Background Path */}
                    {isSelected ? (
                      <path
                        d="M302.356 120.082C304.387 106.195 301.886 93.9417 289.599 85.352C281.697 79.8071 272.557 80.5993 263.54 80.3765C240.23 79.8071 223.757 63.2467 222.915 39.9778C222.717 34.3339 224.203 28.4672 221.057 23.1451C217.812 11.4859 209.44 5.09934 198.565 1.2377C197.005 0.816884 195.419 0 193.859 0C140.279 0.0990163 86.7238 -0.272295 33.1935 0.66836C9.06641 1.06443 1.31305 10.2729 0.297439 34.4329C0.0992707 39.359 0.0744996 44.3098 0.0744996 49.2606C0.0249574 114.71 0.000186296 180.16 0.0249574 245.635C0.0249574 255.932 -0.197982 266.255 0.569921 276.503C1.9571 295.539 10.2059 303.906 29.1062 305.787C39.3367 306.802 49.6415 307.396 59.9215 306.01C101.19 307.446 142.459 307.025 183.727 305.936C213.329 307.396 242.93 307.371 272.507 305.812C293.166 304.698 302.108 295.588 302.356 274.226C302.951 222.836 302.43 171.447 302.356 120.082ZM39.9807 155.852C40.278 155.926 40.5257 156.025 40.7486 156.149C40.5009 156.099 40.2284 156 39.9807 155.852Z"
                        fill="#0F3F1D"
                      />
                    ) : (
                      <path
                        d="M193.859 0.5C194.558 0.500061 195.282 0.683772 196.056 0.936523C196.792 1.17674 197.623 1.49789 198.408 1.71191C209.184 5.54055 217.39 11.8328 220.576 23.2793L220.594 23.3428L220.627 23.3994C222.137 25.9553 222.546 28.6543 222.592 31.4492C222.614 32.8496 222.547 34.2617 222.484 35.6934C222.422 37.1189 222.365 38.562 222.416 39.9951V39.9961C223.267 63.5246 239.949 80.2998 263.527 80.876C272.487 81.0974 281.287 80.3498 288.948 85.5107L289.312 85.7617C295.37 89.9967 298.998 95.1195 300.871 100.885C302.747 106.66 302.87 113.112 301.861 120.01L301.856 120.046V120.083C301.931 171.453 302.451 222.835 301.856 274.22C301.733 284.844 299.447 292.311 294.724 297.267C290.149 302.066 283.202 304.598 273.434 305.255L272.48 305.312C242.921 306.871 213.336 306.896 183.752 305.437L183.733 305.436H183.715C142.451 306.525 101.193 306.945 59.9392 305.51L59.8962 305.509L59.8542 305.515C49.6339 306.893 39.3765 306.303 29.156 305.289C19.7634 304.354 13.1109 301.816 8.62866 297.229C4.14676 292.641 1.75746 285.926 1.06812 276.467V276.466L0.936279 274.548C0.329493 264.955 0.525145 255.303 0.525146 245.635C0.500375 180.16 0.525409 114.71 0.574951 49.2607L0.581787 45.5498C0.59803 41.8414 0.648364 38.1402 0.796631 34.4541C1.30335 22.3999 3.49148 14.2161 8.44214 8.98242C13.2286 3.92259 20.6974 1.51814 32.0867 1.19336L33.2019 1.16797C86.7268 0.227409 140.274 0.599023 193.859 0.5ZM40.1023 155.366L39.7234 156.28C40.023 156.46 40.3505 156.579 40.6511 156.639L40.991 155.712C40.7276 155.566 40.4392 155.45 40.1023 155.366Z"
                        fill="white"
                        stroke="#2E7D32"
                        strokeWidth="1"
                      />
                    )}
                  </svg>

                  {/* Circle action - Top Right */}
                  <span
                    className={`absolute right-0 top-0 z-20 flex items-center justify-center ${transitionEnabled ? 'transition-all duration-300' : ''}`}
                    style={{
                      transform: 'translate(1%, -1%)',
                      width: '70px',
                      height: '70px',
                      borderRadius: '50%',
                      backgroundColor: isSelected ? '#0F3F1D' : 'white',
                      border: !isSelected ? '1px solid #2E7D32' : 'none',
                    }}
                    aria-hidden="true"
                  >
                    <SliderArrow isSelected={isSelected} />
                  </span>

                  {/* Content Container - Clipped to SVG Path */}
                  <div
                    className="absolute inset-0"
                    style={{
                      clipPath: isSelected
                        ? `url(#announcement-clip-selected-${index})`
                        : `url(#announcement-clip-unselected-${index})`,
                    }}
                  >
                    <div
                      className={`w-full h-full px-5 pb-5 flex flex-col ${transitionEnabled ? 'transition-all duration-300' : ''} ${isSelected
                        ? 'bg-[#0F3F1D] text-white'
                        : 'bg-white text-[#0F3F1D]'
                        }`}
                      style={{
                        paddingTop: '34px',
                      }}
                    >
                      {/* Title - width capped so it clears the circle action */}
                      <div
                        className={`mb-3 w-[196px] h-[72px] flex-shrink-0 overflow-hidden ${isSelected ? 'text-white' : 'text-[#0F3F1D]'}`}
                      >
                        <h3
                          className="m-0 break-words font-semibold text-[16px] leading-[24px]"
                          style={{
                            whiteSpace: 'normal',
                            display: '-webkit-box',
                            WebkitLineClamp: 3,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                        >
                          {formatTitle(actualItem?.title || '')}
                        </h3>
                      </div>

                      {/* Featured image */}
                      <ImageCollage
                        featured={{ src: actualItem.imageSrc, alt: actualItem.imageAlt }}
                        gallery={actualItem.galleryImages || []}
                        kindLabel={actualItem.kind === 'announcement' ? 'Announcement' : 'Article'}
                        isSelected={isSelected}
                      />

                    </div>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>
      </div>

      {/* Progress dots - active item is a longer pill */}
      {totalItems > 1 && (
        <div className="mt-5 flex items-center justify-center gap-2">
          {items.map((item, index) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Go to item ${index + 1}`}
              aria-current={activeIndex === index}
              onClick={() => goToItem(index)}
              className={`h-1.5 rounded-full transition-all duration-300 ${activeIndex === index
                ? 'w-8 bg-[#2E7D32]'
                : 'w-5 bg-[#D0D5DD] hover:bg-[#A8B3A0]'
                }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

const MAX_GALLERY_TILES = 3;

interface ImageCollageProps {
  featured: HomeUpdateSliderImage;
  gallery: HomeUpdateSliderImage[];
  kindLabel: string;
  isSelected: boolean;
}

/**
 * Bento-style collage: the featured image is the hero tile, up to three gallery
 * images tile around it. Layout adapts to however many images exist.
 */
function ImageCollage({ featured, gallery, kindLabel, isSelected }: ImageCollageProps) {
  const visibleGallery = gallery.slice(0, MAX_GALLERY_TILES);
  const hiddenCount = Math.max(0, gallery.length - visibleGallery.length);
  const tileCount = 1 + visibleGallery.length;

  const gridTemplate: Record<number, { columns: string; rows: string }> = {
    1: { columns: '1fr', rows: '1fr' },
    2: { columns: '1.5fr 1fr', rows: '1fr' },
    3: { columns: '1.5fr 1fr', rows: '1fr 1fr' },
    4: { columns: '1.5fr 1fr 1fr', rows: '1fr 1fr' },
  };

  // Grid placement per tile: [featured, gallery0, gallery1, gallery2]
  const placements: Record<number, Array<{ column: string; row: string }>> = {
    1: [{ column: '1', row: '1' }],
    2: [
      { column: '1', row: '1' },
      { column: '2', row: '1' },
    ],
    3: [
      { column: '1', row: '1 / 3' },
      { column: '2', row: '1' },
      { column: '2', row: '2' },
    ],
    4: [
      { column: '1', row: '1 / 3' },
      { column: '2 / 4', row: '1' },
      { column: '2', row: '2' },
      { column: '3', row: '2' },
    ],
  };

  const template = gridTemplate[tileCount];
  const placement = placements[tileCount];

  return (
    <div
      className="relative grid min-h-0 flex-1 gap-[6px]"
      style={{
        gridTemplateColumns: template.columns,
        gridTemplateRows: template.rows,
      }}
    >
      {/* Hero tile */}
      <div
        className={`relative min-h-0 min-w-0 overflow-hidden rounded-[18px] ring-1 transition-shadow duration-300 ${isSelected ? 'ring-[#A1DF0A]/70' : 'ring-[#2E7D32]/20'}`}
        style={{ gridColumn: placement[0].column, gridRow: placement[0].row }}
      >
        {featured.src && (
          <Image
            src={featured.src}
            alt={featured.alt}
            fill
            sizes={tileCount === 1 ? '263px' : '160px'}
            className={`object-cover transition-all duration-700 ease-out ${isSelected ? 'scale-105 saturate-100' : 'scale-100 saturate-[0.7]'}`}
            unoptimized={isLocalhostAssetUrl(featured.src)}
          />
        )}

        {/* Soft tint on inactive cards + brand gradient so the pill stays legible */}
        <div
          className={`absolute inset-0 transition-opacity duration-300 ${isSelected ? 'opacity-0' : 'opacity-100'}`}
          style={{ backgroundColor: 'rgba(15, 63, 29, 0.10)' }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-1/2"
          style={{
            background: 'linear-gradient(to top, rgba(15, 63, 29, 0.6), rgba(15, 63, 29, 0))',
          }}
        />
        <span className="absolute bottom-2 left-2 rounded-full bg-[#2E7D32] px-3 py-1 text-[11px] font-medium leading-none text-white">
          {kindLabel}
        </span>
      </div>

      {/* Gallery tiles - stagger in when the card becomes active */}
      {visibleGallery.map((image, tileIndex) => {
        const isLastTile = tileIndex === visibleGallery.length - 1;
        const tilePlacement = placement[tileIndex + 1];

        return (
          <div
            key={`${image.src}-${tileIndex}`}
            className="relative min-h-0 min-w-0 overflow-hidden rounded-[12px]"
            style={{
              gridColumn: tilePlacement.column,
              gridRow: tilePlacement.row,
              opacity: isSelected ? 1 : 0.85,
              transform: isSelected ? 'translateY(0) scale(1)' : 'translateY(6px) scale(0.96)',
              transition: 'opacity 500ms ease, transform 500ms ease',
              transitionDelay: isSelected ? `${120 + tileIndex * 90}ms` : '0ms',
              boxShadow: isSelected
                ? '0 0 0 1px rgba(161, 223, 10, 0.45)'
                : '0 0 0 1px rgba(46, 125, 50, 0.2)',
            }}
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              sizes="130px"
              className={`object-cover transition-all duration-700 ease-out ${isSelected ? 'saturate-100' : 'saturate-[0.7]'}`}
              unoptimized={isLocalhostAssetUrl(image.src)}
            />
            <div
              className={`absolute inset-0 transition-opacity duration-300 ${isSelected ? 'opacity-0' : 'opacity-100'}`}
              style={{ backgroundColor: 'rgba(15, 63, 29, 0.10)' }}
            />

            {isLastTile && hiddenCount > 0 && (
              <div
                className="absolute inset-0 flex items-center justify-center text-[15px] font-semibold text-white"
                style={{ backgroundColor: 'rgba(15, 63, 29, 0.6)' }}
              >
                +{hiddenCount}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function SliderArrow({ isSelected }: { isSelected: boolean }) {
  return (
    <svg width="50" height="50" viewBox="0 0 70 70" fill="none" aria-hidden="true">
      <path
        d="M25 45L45 25M45 25H35M45 25V35"
        stroke={isSelected ? 'white' : '#2E7D32'}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
