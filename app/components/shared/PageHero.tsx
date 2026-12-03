import React from 'react';
import Image from 'next/image';
import Header from '../header/Header';
import Breadcrumb, { BreadcrumbItem } from './Breadcrumb';
import styles from './PageHero.module.css';
import PageHeroBackground from './PageHeroBackground';

interface PageHeroProps {
  title: string;
  breadcrumbItems: BreadcrumbItem[];
  backgroundImage?: string;
  backgroundImageAlt?: string;
  locale?: string;
}

function splitHeroTitle(title: string): { lead: string | null; emphasis: string } {
  const normalized = title.trim().replace(/\s+/g, ' ');
  if (!normalized) {
    return { lead: null, emphasis: title };
  }

  const lastSpaceIndex = normalized.lastIndexOf(' ');
  if (lastSpaceIndex === -1) {
    return { lead: null, emphasis: normalized };
  }

  return {
    lead: normalized.slice(0, lastSpaceIndex),
    emphasis: normalized.slice(lastSpaceIndex + 1),
  };
}

export default async function PageHero({
  title,
  breadcrumbItems,
  backgroundImage = '/images/aboutus_heroimg.jpg',
  backgroundImageAlt = 'Page background',
  locale = 'en',
}: PageHeroProps) {
  const { lead, emphasis } = splitHeroTitle(title);

  return (
    <section
      className={`${styles.heroRoot} relative z-[150] min-h-[220px] sm:min-h-[280px] md:min-h-[360px] lg:min-h-[440px] xl:min-h-[480px] flex flex-col overflow-visible`}
    >
      <div className={`${styles.backgroundReveal} absolute inset-0 z-0 overflow-hidden`}>
        <PageHeroBackground
          src={backgroundImage}
          alt={backgroundImageAlt}
          fallbackSrc="/images/aboutus_heroimg.jpg"
        />
        <Image
          src="/images/NewBannerRRISL.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-left pointer-events-none select-none"
          aria-hidden="true"
        />
      </div>

      <div className="relative z-[160]">
        <Header locale={locale} />
      </div>

      <div className="relative z-10 flex flex-1 items-center">
        <div className="container mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 md:px-8 md:py-10 lg:px-10 lg:py-12">
          <div className="ml-[2%] flex max-w-[min(88%,36rem)] flex-col items-start text-left sm:ml-[3%] md:ml-[5%] md:max-w-[40rem] lg:ml-[6%] lg:max-w-[44rem] xl:ml-[7%]">
            <h1 className={`${styles.titleReveal} text-white`}>
              {lead ? (
                <>
                  <span className="block text-2xl font-medium leading-tight sm:text-3xl md:text-4xl lg:text-5xl">
                    {lead}
                  </span>
                  <span className="mt-1 block text-3xl font-bold leading-tight sm:text-4xl md:text-5xl lg:text-6xl">
                    {emphasis}
                  </span>
                </>
              ) : (
                <span className="block text-3xl font-bold leading-tight sm:text-4xl md:text-5xl lg:text-6xl">
                  {emphasis}
                </span>
              )}
            </h1>

            {breadcrumbItems.length > 0 && (
              <div className={`${styles.breadcrumbReveal} mt-4 w-full md:mt-5`}>
                <Breadcrumb
                  items={breadcrumbItems}
                  variant="light"
                  align="start"
                  showHomeIcon
                  locale={locale}
                  className="pointer-events-auto text-xs sm:text-sm md:text-base"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
