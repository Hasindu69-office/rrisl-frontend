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
      <h3 className="text-body-sm font-semibold tracking-wide text-white md:text-body">
        {title}
      </h3>
      <ul className="mt-4 space-y-2.5 md:mt-5 md:space-y-3">
        {links.map((link) => (
          <li key={link.label}>
            <Link
              href={getLocalizedUrl(link.href, locale) || '#'}
              target={link.openInNewTab ? '_blank' : undefined}
              rel={link.openInNewTab ? 'noreferrer' : undefined}
              className="text-body-sm font-normal leading-relaxed text-white/85 transition-colors hover:text-[#A1DF0A]"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
