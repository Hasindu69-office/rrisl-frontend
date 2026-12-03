'use client';

import React, { useRef, useState, useEffect } from 'react';
import Link from 'next/link';
import { addLocaleToUrl } from '@/app/lib/locale';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  variant?: 'light' | 'dark';
  align?: 'start' | 'center';
  showHomeIcon?: boolean;
  className?: string;
  locale?: string;
}

function HomeIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M3.75 10.5L12 3.75L20.25 10.5V19.5A.75.75 0 0 1 19.5 20.25H14.25V14.25H9.75V20.25H4.5A.75.75 0 0 1 3.75 19.5V10.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Breadcrumb({
  items,
  variant = 'light',
  align = 'start',
  showHomeIcon = false,
  className = '',
  locale = 'en',
}: BreadcrumbProps) {
  const isDark = variant === 'dark';
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [scrollDistance, setScrollDistance] = useState(0);

  const getLocalizedUrl = (url: string) => {
    if (url.startsWith('http') || url.startsWith('//')) {
      return url;
    }
    return addLocaleToUrl(url, locale);
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const checkOverflow = () => {
      if (containerRef.current && contentRef.current) {
        const containerWidth = containerRef.current.clientWidth;
        const contentWidth = contentRef.current.scrollWidth;
        if (contentWidth > containerWidth) {
          setScrollDistance(contentWidth - containerWidth);
        } else {
          setScrollDistance(0);
        }
      }
    };

    checkOverflow();

    const resizeObserver = new ResizeObserver(() => {
      checkOverflow();
    });

    if (containerRef.current) resizeObserver.observe(containerRef.current);
    if (contentRef.current) resizeObserver.observe(contentRef.current);

    window.addEventListener('resize', checkOverflow);

    const timer = setTimeout(checkOverflow, 200);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', checkOverflow);
      clearTimeout(timer);
    };
  }, [items, showHomeIcon]);

  const isOverflowing = scrollDistance > 0;
  const justifyClass = align === 'center' && !isOverflowing ? 'justify-center' : 'justify-start';
  const homeHref = getLocalizedUrl('/');
  const separatorClass = isDark ? 'text-[#042012]/50' : 'text-white/60';

  return (
    <div
      ref={containerRef}
      className={`overflow-hidden w-full ${className}`}
    >
      {isOverflowing && (
        <style dangerouslySetInnerHTML={{ __html: `
          @keyframes marqueeBounce-${scrollDistance} {
            0%, 15% {
              transform: translateX(0);
            }
            85%, 100% {
              transform: translateX(-${scrollDistance}px);
            }
          }
          .custom-marquee-active {
            will-change: transform;
            animation: marqueeBounce-${scrollDistance} 8s ease-in-out infinite alternate;
          }
          .custom-marquee-active:hover,
          .custom-marquee-active:active {
            animation-play-state: paused;
          }
          @media (prefers-reduced-motion: reduce) {
            .custom-marquee-active {
              animation: none !important;
              transform: none !important;
            }
          }
        `}} />
      )}
      <nav
        ref={contentRef}
        className={`flex items-center gap-x-2 text-sm md:text-base ${isDark ? 'text-[#042012]' : 'text-white'} ${
          isOverflowing ? 'w-max custom-marquee-active' : 'w-full'
        } ${justifyClass} whitespace-nowrap`}
        aria-label="Breadcrumb"
      >
        {showHomeIcon && (
          <Link
            href={homeHref}
            className={`inline-flex shrink-0 items-center transition-colors ${
              isDark ? 'hover:text-[#042012]/80' : 'hover:text-white/80'
            }`}
            aria-label="Home"
          >
            <HomeIcon className="h-4 w-4 sm:h-[1.05rem] sm:w-[1.05rem]" />
          </Link>
        )}

        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <React.Fragment key={`${item.label}-${index}`}>
              {item.href && !isLast ? (
                <Link
                  href={getLocalizedUrl(item.href)}
                  className={`transition-colors ${isDark ? 'hover:text-[#042012]/80' : 'hover:text-white/80'}`}
                >
                  {item.label}
                </Link>
              ) : (
                <span className={isLast ? 'text-[#A1DF0A]' : isDark ? 'text-[#042012]/80' : 'text-white/80'}>
                  {item.label}
                </span>
              )}
              {!isLast && (
                <span className={separatorClass} aria-hidden="true">
                  &gt;
                </span>
              )}
            </React.Fragment>
          );
        })}
      </nav>
    </div>
  );
}
