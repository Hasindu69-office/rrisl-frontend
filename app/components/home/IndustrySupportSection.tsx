'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import GradientTag from '@/app/components/ui/GradientTag';
import GradientTitle from '@/app/components/ui/GradientTitle';
import type {
  IndustrySupportCardViewModel,
  IndustrySupportSectionViewModel,
} from '@/app/lib/home/industrySupportSection';

interface IndustrySupportSectionProps {
  section: IndustrySupportSectionViewModel;
}

const AUTO_ROTATE_MS = 4000;
const NODE_COUNT = 6;

const RING_RADIUS_PCT = 41;
const RING_VERTICAL_OFFSET_PCT = 4;
/** Half-angle gap (deg) so arc ends meet the node circles cleanly */
const RING_NODE_GAP_DEG = 22;

/** Degrees for each node around the plant (top = -90°) */
function nodeAngle(index: number, total: number): number {
  return -90 + (360 / total) * index;
}

function polarToCartesian(
  cx: number,
  cy: number,
  radius: number,
  angleDeg: number
): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

function describeArc(
  cx: number,
  cy: number,
  radius: number,
  startAngle: number,
  endAngle: number
): string {
  const start = polarToCartesian(cx, cy, radius, startAngle);
  const end = polarToCartesian(cx, cy, radius, endAngle);
  let sweep = endAngle - startAngle;
  while (sweep < 0) sweep += 360;
  while (sweep >= 360) sweep -= 360;
  const largeArcFlag = sweep > 180 ? 1 : 0;

  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`;
}

type IconKind =
  | 'research'
  | 'training'
  | 'statistics'
  | 'field'
  | 'laboratory'
  | 'clone';

function resolveIconKind(title: string, index: number): IconKind {
  const normalized = title.toLowerCase();

  if (normalized.includes('lab')) return 'laboratory';
  if (normalized.includes('field') || normalized.includes('advis')) return 'field';
  if (normalized.includes('stat') || normalized.includes('market')) return 'statistics';
  if (normalized.includes('clone')) return 'clone';
  if (normalized.includes('train')) return 'training';
  if (normalized.includes('research') || normalized.includes('innovation')) return 'research';
  if (normalized.includes('develop')) return 'training';

  const byIndex: IconKind[] = [
    'research',
    'training',
    'statistics',
    'field',
    'laboratory',
    'clone',
  ];
  return byIndex[index % NODE_COUNT] ?? 'research';
}

function FallbackIcon({
  kind,
  className = '',
}: {
  kind: IconKind;
  className?: string;
}) {
  const common = {
    className,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };

  switch (kind) {
    case 'research':
      return (
        <svg {...common}>
          <path d="M9 3v6l-4 8a3 3 0 0 0 2.7 4.5h8.6A3 3 0 0 0 19 17l-4-8V3" />
          <path d="M8 3h8" />
          <path d="M8.5 13h7" />
        </svg>
      );
    case 'training':
      return (
        <svg {...common}>
          <path d="M12 3 3 7.5 12 12l9-4.5L12 3Z" />
          <path d="M5 10.5v4.2c0 .8 3.1 2.8 7 2.8s7-2 7-2.8v-4.2" />
          <path d="M21 8v6" />
        </svg>
      );
    case 'statistics':
      return (
        <svg {...common}>
          <path d="M4 19V5" />
          <path d="M4 19h16" />
          <path d="M8 15v-4" />
          <path d="M12 15V8" />
          <path d="M16 15v-6" />
        </svg>
      );
    case 'field':
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="3.2" />
          <path d="M5.5 19c1.2-3.2 3.4-4.8 6.5-4.8S17.3 15.8 18.5 19" />
          <path d="M17 5.5c1.8.6 3 2 3 3.8" />
        </svg>
      );
    case 'laboratory':
      return (
        <svg {...common}>
          <path d="M10 3v7.2L6.2 17a2.8 2.8 0 0 0 2.4 4.2h6.8a2.8 2.8 0 0 0 2.4-4.2L14 10.2V3" />
          <path d="M9 3h6" />
          <path d="M8 14.5h8" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <path d="M12 21V11" />
          <path d="M12 14c-3.5 0-6-2.2-6-5.2C6 6 9 4.5 12 7c3-2.5 6-1 6 1.8 0 3-2.5 5.2-6 5.2Z" />
          <path d="M8 21h8" />
        </svg>
      );
  }
}

function NodeIcon({
  card,
  index,
  className,
}: {
  card: IndustrySupportCardViewModel;
  index: number;
  className?: string;
}) {
  if (card.iconSrc) {
    return (
      <Image
        src={card.iconSrc}
        alt=""
        width={32}
        height={32}
        className={className}
        unoptimized={card.iconSrc.includes('localhost')}
      />
    );
  }

  return (
    <FallbackIcon
      kind={resolveIconKind(card.title, index)}
      className={className || 'w-6 h-6'}
    />
  );
}

function formatIndex(index: number): string {
  return String(index + 1).padStart(2, '0');
}

type FeatureIconKind = 'flask' | 'plant' | 'shield' | 'chart' | 'people' | 'book' | 'leaf' | 'microscope';

const FEATURE_ICON_CYCLE: FeatureIconKind[] = [
  'flask',
  'plant',
  'shield',
  'chart',
  'people',
  'book',
  'microscope',
  'leaf',
];

function getPointIcon(index: number): FeatureIconKind {
  return FEATURE_ICON_CYCLE[index % FEATURE_ICON_CYCLE.length] ?? 'leaf';
}

function FeatureIconGradientDefs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#07b663" />
        <stop offset="55%" stopColor="#A1DF0A" />
        <stop offset="100%" stopColor="#D4FF4F" />
      </linearGradient>
    </defs>
  );
}

function FeatureRowIcon({ kind, gradientId }: { kind: FeatureIconKind; gradientId: string }) {
  // viewBox padded so stroke edges aren't clipped at the SVG bounds
  const common = {
    className: 'h-5 w-5 shrink-0 overflow-visible',
    viewBox: '-2 -2 28 28',
    fill: 'none',
    stroke: `url(#${gradientId})`,
    strokeWidth: 1.7,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    overflow: 'visible' as const,
    'aria-hidden': true,
  };

  switch (kind) {
    case 'flask':
      return (
        <svg {...common}>
          <FeatureIconGradientDefs id={gradientId} />
          <path d="M10 3v7.2L6.2 17a2.8 2.8 0 0 0 2.4 4.2h6.8a2.8 2.8 0 0 0 2.4-4.2L14 10.2V3" />
          <path d="M9 3h6" />
        </svg>
      );
    case 'plant':
      return (
        <svg {...common}>
          <FeatureIconGradientDefs id={gradientId} />
          <path d="M12 21V11" />
          <path d="M12 14c-3.5 0-6-2.2-6-5.2C6 6 9 4.5 12 7c3-2.5 6-1 6 1.8 0 3-2.5 5.2-6 5.2Z" />
        </svg>
      );
    case 'shield':
      return (
        <svg {...common}>
          <FeatureIconGradientDefs id={gradientId} />
          <path d="M12 3 5 6v5c0 4.5 2.8 7.4 7 9 4.2-1.6 7-4.5 7-9V6l-7-3Z" />
          <path d="m9.5 12 1.8 1.8 3.7-3.8" />
        </svg>
      );
    case 'chart':
      return (
        <svg {...common}>
          <FeatureIconGradientDefs id={gradientId} />
          <path d="M4 19V5" />
          <path d="M4 19h16" />
          <path d="M8 15v-4" />
          <path d="M12 15V8" />
          <path d="M16 15v-6" />
        </svg>
      );
    case 'people':
      return (
        <svg {...common}>
          <FeatureIconGradientDefs id={gradientId} />
          <circle cx="12" cy="8" r="3.2" />
          <path d="M5.5 19c1.2-3.2 3.4-4.8 6.5-4.8S17.3 15.8 18.5 19" />
        </svg>
      );
    case 'book':
      return (
        <svg {...common}>
          <FeatureIconGradientDefs id={gradientId} />
          <path d="M5 5.5A2.5 2.5 0 0 1 7.5 3H19v16H7.5A2.5 2.5 0 0 0 5 21.5" />
          <path d="M5 5.5v16" />
        </svg>
      );
    case 'microscope':
      return (
        <svg {...common}>
          <FeatureIconGradientDefs id={gradientId} />
          <path d="M9 3v6l-3 6h12l-3-6V3" />
          <path d="M8 3h8" />
          <path d="M12 15v6" />
          <path d="M8 21h8" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <FeatureIconGradientDefs id={gradientId} />
          <path d="M12 21V11" />
          <path d="M12 14c-3.5 0-6-2.2-6-5.2C6 6 9 4.5 12 7c3-2.5 6-1 6 1.8 0 3-2.5 5.2-6 5.2Z" />
        </svg>
      );
  }
}

/**
 * Industry Support — circular plant hub with auto-rotating service detail card.
 */
export default function IndustrySupportSection({
  section,
}: IndustrySupportSectionProps) {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const [hasEnteredView, setHasEnteredView] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [cardKey, setCardKey] = useState(0);

  const cards = section.cards.slice(0, NODE_COUNT);
  const total = cards.length;
  const activeCard = cards[activeIndex] ?? cards[0];

  const hasLocalhostImages =
    section.backgroundImageSrc.includes('localhost') ||
    section.plantImageSrc.includes('localhost') ||
    cards.some(
      (card) =>
        card.imageSrc.includes('localhost') ||
        (card.iconSrc?.includes('localhost') ?? false)
    );

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setPrefersReducedMotion(mediaQuery.matches);
    update();
    mediaQuery.addEventListener('change', update);
    return () => mediaQuery.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const element = sectionRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setHasEnteredView(true);
            observer.disconnect();
          }
        });
      },
      { root: null, threshold: 0.2 }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!hasEnteredView || prefersReducedMotion || isPaused || total <= 1) {
      return undefined;
    }

    const interval = setInterval(() => {
      setActiveIndex((current) => (current + 1) % total);
      setCardKey((key) => key + 1);
    }, AUTO_ROTATE_MS);

    return () => clearInterval(interval);
  }, [hasEnteredView, prefersReducedMotion, isPaused, total]);

  const selectIndex = useCallback(
    (index: number) => {
      if (total === 0) return;
      const next = ((index % total) + total) % total;
      setActiveIndex(next);
      setCardKey((key) => key + 1);
    },
    [total]
  );

  const goPrev = useCallback(() => selectIndex(activeIndex - 1), [activeIndex, selectIndex]);
  const goNext = useCallback(() => selectIndex(activeIndex + 1), [activeIndex, selectIndex]);

  const pause = useCallback(() => setIsPaused(true), []);
  const resume = useCallback(() => setIsPaused(false), []);

  const nodePositions = useMemo(() => {
    return cards.map((_, index) => {
      const angle = nodeAngle(index, Math.max(total, 1));
      const rad = (angle * Math.PI) / 180;
      return {
        angle,
        left: `${50 + RING_RADIUS_PCT * Math.cos(rad)}%`,
        top: `${50 + RING_VERTICAL_OFFSET_PCT + RING_RADIUS_PCT * Math.sin(rad)}%`,
      };
    });
  }, [cards, total]);

  const ringArcs = useMemo(() => {
    if (total === 0) return [];

    // SVG viewBox 0–100; ring center shifted down to match node verticalOffset
    const cx = 50;
    const cy = 50 + RING_VERTICAL_OFFSET_PCT;
    const radius = RING_RADIUS_PCT;

    return Array.from({ length: total }, (_, index) => {
      const startNode = nodeAngle(index, total);
      const endNode = nodeAngle(index + 1, total);
      const startAngle = startNode + RING_NODE_GAP_DEG;
      const endAngle = endNode - RING_NODE_GAP_DEG;

      return describeArc(cx, cy, radius, startAngle, endAngle);
    });
  }, [total]);

  if (total === 0 || !activeCard) {
    return null;
  }

  const showLearnMore = activeCard.showButton;
  const cardDescription = activeCard.description.trim();
  const showCardDescription = Boolean(cardDescription);
  const cardPoints =
    activeCard.showPoints && activeCard.points.length > 0 ? activeCard.points : [];
  const showCardPoints = cardPoints.length > 0;
  const learnMoreHref = activeCard.url?.trim() || null;

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-hidden"
      onMouseLeave={resume}
    >
      {/* Background */}
      <div className="absolute inset-0 z-0">
        <Image
          src={section.backgroundImageSrc}
          alt={section.backgroundImageAlt}
          fill
          className="object-cover"
          priority
          quality={90}
          unoptimized={hasLocalhostImages}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-black/25 to-black/45" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_55%_50%,transparent_15%,rgba(0,0,0,0.28)_100%)]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1400px] px-4 py-10 md:px-8 md:py-14 lg:px-10 lg:py-16">
        {/*
          Two-column composition (matches reference):
          left  = title + circular hub stacked
          right = detail card top-aligned beside the title
        */}
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(340px,460px)] lg:items-start lg:gap-8 xl:grid-cols-[minmax(0,1.2fr)_minmax(380px,500px)] xl:gap-10">
          {/* LEFT COLUMN — header then hub */}
          <div className="min-w-0">
            <div
              className={`mx-auto mb-4 flex max-w-xl flex-col items-center transition-all duration-700 md:mb-5 md:mx-0 md:items-start lg:mb-6 ${
                hasEnteredView ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
              }`}
            >
              <GradientTag
                text={section.eyebrow}
                className="mb-3 inline-block md:mb-4"
                gradientFrom="#20C997"
                gradientTo="#A1DF0A"
                backgroundColor="transparent"
                textColor="white"
              />
              <GradientTitle
                part1={section.title}
                part2={section.highlightedText}
                part1Color="white"
                size="md"
                align="center"
                lineBreak
                className="font-bold md:!text-left"
              />
            </div>

            <div
              className={`relative mx-auto aspect-square w-full max-w-[340px] transition-all duration-700 sm:max-w-[400px] md:max-w-[460px] lg:ml-auto lg:mr-0 lg:max-w-[500px] lg:-translate-x-[4.75rem] xl:max-w-[540px] xl:-translate-x-[5.5rem] ${
                hasEnteredView ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
              }`}
              onMouseEnter={pause}
              onFocusCapture={pause}
              onBlurCapture={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                  resume();
                }
              }}
            >
            {/* Plant behind the ring so the circle reads in front of the foliage */}
            <div className="absolute left-1/2 bottom-[-10%] z-10 h-[86%] w-[86%] -translate-x-1/2 sm:h-[90%] sm:w-[90%]">
              <Image
                src={section.plantImageSrc}
                alt={section.plantImageAlt}
                fill
                className="object-contain object-bottom drop-shadow-[0_16px_32px_rgba(0,0,0,0.4)]"
                priority
                quality={90}
                unoptimized={hasLocalhostImages}
              />
            </div>

            {/* Segmented ring arcs between nodes (reference: gaps at each point) */}
            <svg
              className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible"
              viewBox="0 0 100 100"
              preserveAspectRatio="xMidYMid meet"
              aria-hidden
            >
              <defs>
                <filter id="industryRingGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="0.6" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              {ringArcs.map((path, index) => (
                <path
                  key={`ring-arc-${index}`}
                  d={path}
                  fill="none"
                  stroke="#A1DF0A"
                  strokeWidth="0.55"
                  strokeLinecap="butt"
                  opacity="0.85"
                  filter="url(#industryRingGlow)"
                />
              ))}
            </svg>

            {/* Point nodes — icon + title inside one glass circle; active/hover uses gradient fill */}
            {cards.map((card, index) => {
              const position = nodePositions[index];
              const isActive = index === activeIndex;

              return (
                <button
                  key={card.id}
                  type="button"
                  aria-label={card.title}
                  aria-pressed={isActive}
                  onMouseEnter={() => {
                    pause();
                    selectIndex(index);
                  }}
                  onFocus={() => {
                    pause();
                    selectIndex(index);
                  }}
                  onClick={() => selectIndex(index)}
                  className="group absolute z-30 -translate-x-1/2 -translate-y-1/2 outline-none"
                  style={{ left: position.left, top: position.top }}
                >
                  <span
                    className={`industry-support-point flex h-[88px] w-[88px] flex-col items-center justify-center gap-1 rounded-full border px-2 text-center text-white backdrop-blur-md transition-all duration-300 sm:h-[100px] sm:w-[100px] md:h-[112px] md:w-[112px] ${
                      isActive
                        ? 'is-active scale-105 border-[#A1DF0A] shadow-[0_0_0_1px_rgba(161,223,10,0.45),0_0_32px_rgba(161,223,10,0.65)]'
                        : 'border-[#A1DF0A]/55 bg-[rgba(10,28,14,0.55)] group-hover:scale-105 group-hover:border-[#A1DF0A] group-hover:shadow-[0_0_0_1px_rgba(161,223,10,0.45),0_0_32px_rgba(161,223,10,0.65)]'
                    }`}
                  >
                    <NodeIcon
                      card={card}
                      index={index}
                      className="h-6 w-6 shrink-0 object-contain text-white sm:h-7 sm:w-7 md:h-8 md:w-8"
                    />
                    <span className="max-w-full text-[9px] font-semibold leading-[1.15] text-white sm:text-[10px] md:text-[11px]">
                      {card.title}
                    </span>
                  </span>
                </button>
              );
            })}
            </div>
          </div>

          {/* RIGHT COLUMN — card nudged down so it sits between title and hub */}
          <div
            className={`mx-auto w-full max-w-[520px] transition-all duration-700 lg:mx-0 lg:mt-24 lg:max-w-none lg:justify-self-stretch xl:mt-28 ${
              hasEnteredView ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
            }`}
            style={{ transitionDelay: hasEnteredView ? '150ms' : '0ms' }}
            onMouseEnter={pause}
          >
            {/*
              Mobile: full-width centered card, then [prev | pagination | next]
              Desktop lg+: card + vertical side arrows, pagination under card
            */}
            <div className="flex flex-col lg:flex-row lg:items-stretch lg:gap-4">
              <div className="min-w-0 w-full flex-1">
                <div
                  key={cardKey}
                  className="industry-support-card rounded-[28px] bg-gradient-to-br from-[#7EE8FF] via-[#07b663] to-[#A1DF0A] p-[1.5px] shadow-[0_24px_60px_rgba(0,0,0,0.45)]"
                >
                  <article className="relative flex flex-col overflow-hidden rounded-[26.5px] bg-[#07150d]/92 backdrop-blur-xl">
                    <div
                      className="pointer-events-none absolute -bottom-16 -right-10 h-48 w-48 rounded-full bg-[#A1DF0A]/20 blur-3xl"
                      aria-hidden
                    />

                    <div className="relative shrink-0 px-4 pt-4 sm:px-5 sm:pt-5">
                      <div className="relative">
                        <div
                          className="relative aspect-[16/9] w-full overflow-hidden rounded-t-[22px] rounded-b-[36px] sm:rounded-t-[24px] sm:rounded-b-[44px]"
                          style={{
                            WebkitMaskImage:
                              'radial-gradient(circle 38px at 32px 100%, transparent 36px, #000 38px)',
                            maskImage:
                              'radial-gradient(circle 38px at 32px 100%, transparent 36px, #000 38px)',
                          }}
                        >
                          <Image
                            src={activeCard.imageSrc}
                            alt={activeCard.imageAlt}
                            fill
                            className="object-cover"
                            sizes="(max-width: 1024px) 90vw, 520px"
                            unoptimized={
                              hasLocalhostImages || activeCard.imageSrc.includes('localhost')
                            }
                          />
                        </div>

                        <div className="absolute bottom-0 left-[32px] z-10 flex h-14 w-14 -translate-x-1/2 translate-y-1/2 items-center justify-center rounded-full bg-gradient-to-br from-[#07b663] to-[#A1DF0A] text-[#0F3F1D] shadow-[0_0_24px_rgba(161,223,10,0.55)] sm:h-16 sm:w-16">
                          <NodeIcon
                            card={activeCard}
                            index={activeIndex}
                            className="h-6 w-6 object-contain sm:h-7 sm:w-7"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="relative flex flex-1 flex-col px-5 pb-5 pt-9 sm:px-6 sm:pb-6 sm:pt-10">
                      <h3 className="mb-3 line-clamp-2 text-xl font-bold leading-snug text-white sm:text-2xl">
                        {activeCard.title}
                      </h3>

                      {showCardDescription ? (
                        <p
                          className={`text-sm leading-relaxed text-white/85 sm:text-[15px] ${
                            showCardPoints ? 'mb-4' : 'mb-5'
                          }`}
                        >
                          {cardDescription}
                        </p>
                      ) : null}

                      {showCardPoints ? (
                        <ul className="mb-5">
                          {cardPoints.map((point, pointIndex) => (
                            <li
                              key={`${activeCard.id}-point-${pointIndex}`}
                              className="flex min-h-[42px] items-center gap-3 overflow-visible border-b border-white/10 py-2.5 last:border-b-0"
                            >
                              <span className="flex h-6 w-6 shrink-0 items-center justify-center overflow-visible">
                                <FeatureRowIcon
                                  kind={getPointIcon(pointIndex)}
                                  gradientId={`industry-feature-grad-${activeCard.id}-${pointIndex}`}
                                />
                              </span>
                              <span className="line-clamp-2 text-sm font-medium text-white/95 sm:text-[15px]">
                                {point}
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : null}

                      {showLearnMore ? (
                        <div className="mt-auto">
                          {learnMoreHref ? (
                            <Link
                              href={learnMoreHref}
                              className="inline-flex w-full max-w-[220px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#20C997] via-[#07b663] to-[#A1DF0A] px-6 py-3 text-sm font-bold text-[#0F3F1D] shadow-[0_8px_24px_rgba(7,182,99,0.35)] transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A1DF0A]"
                            >
                              Learn More
                              <span aria-hidden>→</span>
                            </Link>
                          ) : (
                            <span className="inline-flex w-full max-w-[220px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#20C997] via-[#07b663] to-[#A1DF0A] px-6 py-3 text-sm font-bold text-[#0F3F1D] opacity-80">
                              Learn More
                              <span aria-hidden>→</span>
                            </span>
                          )}
                        </div>
                      ) : null}
                    </div>
                  </article>
                </div>

                {/* Desktop pagination under card */}
                <div className="mt-4 hidden lg:block">
                  <p className="sr-only">
                    Service {activeIndex + 1} of {total}
                  </p>
                  <div className="mb-2 text-sm font-semibold tabular-nums text-white sm:text-base">
                    {formatIndex(activeIndex)}
                    <span className="text-white/45"> / </span>
                    {String(total).padStart(2, '0')}
                  </div>
                  <div className="flex gap-1.5" role="tablist" aria-label="Service progress">
                    {cards.map((card, index) => (
                      <button
                        key={`progress-desktop-${card.id}`}
                        type="button"
                        role="tab"
                        aria-selected={index === activeIndex}
                        aria-label={`Show ${card.title}`}
                        onClick={() => selectIndex(index)}
                        className={`h-1 flex-1 rounded-full transition-colors ${
                          index === activeIndex ? 'bg-[#A1DF0A]' : 'bg-white/25 hover:bg-white/40'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Arrows: horizontal under card on mobile; vertical beside card on lg+ */}
              <div className="mt-4 flex items-center gap-3 lg:mt-0 lg:shrink-0 lg:flex-col lg:justify-center">
                <button
                  type="button"
                  aria-label="Previous service"
                  onClick={goPrev}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/40 bg-black/30 text-white backdrop-blur-md transition hover:border-white hover:bg-black/45"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                    <path
                      d="M10 3 5 8l5 5"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>

                {/* Mobile pagination between arrows */}
                <div className="min-w-0 flex-1 lg:hidden">
                  <p className="sr-only">
                    Service {activeIndex + 1} of {total}
                  </p>
                  <div className="mb-2 text-center text-sm font-semibold tabular-nums text-white">
                    {formatIndex(activeIndex)}
                    <span className="text-white/45"> / </span>
                    {String(total).padStart(2, '0')}
                  </div>
                  <div className="flex gap-1.5" role="tablist" aria-label="Service progress">
                    {cards.map((card, index) => (
                      <button
                        key={`progress-mobile-${card.id}`}
                        type="button"
                        role="tab"
                        aria-selected={index === activeIndex}
                        aria-label={`Show ${card.title}`}
                        onClick={() => selectIndex(index)}
                        className={`h-1 flex-1 rounded-full transition-colors ${
                          index === activeIndex ? 'bg-[#A1DF0A]' : 'bg-white/25 hover:bg-white/40'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  aria-label="Next service"
                  onClick={goNext}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#07b663] to-[#A1DF0A] text-[#0F3F1D] shadow-[0_0_18px_rgba(161,223,10,0.45)] transition hover:brightness-110"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                    <path
                      d="m6 3 5 5-5 5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
