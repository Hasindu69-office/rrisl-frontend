'use client';

import React from 'react';
import Image from 'next/image';
import LocationMarker from './LocationMarker';
import GradientTag from '@/app/components/ui/GradientTag';
import GradientTitle from '@/app/components/ui/GradientTitle';

interface LocationMarker {
  id: string;
  label: string;
  position: { x: number; y: number };
}

interface ResearchNetworkMapProps {
  buttonText: string;
  titlePart1: string;
  titlePart2: string;
  mapImage: string;
  locations: LocationMarker[];
  activeLocationId: string | null;
  onLocationHover: (id: string) => void;
  onLocationLeave?: () => void;
  className?: string;
}

/**
 * ResearchNetworkMap Component
 * Interactive map with location markers that trigger hover events
 * Features: "Our Research" button, title, and clickable map markers
 */
export default function ResearchNetworkMap({
  buttonText,
  titlePart1,
  titlePart2,
  mapImage,
  locations,
  activeLocationId,
  onLocationHover,
  onLocationLeave,
  className = '',
}: ResearchNetworkMapProps) {
  return (
    <div className={`flex flex-col gap-3 md:gap-5 xl:gap-3 2xl:gap-4 items-center xl:items-end w-full xl:w-auto min-w-0 max-w-full ${className}`}>
      {/* Our Research Button */}
      <div className="xl:text-right">
        <GradientTag
          text={buttonText}
          className="inline-block"
          gradientFrom="#20C997"
          gradientTo="#A1DF0A"
          backgroundColor="#FFFFFF"
          textColor="#2E7D32"
        />
      </div>

      {/* Title */}
      <div className="mb-2 md:mb-3 lg:mb-4 xl:mb-2 2xl:mb-3 w-full xl:w-[340px] 2xl:w-[460px] min-w-0">
        <GradientTitle
          part1={titlePart1}
          part2={titlePart2}
          part1Color="white"
          size="custom"
          align="center"
          className="font-bold text-[28px] md:text-[40px] xl:text-[32px] 2xl:text-[42px] xl:text-right break-words"
          style={{ lineHeight: '130%' }}
        />
      </div>

      {/* Map Container - sized to stay inside the right column on scaled/zoomed desktops */}
      <div className="relative w-full max-w-[280px] md:max-w-[360px] xl:w-[340px] xl:max-w-[340px] 2xl:w-[460px] 2xl:max-w-[460px] aspect-[635/725]">
        {/* Map Image */}
        <div className="relative w-full h-full rounded-lg overflow-hidden">
          <Image
            src={mapImage}
            alt="Sri Lanka Research Network Map"
            fill
            className="object-contain object-center"
            priority
            quality={90}
          />
        </div>

        {/* Location Markers */}
        <div className="absolute inset-0">
          {locations.map((location) => (
            <LocationMarker
              key={location.id}
              id={location.id}
              label={location.label}
              position={location.position}
              isActive={activeLocationId === location.id}
              onMouseEnter={onLocationHover}
              onMouseLeave={onLocationLeave}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

