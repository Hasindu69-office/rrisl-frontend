'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, TrendingUp, X } from 'lucide-react';
import { isLocalhostAssetUrl } from '@/app/lib/strapi';
import type { HomeRubberPricesWidgetViewModel } from '@/app/lib/home/rubberPricesWidget';
import RubberAuctionSheetViewer from '@/app/components/rubber-prices/RubberAuctionSheetViewer';

interface RubberPricesWidgetProps {
  widget: HomeRubberPricesWidgetViewModel | null;
}

/** Must match the exit animation duration in globals.css. */
const PANEL_EXIT_MS = 200;
const VIEWER_TRANSITION_MS = 260;

const focusRing =
  'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2E7D32] focus-visible:ring-offset-2';

/**
 * Floating, collapsible widget (fixed bottom-right) that surfaces the latest
 * rubber auction price sheet on the home page.
 *
 * Collapsed by default so it does not cover the hero stats / announcement
 * slider on first load. The panel is a compact teaser only — the full sheet
 * opens in RubberAuctionSheetViewer (z-[180]) above this FAB (z-[170]).
 */
export default function RubberPricesWidget({ widget }: RubberPricesWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isNewsletterVisible, setIsNewsletterVisible] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(
    widget?.entries[0]?.id ?? null
  );
  const [viewerEntryId, setViewerEntryId] = useState<string | null>(null);
  const [isViewerVisible, setIsViewerVisible] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const toggleRef = useRef<HTMLButtonElement | null>(null);
  const viewSheetRef = useRef<HTMLButtonElement | null>(null);
  const unmountTimerRef = useRef<number | null>(null);
  const viewerCloseTimerRef = useRef<number | null>(null);
  const panelId = useId();
  const titleId = useId();

  const clearUnmountTimer = useCallback(() => {
    if (unmountTimerRef.current !== null) {
      window.clearTimeout(unmountTimerRef.current);
      unmountTimerRef.current = null;
    }
  }, []);

  const clearViewerCloseTimer = useCallback(() => {
    if (viewerCloseTimerRef.current !== null) {
      window.clearTimeout(viewerCloseTimerRef.current);
      viewerCloseTimerRef.current = null;
    }
  }, []);

  const openPanel = useCallback(() => {
    clearUnmountTimer();
    setIsMounted(true);
    setIsOpen(true);
  }, [clearUnmountTimer]);

  const closePanel = useCallback(() => {
    clearUnmountTimer();
    setIsOpen(false);

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setIsMounted(false);
      return;
    }

    unmountTimerRef.current = window.setTimeout(() => {
      unmountTimerRef.current = null;
      setIsMounted(false);
    }, PANEL_EXIT_MS);
  }, [clearUnmountTimer]);

  const openViewer = useCallback((entryId: string) => {
    clearViewerCloseTimer();
    setViewerEntryId(entryId);
    window.requestAnimationFrame(() => {
      setIsViewerVisible(true);
    });
  }, [clearViewerCloseTimer]);

  const closeViewer = useCallback(() => {
    clearViewerCloseTimer();
    setIsViewerVisible(false);

    const finishClose = () => {
      viewerCloseTimerRef.current = null;
      setViewerEntryId(null);
      viewSheetRef.current?.focus();
    };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finishClose();
      return;
    }

    viewerCloseTimerRef.current = window.setTimeout(finishClose, VIEWER_TRANSITION_MS);
  }, [clearViewerCloseTimer]);

  useEffect(() => {
    const footer = document.querySelector('.rrisl-site-footer');
    if (!footer) return;

    let observedNewsletter: Element | null = null;
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      setIsNewsletterVisible(entry.isIntersecting);
    });

    const observeNewsletter = () => {
      const newsletter = footer.querySelector('section[aria-label="Newsletter subscription"]');
      if (newsletter === observedNewsletter) return;
      intersectionObserver.disconnect();
      observedNewsletter = newsletter;
      if (newsletter) {
        intersectionObserver.observe(newsletter);
      } else {
        setIsNewsletterVisible(false);
      }
    };

    observeNewsletter();
    const mutationObserver = new MutationObserver(observeNewsletter);
    mutationObserver.observe(footer, { childList: true, subtree: true });

    return () => {
      mutationObserver.disconnect();
      intersectionObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (unmountTimerRef.current !== null) {
        window.clearTimeout(unmountTimerRef.current);
      }
      if (viewerCloseTimerRef.current !== null) {
        window.clearTimeout(viewerCloseTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isOpen || viewerEntryId !== null) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        event.target instanceof Node &&
        !containerRef.current.contains(event.target)
      ) {
        closePanel();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closePanel();
        toggleRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, viewerEntryId, closePanel]);

  if (!widget || widget.entries.length === 0) {
    return null;
  }

  const latest = widget.entries[0];
  const selected =
    widget.entries.find((entry) => entry.id === selectedId) ?? latest;
  const useUnoptimizedImage = isLocalhostAssetUrl(selected.imageSrc);
  const viewerEntry =
    viewerEntryId === null
      ? null
      : widget.entries.find((entry) => entry.id === viewerEntryId) ?? null;

  return (
    <>
      <div
        ref={containerRef}
        className={`fixed bottom-4 right-4 z-[170] max-w-[calc(100vw-2rem)] flex-col items-end gap-3 md:bottom-6 md:right-6 ${
          isNewsletterVisible && !isMounted ? 'hidden md:flex' : 'flex'
        }`}
      >
        {isMounted ? (
          <section
            id={panelId}
            aria-labelledby={titleId}
            data-state={isOpen ? 'open' : 'closing'}
            inert={!isOpen || viewerEntryId !== null}
            className="rubber-prices-widget-card max-h-[calc(100dvh-7rem)] w-[min(360px,calc(100vw-2rem))] overflow-y-auto overscroll-contain rounded-[22px] border border-[#E1EBDD] bg-white shadow-[0_26px_70px_rgba(15,63,29,0.22)]"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#E5EEE1] bg-[radial-gradient(circle_at_top_right,_rgba(161,223,10,0.16),_transparent_40%),linear-gradient(135deg,#F7FBF4_0%,#EEF6EA_100%)] px-4 py-3.5">
              <div className="min-w-0">
                <h2
                  id={titleId}
                  className="text-[16px] font-semibold leading-tight text-[#10341B]"
                >
                  {widget.title}
                </h2>
                <p className="mt-1 text-[12px] font-medium text-[#566A5F]">
                  <span className="uppercase tracking-[0.12em] text-[#7A8C82]">
                    {widget.latestUpdateLabel}
                  </span>{' '}
                  <span className="font-semibold text-[#1E6B2F]">{latest.compactDate}</span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  closePanel();
                  toggleRef.current?.focus();
                }}
                aria-label={widget.closeWidgetLabel}
                className={`inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#D7E3D3] bg-white text-[#15341F] transition hover:border-[#BFD4B8] hover:bg-[#F4FAF0] ${focusRing}`}
              >
                <X className="h-4 w-4" strokeWidth={2.1} aria-hidden="true" />
              </button>
            </div>

            <div className="p-3">
              <button
                type="button"
                onClick={() => openViewer(selected.id)}
                aria-label={`${widget.viewSheetLabel}: ${selected.displayDate}`}
                className={`group relative block h-[140px] w-full overflow-hidden rounded-[14px] border border-[#E1EBDD] bg-[#FAFCF8] ${focusRing}`}
              >
                <Image
                  src={selected.imageSrc}
                  alt={selected.imageAlt}
                  fill
                  className="object-contain p-2 transition group-hover:scale-[1.02]"
                  sizes="360px"
                  unoptimized={useUnoptimizedImage}
                />
              </button>

              <p className="mt-3 text-[12px] leading-5 text-[#566A5F]">
                {widget.auctionPriceLabel} - {selected.displayDate}
              </p>

              {widget.entries.length > 1 ? (
                <div className="mt-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7A8C82]">
                    {widget.recentUpdatesLabel}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {widget.entries.map((entry) => {
                      const isActive = entry.id === selected.id;

                      return (
                        <button
                          key={entry.id}
                          type="button"
                          onClick={() => setSelectedId(entry.id)}
                          aria-pressed={isActive}
                          className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border px-3.5 text-[12px] font-semibold transition ${focusRing} ${
                            isActive
                              ? 'border-[#2E7D32] bg-[#2E7D32] text-white'
                              : 'border-[#D7E3D3] bg-white text-[#16311F] hover:border-[#BFD4B8] hover:bg-[#F7FBF4]'
                          }`}
                        >
                          {entry.compactDate}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              <button
                ref={viewSheetRef}
                type="button"
                onClick={() => openViewer(selected.id)}
                className={`mt-4 inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0F3F1D] px-5 text-[13px] font-semibold text-white transition hover:bg-[#2E7D32] ${focusRing}`}
              >
                {widget.viewSheetLabel}
              </button>

              <Link
                href={widget.pageHref}
                className={`mt-2 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-[#D7E3D3] bg-white px-5 text-[13px] font-semibold text-[#16311F] transition hover:border-[#BFD4B8] hover:bg-[#F7FBF4] ${focusRing}`}
              >
                {widget.viewAllLabel}
                <ArrowRight className="h-4 w-4" strokeWidth={2.1} aria-hidden="true" />
              </Link>
            </div>
          </section>
        ) : null}

        <button
          ref={toggleRef}
          type="button"
          onClick={() => (isOpen ? closePanel() : openPanel())}
          aria-expanded={isOpen}
          aria-controls={isOpen ? panelId : undefined}
          aria-label={isOpen ? widget.closeWidgetLabel : widget.openWidgetLabel}
          className={`relative inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full border border-[#2E7D32]/30 bg-[#0F3F1D] py-1.5 pl-1.5 pr-4 text-left text-white shadow-[0_14px_34px_rgba(15,63,29,0.32)] transition hover:bg-[#145226] ${focusRing}`}
        >
          <span className="relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#20C997] to-[#A1DF0A] text-[#0F3F1D]">
            <TrendingUp className="h-4 w-4" strokeWidth={2.4} aria-hidden="true" />
          </span>
          <span className="relative flex flex-col leading-tight">
            <span className="hidden text-[11px] font-medium uppercase tracking-[0.12em] text-white/70 min-[420px]:block">
              {widget.title}
            </span>
            <span className="text-[13px] font-semibold">{latest.compactDate}</span>
          </span>
        </button>
      </div>

      <RubberAuctionSheetViewer
        entry={viewerEntry}
        entries={widget.entries}
        labels={{
          titlePrefix: widget.auctionPriceLabel,
          openFullSheetLabel: widget.openFullSheetLabel,
          closeLabel: widget.closeViewerLabel,
          previousLabel: widget.previousLabel,
          nextLabel: widget.nextLabel,
          quickSwitchLabel: widget.quickSwitchLabel,
        }}
        isVisible={isViewerVisible}
        onClose={closeViewer}
        onSelectEntry={setViewerEntryId}
        zIndexClass="z-[180]"
      />
    </>
  );
}
