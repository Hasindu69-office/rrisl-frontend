'use client';

import type { ReactNode } from 'react';
import { useEffect, useLayoutEffect, useRef } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react';
import { isLocalhostAssetUrl } from '@/app/lib/strapi';
import Button from '@/app/components/ui/Button';

export interface RubberAuctionSheetViewerEntry {
  id: string;
  displayDate: string;
  compactDate: string;
  imageSrc: string;
  imageAlt: string;
  metaBadge?: string;
}

export interface RubberAuctionSheetViewerLabels {
  titlePrefix: string;
  openFullSheetLabel: string;
  closeLabel: string;
  previousLabel: string;
  nextLabel: string;
  quickSwitchLabel: string;
}

interface RubberAuctionSheetViewerProps {
  entry: RubberAuctionSheetViewerEntry | null;
  entries: RubberAuctionSheetViewerEntry[];
  labels: RubberAuctionSheetViewerLabels;
  isVisible: boolean;
  onClose: () => void;
  onSelectEntry: (entryId: string) => void;
  /** Tailwind z-index class. Widget uses z-[180]+ above the FAB. */
  zIndexClass?: string;
  /** Optional desktop aside (archive year nav on the prices page). */
  aside?: ReactNode;
  /** Extra sticky footer content for denser archive UIs. */
  footer?: ReactNode;
}

const focusRing =
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2E7D32] focus-visible:ring-offset-2';

function DateChip({
  entry,
  active,
  onSelect,
}: {
  entry: RubberAuctionSheetViewerEntry;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      className={`inline-flex min-h-11 cursor-pointer items-center justify-center rounded-full border px-3.5 text-[12px] font-semibold transition ${focusRing} ${
        active
          ? 'border-[#2E7D32] bg-[#2E7D32] text-white'
          : 'border-[#D7E3D3] bg-white text-[#16311F] hover:border-[#BFD4B8] hover:bg-[#F7FBF4]'
      }`}
    >
      {entry.compactDate}
    </button>
  );
}

/**
 * Large readable auction-sheet viewer. Shared by the home floating widget and
 * the /rubber-prices archive page (page may pass archive aside/footer).
 */
export default function RubberAuctionSheetViewer({
  entry,
  entries,
  labels,
  isVisible,
  onClose,
  onSelectEntry,
  zIndexClass = 'z-[180]',
  aside,
  footer,
}: RubberAuctionSheetViewerProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!entry) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const currentIndex = entries.findIndex((item) => item.id === entry.id);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
        return;
      }

      if (entries.length > 1 && event.key === 'ArrowLeft') {
        const previousEntry =
          entries[(currentIndex - 1 + entries.length) % entries.length];
        if (previousEntry) {
          onSelectEntry(previousEntry.id);
        }
      }

      if (entries.length > 1 && event.key === 'ArrowRight') {
        const nextEntry = entries[(currentIndex + 1) % entries.length];
        if (nextEntry) {
          onSelectEntry(nextEntry.id);
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [entries, entry, onClose, onSelectEntry]);

  useLayoutEffect(() => {
    if (!entry) {
      return;
    }

    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }

    if (isVisible) {
      closeButtonRef.current?.focus();
    }
  }, [entry, isVisible]);

  if (!entry) {
    return null;
  }

  const currentIndex = entries.findIndex((item) => item.id === entry.id);
  const previousEntry =
    currentIndex >= 0
      ? entries[(currentIndex - 1 + entries.length) % entries.length]
      : null;
  const nextEntry =
    currentIndex >= 0 ? entries[(currentIndex + 1) % entries.length] : null;
  const useUnoptimizedImage = isLocalhostAssetUrl(entry.imageSrc);
  const hasAside = Boolean(aside);
  const titleId = `rubber-auction-sheet-title-${entry.id}`;

  return (
    <div
      className={`fixed inset-0 ${zIndexClass} flex min-h-dvh items-end justify-center bg-[#03100A]/88 px-0 py-0 backdrop-blur-[8px] transition-[opacity,backdrop-filter] duration-300 ease-out md:items-center md:px-4 md:py-4 lg:px-6 ${
        isVisible ? 'opacity-100' : 'opacity-0'
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={onClose}
    >
      <div
        className={`relative flex h-[100dvh] w-full max-w-[1320px] flex-col overflow-hidden rounded-none border-0 bg-[#F8FBF6] shadow-[0_40px_120px_rgba(0,0,0,0.34)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:h-auto md:max-h-[96dvh] md:rounded-[28px] md:border md:border-white/12 lg:max-h-[94dvh] lg:rounded-[30px] ${
          isVisible
            ? 'translate-y-0 scale-100 opacity-100'
            : 'translate-y-8 scale-[0.995] opacity-0 md:translate-y-4 md:scale-[0.985]'
        }`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="sticky top-0 z-20 border-b border-[#E0E9DC] bg-[radial-gradient(circle_at_top_right,_rgba(161,223,10,0.18),_transparent_26%),linear-gradient(135deg,#F7FBF4_0%,#EEF6EA_100%)] px-4 py-4 backdrop-blur md:px-6 md:py-5 lg:px-7 lg:py-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 pr-2 md:pr-4">
              <h3
                id={titleId}
                className="text-[20px] font-semibold leading-tight text-[#10341B] sm:text-[22px] md:text-[26px] lg:text-[30px]"
              >
                {labels.titlePrefix} - {entry.displayDate}
              </h3>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              className={`inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#D7E3D3] bg-white text-[#15341F] transition hover:border-[#BFD4B8] hover:bg-[#F4FAF0] ${focusRing}`}
              aria-label={labels.closeLabel}
            >
              <X className="h-5 w-5" strokeWidth={2.1} aria-hidden="true" />
            </button>
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <a
              href={entry.imageSrc}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto"
            >
              <Button
                type="button"
                variant="primary"
                size="sm"
                className="min-h-11 w-full gap-2 !rounded-full !bg-[#0F3F1D] px-5 py-3 text-sm font-semibold sm:w-auto"
              >
                <span className="inline-flex items-center gap-2">
                  <span>{labels.openFullSheetLabel}</span>
                  <ExternalLink className="h-4 w-4" strokeWidth={2.1} aria-hidden="true" />
                </span>
              </Button>
            </a>

            {entry.metaBadge ? (
              <div className="inline-flex items-center gap-2 rounded-full border border-[#D6E5CF] bg-white/85 px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#1E6B2F]">
                <span>{entry.metaBadge}</span>
              </div>
            ) : null}
          </div>
        </div>

        <div
          ref={scrollContainerRef}
          className="min-h-0 flex-1 overflow-y-auto bg-[linear-gradient(180deg,#F6F9F3_0%,#FFFFFF_100%)] p-3 sm:p-4 md:p-5 lg:p-7"
        >
          <div
            className={`grid gap-4 lg:gap-5 ${
              hasAside ? 'xl:grid-cols-[minmax(0,1fr)_360px]' : ''
            }`}
          >
            <div className="rounded-[22px] border border-[#E1EBDD] bg-white p-2.5 shadow-[0_18px_40px_rgba(15,63,29,0.08)] sm:rounded-[24px] sm:p-3 md:rounded-[26px] md:p-4 lg:rounded-[28px] lg:p-5">
              <div className="rounded-[18px] border border-dashed border-[#D7E4D1] bg-[#FAFCF8] p-2.5 sm:rounded-[20px] sm:p-3 md:rounded-[22px] md:p-4">
                <div className="relative mx-auto h-[clamp(320px,52dvh,560px)] w-full overflow-hidden rounded-[16px] bg-white shadow-[0_18px_40px_rgba(15,63,29,0.08)] sm:h-[min(62dvh,640px)] sm:rounded-[18px] lg:h-[min(68dvh,720px)]">
                  <Image
                    src={entry.imageSrc}
                    alt={entry.imageAlt}
                    fill
                    className="object-contain"
                    sizes="(max-width: 1279px) 100vw, 900px"
                    priority
                    unoptimized={useUnoptimizedImage}
                  />
                </div>
              </div>
            </div>

            <div className={hasAside ? 'space-y-4 xl:hidden' : 'space-y-4'}>
              {entries.length > 1 ? (
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => previousEntry && onSelectEntry(previousEntry.id)}
                    className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-[16px] border border-[#D7E3D3] bg-[#F8FBF6] px-4 py-3 text-sm font-semibold text-[#16311F] transition hover:border-[#BFD4B8] hover:bg-white ${focusRing}`}
                  >
                    <ChevronLeft className="h-4 w-4" strokeWidth={2.1} aria-hidden="true" />
                    <span>{labels.previousLabel}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => nextEntry && onSelectEntry(nextEntry.id)}
                    className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-[16px] border border-[#D7E3D3] bg-[#F8FBF6] px-4 py-3 text-sm font-semibold text-[#16311F] transition hover:border-[#BFD4B8] hover:bg-white ${focusRing}`}
                  >
                    <span>{labels.nextLabel}</span>
                    <ChevronRight className="h-4 w-4" strokeWidth={2.1} aria-hidden="true" />
                  </button>
                </div>
              ) : null}

              {entries.length > 1 ? (
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A8C82]">
                    {labels.quickSwitchLabel}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {entries.map((item) => (
                      <DateChip
                        key={item.id}
                        entry={item}
                        active={item.id === entry.id}
                        onSelect={() => onSelectEntry(item.id)}
                      />
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            {aside ? (
              <aside className="hidden rounded-[28px] border border-[#E1EBDD] bg-white p-5 shadow-[0_18px_40px_rgba(15,63,29,0.06)] xl:block">
                {aside}
              </aside>
            ) : null}
          </div>
        </div>

        {footer ? (
          <div className="sticky bottom-0 z-20 border-t border-[#E0E9DC] bg-white/96 px-4 py-4 backdrop-blur md:px-5">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}
