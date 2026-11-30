'use client';

import { useLayoutEffect, useRef } from 'react';
import { BookOpenText } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { LibraryArticleFeatureViewModel } from '@/app/lib/library/pageData';
import Button from '../ui/Button';
import GradientTag from '../ui/GradientTag';

interface LibraryArticleFeatureSectionProps {
  article: LibraryArticleFeatureViewModel;
}

gsap.registerPlugin(ScrollTrigger);

function BookPageLines({ denser = false }: { denser?: boolean }) {
  const widths = denser
    ? ['94%', '88%', '91%', '76%', '90%', '84%', '70%', '87%', '62%']
    : ['90%', '84%', '92%', '68%', '86%', '78%', '88%', '72%'];

  return (
    <div className="space-y-2" aria-hidden="true">
      {widths.map((width, index) => (
        <div
          key={`${width}-${index}`}
          className="h-[5px] rounded-full bg-[#1C3D28]/14"
          style={{ width }}
        />
      ))}
    </div>
  );
}

function FeaturedBookPreview({
  title,
  buttonLabel,
  documentUrl,
}: {
  title: string;
  buttonLabel: string;
  documentUrl: string;
}) {
  const hasDocument = Boolean(documentUrl);
  const shortTitle =
    title.length > 42 ? `${title.slice(0, 40).trim()}…` : title;

  const bookInner = (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-3 left-[8%] right-[8%] h-6 rounded-[50%] bg-black/35 blur-md"
      />

      <div className="relative mx-auto w-full max-w-[300px] [perspective:1000px]">
        <div className="relative flex min-h-[250px] overflow-hidden rounded-[4px_14px_14px_4px] bg-[#F7F3E8] shadow-[0_22px_48px_rgba(0,0,0,0.28)] transition duration-500 group-hover:-translate-y-1 group-hover:shadow-[0_30px_60px_rgba(0,0,0,0.34)] md:min-h-[280px]">
          <div className="relative w-[42%] border-r border-[#D7CFBE] bg-[linear-gradient(180deg,#1B4A2A_0%,#0F3F1D_55%,#123820_100%)] px-3 py-4 text-white">
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-[10px] bg-[linear-gradient(90deg,rgba(0,0,0,0.35),transparent)]"
            />
            <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#A1DF0A]">
              RRISL Library
            </p>
            <p className="mt-4 text-[12px] font-semibold leading-5 text-white/95 md:text-[13px] md:leading-6">
              {shortTitle}
            </p>
            <div className="mt-auto pt-8">
              <div className="h-px w-10 bg-[#A1DF0A]/70" />
              <p className="mt-3 text-[10px] leading-4 text-white/70">
                Library &amp; Publication Unit
              </p>
              <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.12em] text-[#A1DF0A]/90">
                PDF Article
              </p>
            </div>
          </div>

          <div className="relative flex-1 bg-[linear-gradient(90deg,#EFE8D8_0%,#FBF8F0_14%,#FFFcf5_100%)] px-3.5 py-4">
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-4 bg-[linear-gradient(90deg,rgba(70,55,30,0.16),transparent)]"
            />
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6B7B70]">
              Inside preview
            </p>
            <BookPageLines denser />
            <div className="mt-4 rounded-[10px] border border-[#E2D9C6] bg-[#F3EDDF]/80 p-2.5">
              <p className="line-clamp-3 text-[11px] leading-4 text-[#3E4A40]">
                {title}
              </p>
            </div>
          </div>
        </div>
      </div>

      {hasDocument ? (
        <span className="mt-5 inline-flex min-h-10 min-w-[160px] items-center justify-center rounded-[30px] border border-[#A1DF0A] px-6 text-sm font-medium text-[#A1DF0A] transition duration-300 group-hover:border-[#2E7D32] group-hover:bg-[#2E7D32] group-hover:text-white">
          {buttonLabel}
        </span>
      ) : null}
    </>
  );

  if (!hasDocument) {
    return (
      <div className="relative mx-auto flex w-full max-w-[340px] flex-col items-center">
        {bookInner}
      </div>
    );
  }

  return (
    <a
      href={documentUrl}
      target="_blank"
      rel="noreferrer"
      className="group relative mx-auto flex w-full max-w-[340px] flex-col items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A1DF0A] focus-visible:ring-offset-4 focus-visible:ring-offset-[#0F3F1D]"
      aria-label={`${buttonLabel}: ${title}`}
    >
      {bookInner}
    </a>
  );
}

export default function LibraryArticleFeatureSection({
  article,
}: LibraryArticleFeatureSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const hasDocument = Boolean(article.documentUrl);

  useLayoutEffect(() => {
    if (typeof window === 'undefined' || !sectionRef.current || !panelRef.current) {
      return;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const sectionNode = sectionRef.current;
    const panelNode = panelRef.current;

    const context = gsap.context(() => {
      gsap.set(panelNode, { autoAlpha: 0, y: 32, scale: 0.985 });

      ScrollTrigger.create({
        trigger: sectionNode,
        start: 'top 86%',
        once: true,
        onEnter: () => {
          gsap.to(panelNode, {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.95,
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
      className="relative overflow-hidden bg-white px-4 pt-8 pb-56 md:px-6 md:pt-10 md:pb-64 lg:px-36 lg:pt-12 lg:pb-72"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C5DBB8] to-transparent"
      />

      <div ref={panelRef} className="relative mx-auto w-full max-w-[1440px]">
        <div className="relative overflow-hidden rounded-[28px] border border-[#1F4A2E]/20 bg-[linear-gradient(135deg,#0F3F1D_0%,#1A4F2A_42%,#163820_100%)] shadow-[0_28px_70px_rgba(15,63,29,0.28)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-[#A1DF0A]/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 left-10 h-64 w-64 rounded-full bg-[#20C997]/18 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 hidden w-[42%] bg-[radial-gradient(circle_at_70%_40%,rgba(161,223,10,0.16),transparent_62%)] lg:block"
          />

          <div className="relative grid gap-8 p-6 md:p-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(260px,0.85fr)] lg:items-center lg:gap-10 lg:p-10">
            <div className="min-w-0">
              <GradientTag
                text={article.eyebrow}
                backgroundColor="rgba(15, 63, 29, 0.55)"
                textColor="#A1DF0A"
                padding="px-4 py-1.5"
              />

              <div className="mt-5 flex items-start gap-4">
                <span className="mt-1 hidden h-12 w-12 shrink-0 items-center justify-center rounded-[14px] border border-white/15 bg-white/10 text-[#A1DF0A] sm:inline-flex">
                  <BookOpenText className="h-6 w-6" strokeWidth={1.8} aria-hidden="true" />
                </span>
                <h2 className="max-w-[34ch] font-semibold leading-[1.35] text-white [font-size:clamp(1.35rem,2.4vw,2.15rem)]">
                  {article.title}
                </h2>
              </div>

              {article.supportingText ? (
                <p className="mt-5 max-w-[58ch] text-[14px] leading-7 text-white/78 md:text-[15px] md:leading-8">
                  {article.supportingText}
                </p>
              ) : null}

              {hasDocument ? (
                <div className="mt-7">
                  <a
                    href={article.documentUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex"
                  >
                    <Button variant="primary" size="md" className="min-w-[180px]">
                      {article.buttonLabel}
                    </Button>
                  </a>
                </div>
              ) : (
                <p className="mt-7 text-[13px] font-medium text-white/55 md:text-[14px]">
                  Article document will appear here once uploaded in the admin dashboard.
                </p>
              )}
            </div>

            <FeaturedBookPreview
              title={article.title}
              buttonLabel={article.buttonLabel}
              documentUrl={article.documentUrl}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
