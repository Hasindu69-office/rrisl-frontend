'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import type { FlipbookContentItem } from '@/app/lib/types/e-publications';

export interface FlipbookOutlineItem {
  title: string;
  page: number;
  items?: FlipbookOutlineItem[];
}

interface PdfFlipbookViewerProps {
  pdfUrl: string;
  title?: string;
  contents?: FlipbookContentItem[] | null;
  className?: string;
}

interface PdflipFlipbook {
  ready: Promise<unknown>;
  destroy: () => void;
  on: (event: 'ready' | 'error', listener: (value: unknown) => void) => () => void;
}

interface PdflipNamespace {
  Flipbook: new (
    container: HTMLElement,
    options: {
      source: string;
      pageMode?: 'auto' | 'single' | 'double';
      download?: boolean | string;
      controlsPosition?: 'top' | 'bottom' | 'hidden';
      lazy?: boolean;
      deepLink?: boolean;
      height?: 'auto' | number | string;
      outline?: FlipbookOutlineItem[];
      pdfjs?: {
        disableRange?: boolean;
      };
    }
  ) => PdflipFlipbook;
}

declare global {
  interface Window {
    Pdflip?: PdflipNamespace;
  }
}

const PDFLIP_SCRIPT_ID = 'pdflip-global-script';
const PDFLIP_STYLE_ID = 'pdflip-global-style';

function formatPrintedRange(item: FlipbookContentItem): string | null {
  if (
    typeof item.PrintedStartPage === 'number' &&
    item.PrintedStartPage >= 1 &&
    typeof item.PrintedEndPage === 'number' &&
    item.PrintedEndPage >= item.PrintedStartPage
  ) {
    return `${item.PrintedStartPage}–${item.PrintedEndPage}`;
  }

  if (typeof item.PrintedStartPage === 'number' && item.PrintedStartPage >= 1) {
    return String(item.PrintedStartPage);
  }

  return null;
}

export function mapFlipbookContentsToOutline(
  contents: FlipbookContentItem[] | null | undefined
): FlipbookOutlineItem[] {
  if (!Array.isArray(contents) || contents.length === 0) {
    return [];
  }

  return [...contents]
    .filter((item) => item?.Title?.trim() && Number.isFinite(item.StartPage) && item.StartPage >= 1)
    .sort((left, right) => (left.DisplayOrder || 0) - (right.DisplayOrder || 0))
    .map((item) => {
      const range = formatPrintedRange(item);
      const title = range ? `${item.Title.trim()} (${range})` : item.Title.trim();

      return {
        title,
        page: item.StartPage,
        items: [],
      };
    });
}

function ensurePdflipAssets(): Promise<PdflipNamespace> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('pdflip can only load in the browser.'));
  }

  if (!document.getElementById(PDFLIP_STYLE_ID)) {
    const link = document.createElement('link');
    link.id = PDFLIP_STYLE_ID;
    link.rel = 'stylesheet';
    link.href = '/pdflip/pdflip.css';
    document.head.appendChild(link);
  }

  if (window.Pdflip?.Flipbook) {
    return Promise.resolve(window.Pdflip);
  }

  const existing = document.getElementById(PDFLIP_SCRIPT_ID) as HTMLScriptElement | null;
  if (existing) {
    return new Promise((resolve, reject) => {
      existing.addEventListener('load', () => {
        if (window.Pdflip?.Flipbook) {
          resolve(window.Pdflip);
        } else {
          reject(new Error('pdflip loaded without a Flipbook export.'));
        }
      });
      existing.addEventListener('error', () => reject(new Error('Failed to load pdflip script.')));
    });
  }

  return new Promise((resolve, reject) => {
    // Prevent pdflip auto-scanning markup while we mount Flipbook manually.
    document.documentElement.dataset.pdflipAuto = 'false';

    const script = document.createElement('script');
    script.id = PDFLIP_SCRIPT_ID;
    script.src = '/pdflip/pdflip.global.js';
    script.async = true;
    script.onload = () => {
      if (window.Pdflip?.Flipbook) {
        resolve(window.Pdflip);
      } else {
        reject(new Error('pdflip loaded without a Flipbook export.'));
      }
    };
    script.onerror = () => reject(new Error('Failed to load pdflip script.'));
    document.body.appendChild(script);
  });
}

export default function PdfFlipbookViewer({
  pdfUrl,
  title,
  contents,
  className = '',
}: PdfFlipbookViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const outline = useMemo(() => mapFlipbookContentsToOutline(contents), [contents]);
  const outlineKey = useMemo(
    () => outline.map((item) => `${item.page}:${item.title}`).join('|'),
    [outline]
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !pdfUrl) {
      setStatus('error');
      setErrorMessage('Publication document is unavailable.');
      return;
    }

    let cancelled = false;
    let book: PdflipFlipbook | null = null;
    let offReady: (() => void) | undefined;
    let offError: (() => void) | undefined;

    setStatus('loading');
    setErrorMessage(null);

    void ensurePdflipAssets()
      .then((pdflip) => {
        if (cancelled || !containerRef.current) {
          return;
        }

        book = new pdflip.Flipbook(containerRef.current, {
          source: pdfUrl,
          pageMode: 'auto',
          download: pdfUrl,
          controlsPosition: 'bottom',
          lazy: false,
          deepLink: true,
          height: 'min(78vh, 920px)',
          ...(outline.length > 0 ? { outline } : {}),
          pdfjs: {
            // Strapi/static uploads often break byte-range progressive loading.
            disableRange: true,
          },
        });

        offReady = book.on('ready', () => {
          if (!cancelled) {
            setStatus('ready');
          }
        });

        offError = book.on('error', (error) => {
          if (!cancelled) {
            setStatus('error');
            setErrorMessage(
              error instanceof Error ? error.message : 'Failed to load the publication PDF.'
            );
          }
        });

        return book.ready.then(() => {
          if (!cancelled) {
            setStatus('ready');
          }
        });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setStatus('error');
          setErrorMessage(
            error instanceof Error ? error.message : 'Failed to initialise the flipbook viewer.'
          );
        }
      });

    return () => {
      cancelled = true;
      offReady?.();
      offError?.();
      book?.destroy();
    };
  }, [pdfUrl, outlineKey, outline]);

  return (
    <div
      className={`pdf-flipbook-viewer relative w-full overflow-hidden rounded-[24px] border border-[#DCECCB] bg-white shadow-[0_18px_50px_rgba(15,63,29,0.08)] ${className}`}
    >
      {status === 'loading' ? (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-white/85">
          <p className="text-sm font-medium text-[#36543F]">Loading publication…</p>
        </div>
      ) : null}

      {status === 'error' ? (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-white px-6 text-center">
          <p className="text-base font-semibold text-[#0F3F1D]">Unable to open this publication</p>
          <p className="max-w-md text-sm leading-6 text-[#557062]">
            {errorMessage || 'The PDF could not be loaded. You can still download the original file.'}
          </p>
          <a
            href={pdfUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 items-center justify-center rounded-full border border-[#A1DF0A] bg-white px-5 text-sm font-medium text-[#0F3F1D] transition hover:bg-[#F2FBE3]"
          >
            Open PDF
          </a>
        </div>
      ) : null}

      <div
        ref={containerRef}
        className="pdf-flipbook-host min-h-[min(78vh,920px)] w-full [--pdflip-accent:#2e7d32] [--pdflip-toolbar-background:#ffffff] [--pdflip-page-shadow:0_8px_28px_rgb(15_63_29_/_0.18)]"
        aria-label={title ? `Flipbook viewer for ${title}` : 'Publication flipbook viewer'}
      />
    </div>
  );
}
