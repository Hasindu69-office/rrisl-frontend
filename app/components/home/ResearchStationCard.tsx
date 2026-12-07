'use client';

import React from 'react';
import Image from 'next/image';
import { isLocalhostAssetUrl } from '@/app/lib/strapi';
import StatBox from './StatBox';

// Gradient-stroke MapPinCheck icon (provided SVG)
function MapPinCheckGradientIcon() {
  return (
    <svg
      width="41"
      height="41"
      viewBox="0 0 41 41"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="pinGradientProvided" x1="6.83334" y1="20.4996" x2="37.5833" y2="20.4996" gradientUnits="userSpaceOnUse">
          <stop offset="0.0288462" stopColor="#20C997" />
          <stop offset="1" stopColor="#A1DF0A" />
        </linearGradient>
      </defs>
      <path
        d="M33.1929 22.0971C33.8028 20.4452 34.1667 18.7573 34.1667 17.0832C34.1667 13.4585 32.7268 9.98238 30.1638 7.41938C27.6008 4.85638 24.1246 3.4165 20.5 3.4165C16.8754 3.4165 13.3992 4.85638 10.8362 7.41938C8.27322 9.98238 6.83334 13.4585 6.83334 17.0832C6.83334 25.6129 16.2958 34.4962 19.4733 37.2398C19.7693 37.4624 20.1296 37.5827 20.5 37.5827C20.8704 37.5827 21.2307 37.4624 21.5267 37.2398C21.9967 36.8331 22.4597 36.4185 22.9156 35.9961M27.3333 30.7498L30.75 34.1665L37.5833 27.3332M25.625 17.0832C25.625 19.9136 23.3305 22.2082 20.5 22.2082C17.6696 22.2082 15.375 19.9136 15.375 17.0832C15.375 14.2527 17.6696 11.9582 20.5 11.9582C23.3305 11.9582 25.625 14.2527 25.625 17.0832Z"
        stroke="url(#pinGradientProvided)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface ResearchStationData {
  images: {
    leftVertical: string;
    topRight: string;
    bottomRight: string;
    rightVertical: string;
  };
  title: string;
  description: string;
  stats?: Array<{
    value: string;
    label: string;
  }>;
  actions: string[];
}

interface ResearchStationCardProps {
  stationData: ResearchStationData;
  animationPhase?: 'idle' | 'exiting' | 'entering';
  prefersReducedMotion?: boolean;
  className?: string;
}

/**
 * ResearchStationCard Component
 * Displays research station information with images, stats, and actions
 * Features smooth transitions when data changes
 */
export default function ResearchStationCard({
  stationData,
  animationPhase = 'idle',
  prefersReducedMotion = false,
  className = '',
}: ResearchStationCardProps) {
  const stats = stationData.stats || [];
  const useUnoptimizedLeftImage = isLocalhostAssetUrl(stationData.images.leftVertical);
  const useUnoptimizedTopImage = isLocalhostAssetUrl(stationData.images.topRight);
  const useUnoptimizedBottomImage = isLocalhostAssetUrl(stationData.images.bottomRight);
  const useUnoptimizedRightImage = isLocalhostAssetUrl(stationData.images.rightVertical);
  const cardTransform = prefersReducedMotion
    ? 'translateX(0)'
    : animationPhase === 'exiting'
      ? 'translateX(-16px)'
      : animationPhase === 'entering'
        ? 'translateX(24px)'
        : 'translateX(0)';
  const cardOpacity = prefersReducedMotion
    ? 1
    : animationPhase === 'exiting'
      ? 0
      : animationPhase === 'entering'
        ? 0
        : 1;
  const cardTransitionDuration = prefersReducedMotion
    ? '0ms'
    : animationPhase === 'exiting'
      ? '180ms'
      : '320ms';

  return (
    <div
      className={`relative rounded-2xl p-4 md:p-6 xl:p-8 w-full max-w-full min-w-0 h-auto ${className}`}
      style={{
        opacity: cardOpacity,
        transform: cardTransform,
        transition: prefersReducedMotion
          ? 'none'
          : `opacity ${cardTransitionDuration} cubic-bezier(0.22,1,0.36,1), transform ${cardTransitionDuration} cubic-bezier(0.22,1,0.36,1)`,
        willChange: prefersReducedMotion ? 'auto' : 'opacity, transform',
        background: 'transparent',
      }}
    >
      {/* Gradient Border */}
      <div
        className="pointer-events-none absolute inset-0 rounded-2xl"
        style={{
          padding: '2px',
          background: 'linear-gradient(135deg, #20C997, #A1DF0A)',
          WebkitMask:
            'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
          borderRadius: '16px',
        }}
      />

      {/* Image Grid - Responsive Section */}
      <div className="relative mb-6 md:mb-8 xl:mb-6 2xl:mb-10 min-w-0">
        {/* Desktop fluid collage (lg+) — mirrors original 3-column layout without fixed px widths */}
        <div
          className="hidden lg:grid w-full max-w-[820px] mx-auto gap-x-2.5 xl:gap-x-[10px] gap-y-4 xl:gap-y-4 2xl:gap-y-[22px]"
          style={{
            gridTemplateColumns: 'minmax(0,1.05fr) minmax(0,1.36fr) minmax(0,1.05fr)',
            gridTemplateAreas: `
              "left top right"
              "left bottom right"
            `,
          }}
        >
          <div
            key={`left-${stationData.images.leftVertical}`}
            className="relative h-full min-h-[160px] xl:min-h-[145px] 2xl:min-h-[185px] overflow-hidden rounded-[24px] xl:rounded-[30px]"
            style={{ gridArea: 'left' }}
          >
            <Image
              src={stationData.images.leftVertical}
              alt={stationData.title}
              fill
              sizes="(min-width: 1280px) 20vw, 28vw"
              className="object-cover"
              unoptimized={useUnoptimizedLeftImage}
            />
          </div>

          <div
            key={`top-${stationData.images.topRight}`}
            className="relative aspect-[281/139] overflow-hidden rounded-[24px] xl:rounded-[30px]"
            style={{ gridArea: 'top' }}
          >
            <Image
              src={stationData.images.topRight}
              alt={stationData.title}
              fill
              sizes="(min-width: 1280px) 24vw, 34vw"
              className="object-cover"
              unoptimized={useUnoptimizedTopImage}
            />
          </div>

          <div
            key={`bottom-${stationData.images.bottomRight}`}
            className="relative aspect-[281/139] overflow-hidden rounded-[24px] xl:rounded-[30px]"
            style={{ gridArea: 'bottom' }}
          >
            <Image
              src={stationData.images.bottomRight}
              alt={stationData.title}
              fill
              sizes="(min-width: 1280px) 24vw, 34vw"
              className="object-cover"
              unoptimized={useUnoptimizedBottomImage}
            />
          </div>

          <div
            key={`right-${stationData.images.rightVertical}`}
            className="relative h-full min-h-[160px] xl:min-h-[145px] 2xl:min-h-[185px] overflow-hidden rounded-[24px] xl:rounded-[30px]"
            style={{ gridArea: 'right' }}
          >
            <Image
              src={stationData.images.rightVertical}
              alt={stationData.title}
              fill
              sizes="(min-width: 1280px) 20vw, 28vw"
              className="object-cover"
              unoptimized={useUnoptimizedRightImage}
            />
          </div>
        </div>

        {/* Mobile/Tablet collage — compact 3-column layout so images stay UI-friendly */}
        <div
          className="lg:hidden grid w-full gap-1.5 sm:gap-2 p-1"
          style={{
            gridTemplateColumns: 'minmax(0,0.95fr) minmax(0,1.25fr) minmax(0,0.95fr)',
            gridTemplateAreas: `
              "left top right"
              "left bottom right"
            `,
          }}
        >
          <div
            className="relative h-full min-h-[96px] sm:min-h-[112px] md:min-h-[132px] overflow-hidden rounded-[14px] sm:rounded-[18px]"
            style={{ gridArea: 'left' }}
          >
            <Image
              src={stationData.images.leftVertical}
              alt=""
              fill
              className="object-cover"
              unoptimized={useUnoptimizedLeftImage}
            />
          </div>
          <div
            className="relative aspect-[16/10] overflow-hidden rounded-[14px] sm:rounded-[18px]"
            style={{ gridArea: 'top' }}
          >
            <Image
              src={stationData.images.topRight}
              alt=""
              fill
              className="object-cover"
              unoptimized={useUnoptimizedTopImage}
            />
          </div>
          <div
            className="relative aspect-[16/10] overflow-hidden rounded-[14px] sm:rounded-[18px]"
            style={{ gridArea: 'bottom' }}
          >
            <Image
              src={stationData.images.bottomRight}
              alt=""
              fill
              className="object-cover"
              unoptimized={useUnoptimizedBottomImage}
            />
          </div>
          <div
            className="relative h-full min-h-[96px] sm:min-h-[112px] md:min-h-[132px] overflow-hidden rounded-[14px] sm:rounded-[18px]"
            style={{ gridArea: 'right' }}
          >
            <Image
              src={stationData.images.rightVertical}
              alt=""
              fill
              className="object-cover"
              unoptimized={useUnoptimizedRightImage}
            />
          </div>
        </div>
      </div>

      <div className="px-2 md:px-0 xl:pl-4 2xl:pl-[50px] min-w-0 overflow-hidden">
        {/* Title with Icon */}
        <div className="flex items-center gap-3 mb-3 md:mb-4 min-w-0">
          <div className="shrink-0 scale-75 md:scale-100 origin-left">
            <MapPinCheckGradientIcon />
          </div>
          <h3 className="text-white font-semibold text-[20px] md:text-[24px] xl:text-[26px] 2xl:text-[30px] leading-tight md:leading-[128%] min-w-0 break-words">
            {stationData.title}
          </h3>
        </div>

        {/* Description */}
        <p className="text-white/80 mb-4 md:mb-6 text-[14px] md:text-[16px] xl:text-[16px] 2xl:text-[18px] leading-relaxed md:leading-[1.7] xl:leading-[28px] 2xl:leading-[35px] font-normal break-words">
          {stationData.description}
        </p>

        {/* Stats Grid - Responsive columns */}
        {stats.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3 md:gap-4 xl:gap-2 mb-6 md:mb-8 pr-2">
            {stats.map((stat, index) => (
              <StatBox key={index} value={stat.value} label={stat.label} />
            ))}
          </div>
        ) : null}

        {/* Action Buttons - Responsive flow */}
        <div className="flex flex-wrap gap-2 xl:gap-[10px] mt-4 md:mt-8 xl:mt-6 2xl:mt-10 xl:ml-0 2xl:ml-[20px]">
          {stationData.actions.map((action, index) => (
            <div
              key={index}
              className="relative rounded-[30px] px-3 md:px-4 py-2 md:py-3 text-center transition-all duration-300 hover:bg-[#20C997]/10 max-w-full shrink"
            >
              <div
                className="pointer-events-none absolute inset-0 rounded-[30px]"
                style={{
                  padding: '1.5px',
                  background: 'linear-gradient(135deg, #20C997, #A1DF0A)',
                  WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                  WebkitMaskComposite: 'xor',
                  maskComposite: 'exclude',
                }}
              />
              <span className="relative text-white text-[12px] md:text-[14px] font-medium leading-none break-words">
                {action}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
