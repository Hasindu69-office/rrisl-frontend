'use client';

import { useLayoutEffect, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { isLocalhostAssetUrl } from '@/app/lib/strapi';
import GradientTag from '../ui/GradientTag';
import GradientTitle from '../ui/GradientTitle';

gsap.registerPlugin(ScrollTrigger);

export interface EstateSubstationFacilityCard {
  title: string;
  description: string;
  iconSrc: string;
  iconAlt: string;
}

export interface EstateSubstationFacilitiesContent {
  eyebrow: string;
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  cards: EstateSubstationFacilityCard[];
}

export interface EstateSubstationFacilitiesSectionProps {
  content: EstateSubstationFacilitiesContent;
}

function FacilityCard({
  title,
  description,
  iconSrc,
  iconAlt,
}: EstateSubstationFacilityCard) {
  const useUnoptimizedIcon = isLocalhostAssetUrl(iconSrc);

  return (
    <article className="h-full rounded-[16px] border border-[#E7EED6] bg-white px-4 py-5 shadow-[0_14px_32px_rgba(15,63,29,0.05)] md:rounded-[20px] md:px-6 md:py-6">
      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#A1DF0A] md:h-[48px] md:w-[48px]">
        <Image
          src={iconSrc}
          alt={iconAlt}
          width={16}
          height={24}
          className="h-6 w-4 object-contain"
          unoptimized={useUnoptimizedIcon}
        />
      </div>

      <h3 className="mt-3 text-body-lg font-medium text-[#2E7D32] md:mt-4 md:text-heading-sm">
        {title}
      </h3>

      <p className="mt-2 text-body-sm text-[#26362B] md:text-body">
        {description}
      </p>
    </article>
  );
}

export default function EstateSubstationFacilitiesSection({
  content,
}: EstateSubstationFacilitiesSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const imageRef = useRef<HTMLDivElement | null>(null);
  const introRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const useUnoptimizedImage = isLocalhostAssetUrl(content.imageSrc);

  useLayoutEffect(() => {
    if (
      typeof window === 'undefined' ||
      !sectionRef.current ||
      !imageRef.current ||
      !introRef.current
    ) {
      return;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const sectionNode = sectionRef.current;
    const imageNode = imageRef.current;
    const introNode = introRef.current;
    const orderedCardNodes = cardRefs.current.filter(
      (node): node is HTMLElement => Boolean(node)
    );

    const context = gsap.context(() => {
      gsap.set(imageNode, { autoAlpha: 0, x: -44 });
      gsap.set(introNode, { autoAlpha: 0, x: 32 });

      if (orderedCardNodes.length > 0) {
        gsap.set(orderedCardNodes, { autoAlpha: 0, y: 24 });
      }

      const timeline = gsap.timeline({
        paused: true,
        defaults: {
          ease: 'power3.out',
        },
      });

      timeline.to(imageNode, {
        autoAlpha: 1,
        x: 0,
        duration: 1.02,
        clearProps: 'opacity,visibility,transform',
      });

      timeline.to(
        introNode,
        {
          autoAlpha: 1,
          x: 0,
          duration: 0.86,
          clearProps: 'opacity,visibility,transform',
        },
        '-=0.48'
      );

      if (orderedCardNodes.length > 0) {
        timeline.to(
          orderedCardNodes,
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.64,
            stagger: 0.14,
            clearProps: 'opacity,visibility,transform',
          },
          '-=0.2'
        );
      }

      ScrollTrigger.create({
        trigger: sectionNode,
        start: 'top 84%',
        once: true,
        onEnter: () => timeline.play(0),
      });

      ScrollTrigger.refresh();
    }, sectionNode);

    return () => context.revert();
  }, [content.cards.length]);

  return (
    <section
      ref={sectionRef}
      className="bg-[#F5FCD9] px-4 py-10 md:px-6 md:py-14 lg:px-36 lg:py-16"
    >
      <div className="mx-auto grid w-full max-w-[1440px] gap-6 lg:grid-cols-[minmax(360px,0.92fr)_minmax(0,1.08fr)] lg:items-stretch lg:gap-10 xl:gap-14">
        <div ref={imageRef} className="order-2 lg:order-1 lg:h-full">
          <div className="relative overflow-hidden rounded-[24px] md:rounded-[36px] lg:h-full lg:rounded-[50px]">
            <Image
              src={content.imageSrc}
              alt={content.imageAlt}
              width={1439}
              height={740}
              className="h-[220px] w-full object-cover sm:h-[260px] md:h-[320px] lg:h-full"
              sizes="(max-width: 767px) 100vw, (max-width: 1023px) 88vw, 46vw"
              unoptimized={useUnoptimizedImage}
            />
          </div>
        </div>

        <div className="order-1 lg:order-2 lg:pt-1">
          <div ref={introRef}>
            <GradientTag
              text={content.eyebrow}
              backgroundColor="transparent"
              padding="px-4 py-1.5"
            />

            <GradientTitle
              part1=""
              part2={content.title}
              lineBreak={false}
              align="left"
              size="custom"
              className="mt-4 text-heading-lg tracking-[-0.02em] md:mt-5 md:text-display lg:text-display-lg"
            />

            <p className="mt-4 max-w-[620px] text-body-sm text-[#26362B] md:mt-5 md:text-body">
              {content.description}
            </p>
          </div>

          <div className="mt-5 grid gap-4 md:mt-7 md:grid-cols-2 md:gap-5">
            {content.cards.map((card, index) => (
              <div
                key={`${card.title}-${card.description}`}
                ref={(node) => {
                  cardRefs.current[index] = node;
                }}
                className="h-full"
              >
                <FacilityCard {...card} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
