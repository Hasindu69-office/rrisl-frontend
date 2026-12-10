import React, { Suspense } from 'react';
import Image from 'next/image';
import Header from '../header/Header';
import Breadcrumb, { BreadcrumbItem } from './Breadcrumb';
import styles from './PageHero.module.css';
import PageHeroBackground from './PageHeroBackground';

function HeaderSlotFallback() {
  // Preserve approximate header height so the hero title does not jump.
  return <div className="h-[72px] xl:h-[128px]" aria-hidden="true" />;
}

interface PageHeroProps {
  title: string;
  breadcrumbItems: BreadcrumbItem[];
  backgroundImage?: string;
  backgroundImageAlt?: string;
  locale?: string;
  titleClassName?: string;
}

export default async function PageHero({
  title,
  breadcrumbItems,
  backgroundImage = '/images/aboutus_heroimg.jpg',
  backgroundImageAlt = 'Page background',
  locale = 'en',
  titleClassName,
}: PageHeroProps) {
  return (
    <section
      className={`${styles.heroRoot} relative z-[150] min-h-[280px] sm:min-h-[320px] md:min-h-[360px] lg:min-h-[400px] flex flex-col overflow-visible`}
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
        <Suspense fallback={<HeaderSlotFallback />}>
          <Header locale={locale} />
        </Suspense>
      </div>

      <div className="relative z-10 flex flex-1 items-center">
        <div className="container mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 sm:py-9 md:px-8 md:py-10 lg:px-10 lg:py-12">
          <div className="ml-[2%] flex max-w-[min(88%,36rem)] flex-col items-start text-left sm:ml-[3%] md:ml-[5%] md:max-w-[40rem] lg:ml-[6%] lg:max-w-[44rem] xl:ml-[7%]">
            <h1
              className={`${styles.titleReveal} ${
                titleClassName ??
                'text-page-hero font-semibold leading-tight text-white'
              }`}
            >
              {title}
            </h1>

            {breadcrumbItems.length > 0 && (
              <div className={`${styles.breadcrumbReveal} mt-2 w-full md:mt-3`}>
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
