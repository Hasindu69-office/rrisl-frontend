'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { createPortal } from 'react-dom';
import { ChevronDown } from 'lucide-react';
import { HeaderCtaItem, MenuItem as MenuItemType } from '@/app/lib/types';
import { addLocaleToUrl, getClientLocale } from '@/app/lib/locale';
import HeaderCta from './HeaderCta';

interface MobileMenuProps {
  menuItems: MenuItemType[];
  headerCta?: HeaderCtaItem | null;
}

interface MobileMenuListProps {
  items: MenuItemType[];
  expandedIds: Set<string>;
  level: number;
  activePath: string[];
  getLocalizedUrl: (url: string) => string;
  isItemActive: (item: MenuItemType) => boolean;
  onCloseMenu: () => void;
  onToggleItem: (itemId: string) => void;
}

function normalizeUrl(url: string) {
  if (!url) {
    return '/';
  }

  try {
    const parsedUrl = new URL(url, 'https://rrisl.local');
    return parsedUrl.pathname || '/';
  } catch {
    return url.split('?')[0] || '/';
  }
}

function isPlaceholderUrl(url: string | null | undefined) {
  const trimmedUrl = url?.trim();
  return !trimmedUrl || trimmedUrl.startsWith('#');
}

function normalizeNavigableUrl(url: string | null | undefined) {
  if (isPlaceholderUrl(url)) {
    return null;
  }

  return normalizeUrl(url as string);
}

function matchesPath(url: string | null | undefined, pathname: string) {
  const normalizedUrl = normalizeNavigableUrl(url);

  if (!normalizedUrl) {
    return false;
  }

  return normalizedUrl === '/'
    ? pathname === '/'
    : pathname === normalizedUrl || pathname.startsWith(`${normalizedUrl}/`);
}

function getUrlSearchParams(url: string | null | undefined): URLSearchParams {
  if (!url || isPlaceholderUrl(url)) {
    return new URLSearchParams();
  }

  try {
    return new URL(url, 'https://rrisl.local').searchParams;
  } catch {
    const queryIndex = url.indexOf('?');
    if (queryIndex === -1) {
      return new URLSearchParams();
    }

    return new URLSearchParams(url.slice(queryIndex + 1));
  }
}

function normalizeCategoryKey(value: string | null | undefined): string {
  return (value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function matchesMenuUrl(
  url: string | null | undefined,
  pathname: string,
  currentSearchParams: URLSearchParams,
) {
  if (!matchesPath(url, pathname)) {
    return false;
  }

  const menuCategory = normalizeCategoryKey(getUrlSearchParams(url).get('category'));
  const currentCategory = normalizeCategoryKey(currentSearchParams.get('category'));

  if (menuCategory) {
    return menuCategory === currentCategory;
  }

  if (currentCategory && normalizeNavigableUrl(url) === '/e-Library-Publications') {
    return false;
  }

  return true;
}

function hasMoreSpecificMenuMatch(
  items: MenuItemType[],
  pathname: string,
  currentSearchParams: URLSearchParams,
  currentUrl: string,
): boolean {
  for (const item of items) {
    const itemUrl = normalizeNavigableUrl(item.url);

    if (
      itemUrl &&
      itemUrl !== currentUrl &&
      itemUrl.length > currentUrl.length &&
      itemUrl.startsWith(`${currentUrl}/`) &&
      matchesMenuUrl(item.url, pathname, currentSearchParams)
    ) {
      return true;
    }

    if (
      item.children?.length &&
      hasMoreSpecificMenuMatch(item.children, pathname, currentSearchParams, currentUrl)
    ) {
      return true;
    }
  }

  return false;
}

function findActivePath(
  items: MenuItemType[],
  pathname: string,
  currentSearchParams: URLSearchParams,
): string[] {
  // Prefer nested matches first so prefix parents (e.g. /services) lose to deeper routes.
  for (const item of items) {
    if (item.children?.length) {
      const childPath = findActivePath(item.children, pathname, currentSearchParams);
      if (childPath.length > 0) {
        return [item.id, ...childPath];
      }
    }
  }

  let bestMatch: { id: string; url: string } | null = null;

  for (const item of items) {
    if (!matchesMenuUrl(item.url, pathname, currentSearchParams)) {
      continue;
    }

    const itemUrl = normalizeNavigableUrl(item.url) || '';
    if (!bestMatch || itemUrl.length > bestMatch.url.length) {
      bestMatch = { id: item.id, url: itemUrl };
    }
  }

  return bestMatch ? [bestMatch.id] : [];
}

function isExternalUrl(url: string) {
  return url.startsWith('http') || url.startsWith('//');
}

function MobileMenuList({
  items,
  expandedIds,
  level,
  activePath,
  getLocalizedUrl,
  isItemActive,
  onCloseMenu,
  onToggleItem,
}: MobileMenuListProps) {
  return (
    <div className={level === 0 ? 'flex flex-col gap-1.5' : 'mt-1 flex flex-col gap-1'}>
      {items.map((item) => {
        const hasChildren = Boolean(item.children?.length);
        const isExpanded = expandedIds.has(item.id);
        const isActive = isItemActive(item);
        const isInActivePath = activePath.includes(item.id);
        const submenuId = `mobile-submenu-${item.id}`;

        return (
          <div
            key={item.id || item.url}
            className="overflow-hidden rounded-[20px] bg-transparent transition-colors duration-200 motion-reduce:transition-none"
          >
            <div
              className={`flex items-center gap-2 ${
                level === 0 ? 'px-2 py-1.5' : 'pl-4 pr-2 py-1.5'
              }`}
              style={level > 0 ? { paddingLeft: `${Math.min(level, 4) * 16}px` } : undefined}
            >
              <Link
                href={getLocalizedUrl(item.url)}
                target={item.target || '_self'}
                onClick={onCloseMenu}
                className={`flex-1 rounded-[16px] px-3 py-2.5 text-sm font-medium transition-colors duration-200 outline-none motion-reduce:transition-none sm:text-base ${
                  isActive
                    ? 'text-green-300'
                    : 'text-white hover:text-green-300'
                }`}
              >
                {item.title}
              </Link>

              {hasChildren ? (
                <button
                  type="button"
                  aria-label={`Toggle ${item.title} submenu`}
                  aria-expanded={isExpanded}
                  aria-haspopup="menu"
                  aria-controls={submenuId}
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    onToggleItem(item.id);
                  }}
                  className={`rounded-full p-2 transition-colors duration-200 motion-reduce:transition-none ${
                    isExpanded || isInActivePath
                      ? 'bg-white/10 text-green-300'
                      : 'text-[#C8D4D9] hover:bg-white/10 hover:text-green-300'
                  }`}
                >
                  <ChevronDown
                    className={`h-4 w-4 transition-transform duration-200 motion-reduce:transition-none ${
                      isExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              ) : null}
            </div>

            {hasChildren ? (
              <div
                id={submenuId}
                role="menu"
                aria-label={item.title}
                className={`grid overflow-hidden transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none ${
                  isExpanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="min-h-0 border-l border-white/10 ml-5 mr-3 mb-2">
                  <MobileMenuList
                    items={item.children ?? []}
                    expandedIds={expandedIds}
                    level={level + 1}
                    activePath={activePath}
                    getLocalizedUrl={getLocalizedUrl}
                    isItemActive={isItemActive}
                    onCloseMenu={onCloseMenu}
                    onToggleItem={onToggleItem}
                  />
                </div>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export default function MobileMenu({ menuItems, headerCta = null }: MobileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentLocale = getClientLocale(searchParams);

  const activePath = useMemo(
    () => findActivePath(menuItems, pathname ?? '/', searchParams),
    [menuItems, pathname, searchParams],
  );

  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }

    const { body } = document;
    const previousOverflow = body.style.overflow;

    if (isOpen) {
      body.style.overflow = 'hidden';
    }

    return () => {
      body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const getLocalizedUrl = (url: string) => {
    if (isExternalUrl(url)) {
      return url;
    }

    return addLocaleToUrl(url, currentLocale);
  };

  const isItemActive = (item: MenuItemType): boolean => {
    if (!pathname) {
      return false;
    }

    const itemUrl = normalizeNavigableUrl(item.url);
    const selfActive =
      matchesMenuUrl(item.url, pathname, searchParams) &&
      !(
        itemUrl &&
        pathname !== itemUrl &&
        hasMoreSpecificMenuMatch(menuItems, pathname, searchParams, itemUrl)
      );

    if (selfActive) {
      return true;
    }

    return item.children?.some((child) => isItemActive(child)) ?? false;
  };

  const handleToggleItem = (itemId: string) => {
    setExpandedIds((currentExpandedIds) => {
      const nextExpandedIds = new Set(currentExpandedIds);

      if (nextExpandedIds.has(itemId)) {
        nextExpandedIds.delete(itemId);
      } else {
        nextExpandedIds.add(itemId);
      }

      return nextExpandedIds;
    });
  };

  const handleCloseMenu = () => {
    setExpandedIds(new Set());
    setIsOpen(false);
  };

  const handleToggleMenu = () => {
    if (isOpen) {
      setExpandedIds(new Set());
      setIsOpen(false);
      return;
    }

    setExpandedIds(new Set(activePath.slice(0, -1)));
    setIsOpen(true);
  };

  return (
    <>
      <button
        onClick={handleToggleMenu}
        className="xl:hidden p-2 text-[#546F7A] hover:text-green-600 rounded-lg bg-white hover:bg-gray-50 transition-colors"
        aria-label="Toggle menu"
        aria-expanded={isOpen}
      >
        <svg
          className="w-5 h-5 sm:w-6 sm:h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 6h16M4 12h16M4 18h16"
          />
        </svg>
      </button>

      {typeof document !== 'undefined'
        ? createPortal(
            <>
              <div
                className={`fixed inset-0 bg-black/50 z-[190] xl:hidden transition-opacity duration-300 ease-in-out ${
                  isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
                }`}
                onClick={handleCloseMenu}
              />

              <div
                className={`fixed inset-y-0 right-0 h-dvh w-80 max-w-[85vw] bg-gray-900 z-[200] xl:hidden shadow-xl overflow-y-auto transition-transform duration-300 ease-in-out ${
                  isOpen ? 'translate-x-0 pointer-events-auto' : 'translate-x-full pointer-events-none'
                }`}
              >
                <div className="p-6">
                  <div className="mb-6 flex items-center justify-end">
                    <button
                      onClick={handleCloseMenu}
                      className="rounded-lg p-2 text-white transition-colors hover:bg-white/10 hover:text-green-400"
                      aria-label="Close menu"
                    >
                      <svg
                        className="w-6 h-6"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  </div>

                  <nav className="mb-8" aria-label="Mobile navigation">
                    <MobileMenuList
                      items={menuItems}
                      expandedIds={expandedIds}
                      level={0}
                      activePath={activePath}
                      getLocalizedUrl={getLocalizedUrl}
                      isItemActive={isItemActive}
                      onCloseMenu={handleCloseMenu}
                      onToggleItem={handleToggleItem}
                    />
                  </nav>

                  <HeaderCta
                    item={headerCta}
                    className="block"
                    buttonClassName="w-full"
                    onClick={handleCloseMenu}
                  />
                </div>
              </div>
            </>,
            document.body,
          )
        : null}
    </>
  );
}
