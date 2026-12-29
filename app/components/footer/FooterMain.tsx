'use client';

import React from 'react';
import Image from 'next/image';

import type { FooterConfig } from './footerData';
import FooterLinksColumn from './FooterLinksColumn';
import FooterContact from './FooterContact';
import FooterInformationColumn from './FooterInformationColumn';
import FooterSocials from './FooterSocials';

interface FooterMainProps {
  config: FooterConfig;
  locale: string;
}

function resolveConfiguredImageUrl(src: string) {
  if (!src) {
    return src;
  }

  try {
    const url = new URL(src);
    const isLocalStrapiHost = url.hostname === 'localhost' || url.hostname === '127.0.0.1';
    const configuredStrapiUrl = process.env.NEXT_PUBLIC_STRAPI_API_URL;

    if (isLocalStrapiHost && configuredStrapiUrl) {
      const configuredUrl = new URL(configuredStrapiUrl);
      const isRemoteStrapiHost =
        configuredUrl.hostname !== 'localhost' && configuredUrl.hostname !== '127.0.0.1';

      if (isRemoteStrapiHost) {
        return new URL(`${url.pathname}${url.search}${url.hash}`, configuredUrl.origin).toString();
      }
    }

    return src;
  } catch {
    return src;
  }
}

export default function FooterMain({ config, locale }: FooterMainProps) {
  const {
    logo,
    backgroundImage,
    linkGroups,
    contactTitle,
    addressLines,
    phones,
    fax,
    emails,
    informationSection,
    socialLinks,
    rightsText,
  } = config;
  const resolvedBackgroundImageSrc = resolveConfiguredImageUrl(backgroundImage.src);
  const resolvedLogoSrc = resolveConfiguredImageUrl(logo.src);
  const useNativeBackgroundImage = !resolvedBackgroundImageSrc.startsWith('/');
  const useNativeLogoImage = !resolvedLogoSrc.startsWith('/');

  return (
    <footer className="relative overflow-hidden bg-black text-white">
      <div className="pointer-events-none absolute inset-0">
        {useNativeBackgroundImage ? (
          <img
            src={resolvedBackgroundImageSrc}
            alt={backgroundImage.alt}
            className="h-full w-full object-cover"
          />
        ) : (
          <Image
            src={resolvedBackgroundImageSrc}
            alt={backgroundImage.alt}
            fill
            priority
            className="object-cover"
          />
        )}
        <div className="absolute inset-0" />
      </div>

      <div className="pointer-events-none absolute -bottom-12 -right-72 z-10 hidden h-[50%] w-[65%] lg:block">
        <div className="relative h-full w-full">
          <Image
            src="/images/footer_hand.png"
            alt=""
            fill
            sizes="958px"
            className="object-contain object-bottom"
          />
        </div>
      </div>

      {/* Diagonal readability overlay: darker at bottom-right, lighter toward center */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[11] hidden lg:block"
        style={{
          background:
            'linear-gradient(to top left, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.58) 28%, rgba(0,0,0,0.28) 52%, rgba(0,0,0,0) 72%)',
        }}
      />

      <div className="relative z-20 px-4 pb-6 pt-12 md:px-6 md:pb-8 md:pt-16 lg:px-4 lg:pt-[120px]">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-8 md:gap-10">
          <div className="mt-20 flex flex-col items-center gap-4 text-center md:mt-16 lg:mt-6 xl:mt-0">
            <div className="flex flex-wrap items-center justify-center gap-4 md:gap-8">
              {useNativeLogoImage ? (
                <img
                  src={resolvedLogoSrc}
                  alt={logo.alt}
                  className="h-10 w-auto md:h-14 lg:h-16"
                />
              ) : (
                <Image
                  src={resolvedLogoSrc}
                  alt={logo.alt}
                  width={1080}
                  height={168}
                  className="h-10 w-auto md:h-14 lg:h-16"
                />
              )}
            </div>
          </div>

          <div className="mx-auto mt-4 grid w-full max-w-[920px] grid-cols-2 gap-x-6 gap-y-8 md:mt-6 md:max-w-[980px] md:gap-x-10 md:gap-y-10 lg:mt-8 lg:max-w-[1080px] lg:grid-cols-4 lg:gap-x-0 lg:gap-y-6 xl:max-w-[1120px]">
            {linkGroups.map((group, index) => (
              <div
                key={group.title}
                className={
                  index === 0
                    ? 'min-w-0 lg:pr-5'
                    : 'min-w-0 lg:border-l lg:border-white/15 lg:px-5'
                }
              >
                <FooterLinksColumn
                  title={group.title}
                  links={group.links}
                  locale={locale}
                />
              </div>
            ))}

            <div className="col-span-2 flex items-start justify-between md:col-span-1 lg:col-span-1 lg:border-l lg:border-white/15 lg:px-5">
              <div className="w-full min-w-0">
                <FooterContact
                  title={contactTitle}
                  addressLines={addressLines}
                  phones={phones}
                  fax={fax}
                  emails={emails}
                />
              </div>
              <div className="pb-1 md:hidden">
                <FooterSocials links={socialLinks} />
              </div>
            </div>

            <div className="col-span-2 min-w-0 md:col-span-1 lg:col-span-1 lg:border-l lg:border-white/15 lg:px-5">
              <FooterInformationColumn section={informationSection} locale={locale} />
            </div>

            <div className="hidden items-start justify-center md:col-span-2 md:flex lg:hidden">
              <div className="pt-2">
                <FooterSocials links={socialLinks} />
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-5 text-[11px] text-white/50 md:flex-row md:pt-6 md:text-xs">
            <p className="max-w-[300px] text-center md:max-w-none md:text-left">
              {rightsText}
            </p>
            <div className="flex items-center gap-1">
              <span>Designed and Developed by</span>
              <a href="https://graphics.lk/" className="hover:text-[#A1DF0A]" target="_blank">
                Graphics.lk
              </a>
            </div>
          </div>
        </div>

        <FooterSocials
          links={socialLinks}
          className="pointer-events-auto absolute right-10 hidden lg:flex xl:right-16 lg:top-[10%] xl:top-[22%]"
        />
      </div>
    </footer>
  );
}
