'use client';

import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Search } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface VacancySearchBarProps {
  locale: string;
  search: string;
}

export default function VacancySearchBar({
  locale,
  search,
}: VacancySearchBarProps) {
  const searchButtonLabel = locale === 'si' ? 'සොයන්න' : locale === 'ta' ? 'தேடு' : 'Search';
  const searchLabel = locale === 'si'
    ? 'රැකියා තනතුර අනුව පුරප්පාඩු සොයන්න'
    : locale === 'ta'
      ? 'பணிப் பெயரால் காலியிடங்களைத் தேடுங்கள்'
      : 'Search vacancies by job title';
  const sectionRef = useRef<HTMLElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);

  useLayoutEffect(() => {
    if (
      typeof window === 'undefined' ||
      !sectionRef.current ||
      !formRef.current
    ) {
      return;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const sectionNode = sectionRef.current;
    const formNode = formRef.current;

    const context = gsap.context(() => {
      gsap.fromTo(
        formNode,
        {
          autoAlpha: 0,
          y: 20,
        },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.68,
          ease: 'power3.out',
          clearProps: 'opacity,visibility,transform',
          scrollTrigger: {
            trigger: sectionNode,
            start: 'top 84%',
            once: true,
          },
        }
      );

      ScrollTrigger.refresh();
    }, sectionNode);

    return () => context.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative bg-white px-4 py-6 md:px-6 md:py-8 lg:px-36"
    >
      <div className="mx-auto flex w-full max-w-[1480px] justify-end">
        <form
          ref={formRef}
          action="/vacancy"
          method="get"
          role="search"
          className="flex w-full max-w-[460px] items-stretch gap-2"
        >
          <input type="hidden" name="locale" value={locale} />

          <label htmlFor="vacancy-search" className="sr-only">
            {searchLabel}
          </label>

          <input
            id="vacancy-search"
            name="search"
            type="search"
            defaultValue={search}
            placeholder={searchLabel}
            maxLength={100}
            className="h-11 min-w-0 flex-1 rounded-md border border-[#CBD5D1] bg-white px-3 text-sm text-[#1F2937] outline-none placeholder:text-[#6B7280] focus:border-[#2E7D32] focus:ring-2 focus:ring-[#2E7D32]/20 md:h-12"
          />

          <button
            type="submit"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-[#2E7D32] px-4 text-sm font-medium text-white transition-colors hover:bg-[#256629] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E7D32] focus-visible:ring-offset-2 md:h-12"
          >
            <Search
              className="h-4 w-4"
              strokeWidth={2}
              aria-hidden="true"
            />
            <span className="hidden sm:inline">{searchButtonLabel}</span>
            <span className="sr-only sm:hidden">{searchButtonLabel}</span>
          </button>
        </form>
      </div>
    </section>
  );
}
