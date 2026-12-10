import React from 'react';

/**
 * Short branded route preloader.
 * Renders as a fixed overlay so the layout footer cannot flash above empty page content.
 */
export default function PagePreloader() {
  return (
    <>
      {/* Keep layout footer out of view while the page segment is still resolving. */}
      <style>{`
        .rrisl-site-footer {
          visibility: hidden !important;
          pointer-events: none !important;
        }
      `}</style>

      <div
        className="rrisl-page-preloader fixed inset-0 z-[400] flex items-center justify-center overflow-hidden"
        role="status"
        aria-live="polite"
        aria-label="Loading page"
      >
        <span className="sr-only">Loading…</span>

        <div className="pointer-events-none absolute inset-0 bg-[#F4FBF6]" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_18%,rgba(32,201,151,0.22),transparent_42%),radial-gradient(circle_at_82%_78%,rgba(161,223,10,0.18),transparent_40%),linear-gradient(160deg,rgba(255,255,255,0.92),rgba(244,251,246,0.96))]" />
        <div className="pointer-events-none absolute -left-16 top-24 h-56 w-56 rounded-full bg-[#20C997]/15 blur-3xl" />
        <div className="pointer-events-none absolute -right-10 bottom-16 h-48 w-48 rounded-full bg-[#A1DF0A]/20 blur-3xl" />

        <div className="relative z-10 flex flex-col items-center px-6">
          <div className="rrisl-preloader-mark relative flex h-16 w-16 items-center justify-center sm:h-[4.5rem] sm:w-[4.5rem]">
            <span className="rrisl-preloader-ring absolute inset-0 rounded-full border border-[#2E7D32]/15" />
            <span className="rrisl-preloader-ring-spin absolute inset-0 rounded-full border-2 border-transparent border-t-[#2E7D32] border-r-[#A1DF0A]/80" />
            <span className="rrisl-preloader-core h-7 w-7 rounded-full bg-gradient-to-br from-[#20C997] to-[#A1DF0A] shadow-[0_10px_30px_rgba(46,125,50,0.28)] sm:h-8 sm:w-8" />
          </div>

          <p className="mt-5 text-center text-[0.7rem] font-semibold uppercase tracking-[0.28em] text-[#2E7D32] sm:mt-6 sm:text-xs sm:tracking-[0.34em]">
            RRISL
          </p>
          <p className="mt-2 max-w-[16rem] text-center text-sm font-medium text-[#557062]">
            Loading page
          </p>

          <div className="rrisl-preloader-bar mt-5 h-[3px] w-28 overflow-hidden rounded-full bg-[#2E7D32]/10 sm:w-32">
            <span className="rrisl-preloader-bar-fill block h-full w-1/2 rounded-full bg-gradient-to-r from-[#20C997] to-[#A1DF0A]" />
          </div>
        </div>
      </div>
    </>
  );
}
