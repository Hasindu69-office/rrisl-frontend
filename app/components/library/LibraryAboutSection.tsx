'use client';

import { useLayoutEffect, useRef } from 'react';
import { CheckCircle2 } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type {
  LibraryAboutViewModel,
  LibraryActivitiesViewModel,
} from '@/app/lib/library/pageData';
import GradientTag from '../ui/GradientTag';
import GradientTitle from '../ui/GradientTitle';

gsap.registerPlugin(ScrollTrigger);

interface LibraryAboutSectionProps {
  about: LibraryAboutViewModel;
  activities: LibraryActivitiesViewModel;
}

export default function LibraryAboutSection({
  about,
  activities,
}: LibraryAboutSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const aboutRef = useRef<HTMLDivElement | null>(null);
  const activitiesRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    if (
      typeof window === 'undefined' ||
      !sectionRef.current ||
      !aboutRef.current ||
      !activitiesRef.current
    ) {
      return;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const sectionNode = sectionRef.current;
    const aboutNode = aboutRef.current;
    const activitiesNode = activitiesRef.current;

    const context = gsap.context(() => {
      gsap.set(aboutNode, { autoAlpha: 0, x: -36 });
      gsap.set(activitiesNode, { autoAlpha: 0, x: 40 });

      ScrollTrigger.create({
        trigger: sectionNode,
        start: 'top 88%',
        once: true,
        onEnter: () => {
          gsap.to(aboutNode, {
            autoAlpha: 1,
            x: 0,
            duration: 0.95,
            ease: 'power3.out',
            clearProps: 'opacity,visibility,transform',
          });
          gsap.to(activitiesNode, {
            autoAlpha: 1,
            x: 0,
            duration: 0.95,
            delay: 0.12,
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
      className="relative overflow-hidden bg-white px-4 pt-10 pb-8 md:px-6 md:pt-12 md:pb-10 lg:px-36 lg:pt-14 lg:pb-12"
    >
      <div className="relative mx-auto grid w-full max-w-[1440px] gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(300px,0.85fr)] lg:items-start lg:gap-10">
        <div ref={aboutRef} className="min-w-0">
          <GradientTag
            text={about.header.eyebrow}
            backgroundColor="transparent"
            padding="px-4 py-1.5"
          />
          <GradientTitle
            part1={about.header.part1}
            part2={about.header.part2}
            lineBreak={false}
            align={about.header.align}
            size="custom"
            customSize="clamp(1.85rem, 2.6vw, 2.85rem)"
            className="mt-3 leading-[1.15] tracking-[-0.02em]"
          />
          <div className="mt-5 space-y-4 text-[15px] leading-[1.85] text-[#26362B] md:mt-6 md:text-[16px] md:leading-[1.9]">
            {about.paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 48)} className="max-w-[720px] text-justify">
                {paragraph}
              </p>
            ))}
          </div>
        </div>

        <div
          ref={activitiesRef}
          className="rounded-[22px] border border-[#D8E5D2] bg-[linear-gradient(160deg,#F7FBF6_0%,#EEF7EF_100%)] p-5 shadow-[0_14px_36px_rgba(15,63,29,0.06)] md:p-6 lg:sticky lg:top-28"
        >
          <GradientTag
            text={activities.header.eyebrow}
            backgroundColor="transparent"
            padding="px-3 py-1"
          />
          <GradientTitle
            part1={activities.header.part1}
            part2={activities.header.part2}
            lineBreak={false}
            align="left"
            size="custom"
            customSize="clamp(1.35rem, 1.8vw, 1.75rem)"
            className="mt-3 leading-[1.2]"
          />
          <ul className="mt-5 space-y-3.5">
            {activities.items.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E8F6E1] text-[#2E7D32]">
                  <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
                </span>
                <p className="text-[14px] leading-6 text-[#2A3A30] md:text-[15px] md:leading-7">
                  {item}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
