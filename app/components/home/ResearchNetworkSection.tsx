'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { isLocalhostAssetUrl } from '@/app/lib/strapi';
import ResearchStationCard from './ResearchStationCard';
import ResearchNetworkMap from './ResearchNetworkMap';
import type { ResearchNetworkSectionViewModel } from '@/app/lib/home/researchNetworkSection';

type ViewportKind = 'mobile' | 'tablet' | 'desktop';
type CardAnimationPhase = 'idle' | 'exiting' | 'entering';

const CARD_EXIT_DURATION_MS = 180;

/**
 * ResearchNetworkSection Component
 * Interactive section with research station details on left and map on right
 * Hovering over map markers changes the left panel content
 */
interface ResearchNetworkSectionProps {
  section: ResearchNetworkSectionViewModel;
}

export default function ResearchNetworkSection({
  section,
}: ResearchNetworkSectionProps) {
  const hasLocalhostBackground = isLocalhostAssetUrl(section.backgroundImage);
  const getViewportKind = (): ViewportKind => {
    if (typeof window === 'undefined') {
      return 'desktop';
    }

    if (window.innerWidth < 768) {
      return 'mobile';
    }

    if (window.innerWidth < 1280) {
      return 'tablet';
    }

    return 'desktop';
  };

  const [viewportKind, setViewportKind] = useState<ViewportKind>(getViewportKind);
  const [useFallbackBackground, setUseFallbackBackground] = useState(() => {
    if (typeof window !== 'undefined' && hasLocalhostBackground) {
      const hostname = window.location.hostname;
      return hostname !== 'localhost' && hostname !== '127.0.0.1';
    }

    return false;
  });

  useEffect(() => {
    const handleResize = () => {
      setViewportKind(getViewportKind());
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  const locations = section.locations.map((station) => ({
    id: station.id,
    label: station.label,
    position:
      viewportKind === 'mobile'
        ? station.positions.mobile
        : viewportKind === 'tablet'
          ? station.positions.tablet
          : station.positions.desktop,
  }));

  // State management
  const [activeStationId, setActiveStationId] = useState<string | null>(
    locations[0]?.id || null
  );
  const [displayedStationId, setDisplayedStationId] = useState<string | null>(
    locations[0]?.id || null
  );
  const [cardPhase, setCardPhase] = useState<CardAnimationPhase>('idle');
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [stableSectionMinHeight, setStableSectionMinHeight] = useState<number | null>(
    null
  );
  const [stableCardMinHeight, setStableCardMinHeight] = useState<number | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const cardShellRef = useRef<HTMLDivElement | null>(null);
  const exitTimeoutRef = useRef<number | null>(null);
  const enterAnimationFrameRef = useRef<number | null>(null);

  // Find active station data
  const activeStation =
    section.locations.find((station) => station.id === displayedStationId) ||
    section.locations[0];

  const handleLocationHover = (id: string) => {
    setActiveStationId(id);
  };

  const handleLocationLeave = () => {
    // Keep the current station active until another is hovered
    // Or reset to default: setActiveStationId(locations[0]?.id || null);
  };

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const handleChange = () => {
      setPrefersReducedMotion(mediaQuery.matches);
    };

    handleChange();
    mediaQuery.addEventListener('change', handleChange);

    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, []);

  useEffect(() => {
    const firstLocationId = locations[0]?.id || null;
    const hasActiveStation = locations.some((station) => station.id === activeStationId);
    const hasDisplayedStation = locations.some(
      (station) => station.id === displayedStationId
    );

    if (!hasActiveStation) {
      setActiveStationId(firstLocationId);
    }

    if (!hasDisplayedStation) {
      setDisplayedStationId(firstLocationId);
      setCardPhase('idle');
    }
  }, [activeStationId, displayedStationId, locations]);

  useEffect(() => {
    return () => {
      if (exitTimeoutRef.current !== null) {
        window.clearTimeout(exitTimeoutRef.current);
      }

      if (enterAnimationFrameRef.current !== null) {
        window.cancelAnimationFrame(enterAnimationFrameRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!activeStationId || activeStationId === displayedStationId) {
      return;
    }

    if (exitTimeoutRef.current !== null) {
      window.clearTimeout(exitTimeoutRef.current);
    }

    if (enterAnimationFrameRef.current !== null) {
      window.cancelAnimationFrame(enterAnimationFrameRef.current);
    }

    if (prefersReducedMotion) {
      setDisplayedStationId(activeStationId);
      setCardPhase('idle');
      return;
    }

    setCardPhase('exiting');

    exitTimeoutRef.current = window.setTimeout(() => {
      setDisplayedStationId(activeStationId);
      setCardPhase('entering');
    }, CARD_EXIT_DURATION_MS);

    return () => {
      if (exitTimeoutRef.current !== null) {
        window.clearTimeout(exitTimeoutRef.current);
      }

      if (enterAnimationFrameRef.current !== null) {
        window.cancelAnimationFrame(enterAnimationFrameRef.current);
      }
    };
  }, [activeStationId, displayedStationId, prefersReducedMotion]);

  useEffect(() => {
    if (prefersReducedMotion || cardPhase !== 'entering') {
      return;
    }

    enterAnimationFrameRef.current = window.requestAnimationFrame(() => {
      setCardPhase('idle');
    });

    return () => {
      if (enterAnimationFrameRef.current !== null) {
        window.cancelAnimationFrame(enterAnimationFrameRef.current);
      }
    };
  }, [cardPhase, prefersReducedMotion]);

  // Keep section/card height from shrinking on mobile/tablet when switching locations.
  // Otherwise object-cover background appears to zoom in/out with content height changes.
  useEffect(() => {
    if (viewportKind === 'desktop') {
      setStableSectionMinHeight(null);
      setStableCardMinHeight(null);
      return;
    }

    const sectionEl = sectionRef.current;
    const cardEl = cardShellRef.current;
    if (!sectionEl) {
      return;
    }

    let cancelled = false;

    const captureHeights = () => {
      if (cancelled) {
        return;
      }

      const sectionHeight = Math.ceil(sectionEl.getBoundingClientRect().height);
      setStableSectionMinHeight((prev) => Math.max(prev ?? 0, sectionHeight));

      if (cardEl) {
        const cardHeight = Math.ceil(cardEl.getBoundingClientRect().height);
        setStableCardMinHeight((prev) => Math.max(prev ?? 0, cardHeight));
      }
    };

    captureHeights();
    const timeoutId = window.setTimeout(captureHeights, 360);
    const resizeObserver = new ResizeObserver(captureHeights);
    resizeObserver.observe(sectionEl);
    if (cardEl) {
      resizeObserver.observe(cardEl);
    }

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
      resizeObserver.disconnect();
    };
  }, [cardPhase, displayedStationId, viewportKind]);

  if (!activeStation) {
    return null;
  }

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden pt-12 md:pt-18 pb-8 md:pb-10 bg-white"
      style={
        stableSectionMinHeight
          ? { minHeight: `${stableSectionMinHeight}px` }
          : undefined
      }
    >
      {/* Background Image - Behind content with overlay */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        {useFallbackBackground ? (
          <img
            src={section.backgroundImage}
            alt={section.backgroundImageAlt}
            className="absolute inset-0 h-full w-full object-cover object-center"
            onError={() => {
              console.error(
                'Failed to load research network section background image:',
                section.backgroundImage
              );
            }}
          />
        ) : (
          <Image
            src={section.backgroundImage}
            alt={section.backgroundImageAlt}
            fill
            className="object-cover object-center"
            priority
            quality={90}
            unoptimized={hasLocalhostBackground}
            onError={() => {
              console.error(
                'Next.js Image failed for research network section background, falling back to img:',
                section.backgroundImage
              );
              setUseFallbackBackground(true);
            }}
          />
        )}
        {/* Dark green -> black vertical gradient overlay (using RGBA) */}
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(to bottom, rgba(15, 63, 29, 0.6), rgba(0, 0, 0, 0.6))',
          }}
        />
      </div>

      {/* Content Container */}
      <div className="relative z-10 container mx-auto px-4 md:px-6 xl:px-8 mt-4 md:mt-0 mb-2 md:mb-3">
        <div className="flex flex-col xl:flex-row xl:items-start xl:justify-center gap-8 md:gap-12 xl:gap-5 2xl:gap-8">
          {/* Left Side - Research Station Card */}
          <div
            ref={cardShellRef}
            className="w-full min-w-0 max-w-full xl:flex-1 xl:max-w-[620px] 2xl:max-w-[700px] overflow-hidden order-2 xl:order-1"
            style={
              stableCardMinHeight
                ? { minHeight: `${stableCardMinHeight}px` }
                : undefined
            }
          >
            <ResearchStationCard
              stationData={activeStation}
              animationPhase={cardPhase}
              prefersReducedMotion={prefersReducedMotion}
            />
          </div>

          {/* Right Side - Map */}
          <div className="w-full min-w-0 xl:w-auto xl:shrink-0 overflow-hidden flex justify-center xl:justify-start order-1 xl:order-2">
            <ResearchNetworkMap
              buttonText={section.buttonText}
              titlePart1={section.titlePart1}
              titlePart2={section.titlePart2}
              mapImage={section.mapImage}
              locations={locations}
              activeLocationId={activeStationId}
              onLocationHover={handleLocationHover}
              onLocationLeave={handleLocationLeave}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

