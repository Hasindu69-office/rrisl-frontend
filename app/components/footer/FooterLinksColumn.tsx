import React from 'react';
import Link from 'next/link';

import type { FooterLink } from './footerData';

interface FooterLinksColumnProps {
  title: string;
  links: FooterLink[];
  locale: string;
}

function isExternalUrl(url: string) {
  return url.startsWith('http://') || url.startsWith('https://') || url.startsWith('//');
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

export default function FooterLinksColumn({
  title,
  links,
  locale,
}: FooterLinksColumnProps) {
  return (
    <div>
      <h3 className="text-body-lg font-semibold text-white md:text-heading-sm lg:text-heading">
        {title}
      </h3>
      <ul className="mt-3 space-y-1.5 text-white md:mt-4 md:space-y-2.5 lg:mt-5">
        {links.map((link) => (
          <li key={link.label}>
            <Link
              href={getLocalizedUrl(link.href, locale) || '#'}
              target={link.openInNewTab ? '_blank' : undefined}
              rel={link.openInNewTab ? 'noreferrer' : undefined}
              className="text-caption font-normal text-white transition-colors hover:text-[#A1DF0A] md:text-body-sm lg:text-body"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
