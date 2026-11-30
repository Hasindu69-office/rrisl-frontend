'use client';

import { useLayoutEffect, useRef } from 'react';
import Image from 'next/image';
import { Mail, Phone } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { LibraryLibrarianViewModel } from '@/app/lib/library/pageData';
import { isLocalhostAssetUrl } from '@/app/lib/strapi';
import GradientTag from '../ui/GradientTag';
import GradientTitle from '../ui/GradientTitle';

gsap.registerPlugin(ScrollTrigger);

interface LibraryLibrarianSectionProps {
  librarian: LibraryLibrarianViewModel;
}

export default function LibraryLibrarianSection({
  librarian,
}: LibraryLibrarianSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const useUnoptimizedImage = isLocalhostAssetUrl(librarian.portraitSrc);

  useLayoutEffect(() => {
    if (typeof window === 'undefined' || !sectionRef.current || !contentRef.current) {
      return;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const sectionNode = sectionRef.current;
    const contentNode = contentRef.current;

    const context = gsap.context(() => {
      gsap.set(contentNode, { autoAlpha: 0, y: 28 });

      ScrollTrigger.create({
        trigger: sectionNode,
        start: 'top 86%',
        once: true,
        onEnter: () => {
          gsap.to(contentNode, {
            autoAlpha: 1,
            y: 0,
            duration: 0.9,
            ease: 'power3.out',
            clearProps: 'opacity,visibility,transform',
          });
        },
      });

      ScrollTrigger.refresh();
    }, sectionNode);

    return () => context.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="bg-white px-4 py-10 md:px-6 md:py-12 lg:px-36 lg:py-14"
    >
      <div ref={contentRef} className="mx-auto w-full max-w-[1440px]">
        <div className="mb-6 max-w-[720px] md:mb-8">
          <GradientTag
            text={librarian.header.eyebrow}
            backgroundColor="transparent"
            padding="px-4 py-1.5"
          />
          <GradientTitle
            part1={librarian.header.part1}
            part2={librarian.header.part2}
            lineBreak={false}
            align={librarian.header.align}
            size="custom"
            customSize="clamp(1.85rem, 2.6vw, 2.85rem)"
            className="mt-3 leading-[1.15] tracking-[-0.02em]"
          />
        </div>

        <div className="overflow-hidden rounded-[24px] border border-[#DCE6D7] bg-[linear-gradient(135deg,#F7FBF6_0%,#EEF7EF_42%,#FFFFFF_100%)] shadow-[0_16px_42px_rgba(15,63,29,0.06)]">
          <div className="grid gap-6 p-5 md:gap-7 md:p-6 lg:grid-cols-[minmax(260px,340px)_minmax(0,1fr)] lg:items-start lg:gap-8 lg:p-7">
            <div className="flex flex-col gap-4">
              <div className="relative aspect-square w-full overflow-hidden rounded-[22px] border border-white/90 bg-white shadow-[0_18px_40px_rgba(15,63,29,0.12)]">
                <Image
                  src={librarian.portraitSrc}
                  alt={librarian.portraitAlt}
                  fill
                  className="object-contain object-center"
                  sizes="(max-width: 1023px) 88vw, 340px"
                  unoptimized={useUnoptimizedImage}
                />
              </div>

              <div className="flex flex-col gap-3">
                {librarian.emails.length > 0 ? (
                  <div className="flex items-start gap-3 rounded-[16px] border border-[#E4EDE0] bg-white/90 px-3.5 py-3">
                    <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E8F6E1] text-[#2E7D32]">
                      <Mail className="h-4 w-4" strokeWidth={2.1} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#7A8C82]">
                        Email
                      </p>
                      <div className="mt-1.5 flex flex-col gap-1.5">
                        {librarian.emails.map((email) => (
                          <a
                            key={email}
                            href={`mailto:${email}`}
                            className="break-all text-[13px] font-medium text-[#1C4A2A] transition hover:text-[#0F3F1D] hover:underline md:text-[14px]"
                          >
                            {email}
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : null}

                {librarian.phone ? (
                  <a
                    href={`tel:${librarian.phone.replace(/\s+/g, '')}`}
                    className="flex items-start gap-3 rounded-[16px] border border-[#E4EDE0] bg-white/90 px-3.5 py-3 transition hover:border-[#B8CDB2] hover:shadow-[0_10px_24px_rgba(15,63,29,0.08)]"
                  >
                    <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E8F6E1] text-[#2E7D32]">
                      <Phone className="h-4 w-4" strokeWidth={2.1} aria-hidden="true" />
                    </span>
                    <span>
                      <span className="block text-[11px] font-medium uppercase tracking-[0.12em] text-[#7A8C82]">
                        Phone
                      </span>
                      <span className="mt-1 block text-[13px] font-medium text-[#1C4A2A] md:text-[14px]">
                        {librarian.phone}
                      </span>
                    </span>
                  </a>
                ) : null}
              </div>
            </div>

            <div className="flex min-w-0 flex-col">
              <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#2E7D32]">
                {librarian.role}
              </p>
              <h3 className="mt-2 text-[22px] font-semibold leading-tight text-[#0F3F1D] md:text-[26px]">
                {librarian.name}
              </h3>
              <p className="mt-2 text-[14px] leading-6 text-[#546F7A] md:text-[15px]">
                {librarian.education}
              </p>

              <div className="mt-5 space-y-3.5 border-t border-[#E4EDE0] pt-5 text-[14px] leading-7 text-[#2A3A30] md:text-[15px] md:leading-8">
                {librarian.biography.map((paragraph) => (
                  <p key={paragraph.slice(0, 48)} className="text-justify">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
