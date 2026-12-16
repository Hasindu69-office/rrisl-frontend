import React from 'react';
import Image from 'next/image';
import Link from 'next/link';

import type { FooterInformationIconKey } from '@/app/lib/types';
import type { FooterInformationItemData, FooterInformationSectionData } from './footerData';

interface FooterInformationColumnProps {
  section: FooterInformationSectionData;
  locale: string;
}

function isExternalUrl(url: string) {
  return (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('//') ||
    url.startsWith('tel:') ||
    url.startsWith('mailto:')
  );
}

function getLocalizedUrl(url: string, locale: string) {
  if (!url || isExternalUrl(url) || locale === 'en') {
    return url;
  }

  const [path, queryString] = url.split('?');
  const params = new URLSearchParams(queryString || '');
  params.set('locale', locale);

  const nextQuery = params.toString();
  return nextQuery ? `${path}?${nextQuery}` : path;
}

function PhoneIcon() {
  return (
    <svg
      width="28"
      height="28"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="h-5 w-5 md:h-6 md:w-6"
    >
      <path
        d="M13.832 16.568C14.0385 16.6628 14.2712 16.6845 14.4917 16.6294C14.7122 16.5744 14.9073 16.4458 15.045 16.265L15.4 15.8C15.5863 15.5516 15.8279 15.35 16.1056 15.2111C16.3833 15.0723 16.6895 15 17 15H20C20.5304 15 21.0391 15.2107 21.4142 15.5858C21.7893 15.9609 22 16.4696 22 17V20C22 20.5304 21.7893 21.0391 21.4142 21.4142C21.0391 21.7893 20.5304 22 20 22C15.2261 22 10.6477 20.1036 7.27208 16.7279C3.89642 13.3523 2 8.7739 2 4C2 3.46957 2.21071 2.96086 2.58579 2.58579C2.96086 2.21071 3.46957 2 4 2H7C7.53043 2 8.03914 2.21071 8.41421 2.58579C8.78929 2.96086 9 3.46957 9 4V7C9 7.31049 8.92771 7.61672 8.78885 7.89443C8.65 8.17214 8.44839 8.41371 8.2 8.6L7.732 8.951C7.54842 9.09118 7.41902 9.29059 7.36579 9.51535C7.31256 9.74012 7.33878 9.97638 7.44 10.184C8.80668 12.9599 11.0544 15.2048 13.832 16.568Z"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="h-4 w-4 shrink-0 text-white/80 transition-colors group-hover:text-[#A1DF0A]"
    >
      <path
        d="M9 18L15 12L9 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const ICON_SRC: Record<Exclude<FooterInformationIconKey, 'phone'>, string> = {
  rti: '/images/rti-white-icon.svg',
  gic: '/images/gic-white-icon.svg',
};

function InformationIcon({ iconKey }: { iconKey: FooterInformationIconKey }) {
  if (iconKey === 'phone') {
    return <PhoneIcon />;
  }

  return (
    <Image
      src={ICON_SRC[iconKey]}
      alt=""
      width={28}
      height={28}
      className="h-5 w-5 md:h-6 md:w-6"
    />
  );
}

function InformationItemLink({
  item,
  locale,
}: {
  item: FooterInformationItemData;
  locale: string;
}) {
  const href = getLocalizedUrl(item.href, locale) || '#';
  const isExternal = isExternalUrl(item.href);
  const isProtocolLink =
    item.href.startsWith('tel:') || item.href.startsWith('mailto:');
  const openInNewTab = Boolean(item.openInNewTab) && !isProtocolLink;
  const className =
    'group flex w-full items-center gap-2.5 rounded-lg border border-white/20 bg-black/55 px-3 py-2 backdrop-blur-[2px] transition-colors hover:border-[#A1DF0A] hover:bg-black/65 hover:text-[#A1DF0A] md:gap-3 md:px-3 md:py-2.5';

  const content = (
    <>
      <span className="flex h-7 w-7 shrink-0 items-center justify-center md:h-8 md:w-8">
        <InformationIcon iconKey={item.iconKey} />
      </span>
      <span className="min-w-0 flex-1 text-left">
        <span className="block text-body-sm font-medium leading-snug text-white transition-colors group-hover:text-[#A1DF0A]">
          {item.title}
        </span>
        {item.subtitle ? (
          <span className="mt-0.5 block text-caption font-normal leading-snug text-white/65 transition-colors group-hover:text-[#A1DF0A]/80">
            {item.subtitle}
          </span>
        ) : null}
      </span>
      <ChevronIcon />
    </>
  );

  if (isExternal) {
    return (
      <a
        href={href}
        target={openInNewTab ? '_blank' : undefined}
        rel={openInNewTab ? 'noreferrer' : undefined}
        className={className}
      >
        {content}
      </a>
    );
  }

  return (
    <Link
      href={href}
      target={openInNewTab ? '_blank' : undefined}
      rel={openInNewTab ? 'noreferrer' : undefined}
      className={className}
    >
      {content}
    </Link>
  );
}

export default function FooterInformationColumn({
  section,
  locale,
}: FooterInformationColumnProps) {
  if (!section.items.length) {
    return null;
  }

  return (
    <div>
      <h3 className="text-body-sm font-semibold tracking-wide text-white md:text-body">
        {section.title}
      </h3>
      <ul className="mt-4 space-y-2 md:mt-5 md:space-y-2.5">
        {section.items.map((item) => (
          <li key={`${item.iconKey}-${item.title}`}>
            <InformationItemLink item={item} locale={locale} />
          </li>
        ))}
      </ul>
    </div>
  );
}
