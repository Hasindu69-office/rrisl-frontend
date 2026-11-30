'use client';

import { useLayoutEffect, useRef } from 'react';
import {
  BookMarked,
  BookOpen,
  FileSearch,
  FileText,
  Globe,
  Layers,
  Library,
  Newspaper,
  Printer,
  Search,
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { LibraryServicesViewModel } from '@/app/lib/library/pageData';
import Button from '../ui/Button';
import GradientTag from '../ui/GradientTag';
import GradientTitle from '../ui/GradientTitle';

gsap.registerPlugin(ScrollTrigger);

interface LibraryServicesSectionProps {
  services: LibraryServicesViewModel;
}

function resolveServiceIcon(title: string) {
  const normalized = title.toLowerCase();
  const iconProps = { className: 'h-5 w-5', strokeWidth: 1.9 } as const;

  if (normalized.includes('inter-library') || normalized.includes('inter library')) {
    return <Library {...iconProps} />;
  }
  if (normalized.includes('document delivery')) {
    return <FileText {...iconProps} />;
  }
  if (normalized.includes('lending')) {
    return <BookOpen {...iconProps} />;
  }
  if (normalized.includes('reference')) {
    return <BookMarked {...iconProps} />;
  }
  if (normalized.includes('photocopy')) {
    return <Printer {...iconProps} />;
  }
  if (normalized.includes('indexing')) {
    return <Layers {...iconProps} />;
  }
  if (normalized.includes('content pages')) {
    return <Newspaper {...iconProps} />;
  }
  if (normalized.includes('current awareness')) {
    return <FileSearch {...iconProps} />;
  }
  if (normalized.includes('selective') || normalized.includes('sdi')) {
    return <Search {...iconProps} />;
  }
  if (normalized.includes('internet')) {
    return <Globe {...iconProps} />;
  }

  return <BookOpen {...iconProps} />;
}

export default function LibraryServicesSection({
  services,
}: LibraryServicesSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    if (typeof window === 'undefined' || !sectionRef.current || !gridRef.current) {
      return;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const sectionNode = sectionRef.current;
    const cards = gridRef.current.querySelectorAll<HTMLElement>('[data-library-service-card]');

    if (!cards.length) {
      return;
    }

    const context = gsap.context(() => {
      gsap.set(cards, { autoAlpha: 0, y: 22 });

      ScrollTrigger.create({
        trigger: sectionNode,
        start: 'top 84%',
        once: true,
        onEnter: () => {
          gsap.to(cards, {
            autoAlpha: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.06,
            ease: 'power3.out',
            clearProps: 'opacity,visibility,transform',
          });
        },
      });

      ScrollTrigger.refresh();
    }, sectionNode);

    return () => context.revert();
  }, [services.items.length]);

  return (
    <section
      ref={sectionRef}
      className="bg-[#F6F8F3] px-4 py-10 md:px-6 md:py-12 lg:px-36 lg:py-14"
    >
      <div className="mx-auto w-full max-w-[1440px]">
        <div className="mb-6 max-w-[720px] md:mb-8">
          <GradientTag
            text={services.header.eyebrow}
            backgroundColor="transparent"
            padding="px-4 py-1.5"
          />
          <GradientTitle
            part1={services.header.part1}
            part2={services.header.part2}
            lineBreak={false}
            align={services.header.align}
            size="custom"
            customSize="clamp(1.85rem, 2.6vw, 2.85rem)"
            className="mt-3 leading-[1.15] tracking-[-0.02em]"
          />
        </div>

        <div
          ref={gridRef}
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
        >
          {services.items.map((service) => {
            const hasRequestForm = Boolean(service.requestFormUrl);

            return (
              <article
                key={service.id}
                data-library-service-card
                className={`flex h-full flex-col rounded-[18px] border p-4 shadow-[0_10px_28px_rgba(15,63,29,0.04)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_36px_rgba(15,63,29,0.08)] ${
                  hasRequestForm
                    ? 'border-[#C5DBB8] bg-[linear-gradient(160deg,#FFFFFF_0%,#F3FAEF_100%)]'
                    : 'border-[#E2E9DD] bg-white'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] ${
                      hasRequestForm
                        ? 'bg-[#0F3F1D] text-[#A1DF0A]'
                        : 'bg-[#E8F6E1] text-[#2E7D32]'
                    }`}
                  >
                    {resolveServiceIcon(service.title)}
                  </span>
                  <div className="min-w-0 pt-0.5">
                    <h3 className="text-[15px] font-semibold leading-snug text-[#0F3F1D] md:text-[16px]">
                      {service.title}
                    </h3>
                    {service.description ? (
                      <p className="mt-1.5 text-[12px] leading-5 text-[#546F7A] md:text-[13px]">
                        {service.description}
                      </p>
                    ) : null}
                  </div>
                </div>

                {hasRequestForm ? (
                  <div className="mt-auto pt-4">
                    <a
                      href={service.requestFormUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex w-full"
                    >
                      <Button variant="outline" size="sm" className="w-full border-[#2E7D32] text-[#2E7D32]">
                        {service.requestFormLabel}
                      </Button>
                    </a>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
