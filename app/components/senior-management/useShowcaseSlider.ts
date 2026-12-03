'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from 'react';

/**
 * SSR-safe media query subscription. The server snapshot is always `false`, so the
 * first client render matches the server HTML and layout never depends on JS.
 */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mediaQueryList = window.matchMedia(query);
      mediaQueryList.addEventListener('change', onChange);

      return () => {
        mediaQueryList.removeEventListener('change', onChange);
      };
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}

interface UseShowcaseSliderOptions {
  trackRef: RefObject<HTMLElement | null>;
  itemCount: number;
  /** Autoplay and scroll syncing only run while enabled (mobile swipe mode). */
  enabled: boolean;
  intervalMs?: number;
  /** How long after the last user interaction before autoplay resumes. */
  resumeDelayMs?: number;
}

interface UseShowcaseSliderResult {
  activeIndex: number;
  isPaused: boolean;
  togglePause: () => void;
  goTo: (index: number) => void;
}

/** Time we ignore scroll events after a programmatic scroll (smooth scroll duration). */
const PROGRAMMATIC_SCROLL_WINDOW_MS = 900;
const IN_VIEW_THRESHOLD = 0.3;

export function useShowcaseSlider({
  trackRef,
  itemCount,
  enabled,
  intervalMs = 4500,
  resumeDelayMs = 5000,
}: UseShowcaseSliderOptions): UseShowcaseSliderResult {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [isPageVisible, setIsPageVisible] = useState(true);
  const [isUserActive, setIsUserActive] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const activeIndexRef = useRef(0);
  const isProgrammaticScrollRef = useRef(false);
  const programmaticTimeoutRef = useRef<number | null>(null);
  const resumeTimeoutRef = useRef<number | null>(null);

  const commitIndex = useCallback((index: number) => {
    activeIndexRef.current = index;
    setActiveIndex(index);
  }, []);

  // Respect reduced-motion preference (disables autoplay, makes scrolling instant).
  useEffect(() => {
    const mediaQueryList = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setPrefersReducedMotion(mediaQueryList.matches);

    update();
    mediaQueryList.addEventListener('change', update);

    return () => {
      mediaQueryList.removeEventListener('change', update);
    };
  }, []);

  // Pause while the tab is hidden.
  useEffect(() => {
    const update = () => setIsPageVisible(document.visibilityState === 'visible');

    update();
    document.addEventListener('visibilitychange', update);

    return () => {
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  // Pause while the section is mostly off-screen.
  useEffect(() => {
    const track = trackRef.current;

    if (!enabled || !track || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: IN_VIEW_THRESHOLD }
    );

    observer.observe(track);

    return () => {
      observer.disconnect();
    };
  }, [enabled, trackRef]);

  const scrollToIndex = useCallback(
    (index: number, smooth: boolean) => {
      const track = trackRef.current;
      const slide = track?.children[index] as HTMLElement | undefined;

      if (!track || !slide) {
        return;
      }

      // Measure with rects so this works regardless of offsetParent / transforms.
      const trackRect = track.getBoundingClientRect();
      const slideRect = slide.getBoundingClientRect();
      const target =
        track.scrollLeft +
        (slideRect.left - trackRect.left) -
        (track.clientWidth - slideRect.width) / 2;

      isProgrammaticScrollRef.current = true;

      if (programmaticTimeoutRef.current !== null) {
        window.clearTimeout(programmaticTimeoutRef.current);
      }

      programmaticTimeoutRef.current = window.setTimeout(() => {
        isProgrammaticScrollRef.current = false;
        programmaticTimeoutRef.current = null;
      }, PROGRAMMATIC_SCROLL_WINDOW_MS);

      track.scrollTo({
        left: Math.max(0, target),
        behavior: smooth && !prefersReducedMotion ? 'smooth' : 'auto',
      });
    },
    [trackRef, prefersReducedMotion]
  );

  // Keep activeIndex in sync with manual swipes.
  useEffect(() => {
    const track = trackRef.current;

    if (!enabled || !track) {
      return;
    }

    let frameId: number | null = null;

    const syncIndexFromScroll = () => {
      frameId = null;

      if (isProgrammaticScrollRef.current) {
        return;
      }

      const trackRect = track.getBoundingClientRect();
      const trackCenter = trackRect.left + track.clientWidth / 2;
      let nearestIndex = 0;
      let nearestDistance = Number.POSITIVE_INFINITY;

      Array.from(track.children).forEach((child, index) => {
        const rect = child.getBoundingClientRect();
        const distance = Math.abs(rect.left + rect.width / 2 - trackCenter);

        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestIndex = index;
        }
      });

      if (nearestIndex !== activeIndexRef.current) {
        commitIndex(nearestIndex);
      }
    };

    const handleScroll = () => {
      if (frameId === null) {
        frameId = window.requestAnimationFrame(syncIndexFromScroll);
      }
    };

    const handleScrollEnd = () => {
      isProgrammaticScrollRef.current = false;
      handleScroll();
    };

    track.addEventListener('scroll', handleScroll, { passive: true });
    track.addEventListener('scrollend', handleScrollEnd);

    return () => {
      track.removeEventListener('scroll', handleScroll);
      track.removeEventListener('scrollend', handleScrollEnd);

      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, [enabled, trackRef, commitIndex]);

  // Pause on user interaction; resume after a quiet period.
  useEffect(() => {
    const track = trackRef.current;

    if (!enabled || !track) {
      return;
    }

    const markUserActive = () => {
      isProgrammaticScrollRef.current = false;
      setIsUserActive(true);

      if (resumeTimeoutRef.current !== null) {
        window.clearTimeout(resumeTimeoutRef.current);
      }

      resumeTimeoutRef.current = window.setTimeout(() => {
        setIsUserActive(false);
        resumeTimeoutRef.current = null;
      }, resumeDelayMs);
    };

    const handlePointerEnter = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') {
        setIsHovered(true);
      }
    };

    const handlePointerLeave = (event: PointerEvent) => {
      if (event.pointerType === 'mouse') {
        setIsHovered(false);
      }
    };

    const interactionEvents = ['pointerdown', 'touchstart', 'wheel', 'keydown', 'focusin'] as const;

    interactionEvents.forEach((eventName) => {
      track.addEventListener(eventName, markUserActive, { passive: true });
    });
    track.addEventListener('pointerenter', handlePointerEnter);
    track.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      interactionEvents.forEach((eventName) => {
        track.removeEventListener(eventName, markUserActive);
      });
      track.removeEventListener('pointerenter', handlePointerEnter);
      track.removeEventListener('pointerleave', handlePointerLeave);

      if (resumeTimeoutRef.current !== null) {
        window.clearTimeout(resumeTimeoutRef.current);
        resumeTimeoutRef.current = null;
      }

      setIsUserActive(false);
      setIsHovered(false);
    };
  }, [enabled, trackRef, resumeDelayMs]);

  // Autoplay: a timeout chain, re-armed whenever the index or any guard changes.
  const canAutoplay =
    enabled &&
    itemCount > 1 &&
    !isPaused &&
    !prefersReducedMotion &&
    isInView &&
    isPageVisible &&
    !isUserActive &&
    !isHovered;

  useEffect(() => {
    if (!canAutoplay) {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      // Wraps from the last member back to the first (smooth rewind).
      const nextIndex = (activeIndexRef.current + 1) % itemCount;

      commitIndex(nextIndex);
      scrollToIndex(nextIndex, true);
    }, intervalMs);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [canAutoplay, activeIndex, itemCount, intervalMs, commitIndex, scrollToIndex]);

  // Clear any pending programmatic-scroll timer on unmount.
  useEffect(() => {
    return () => {
      if (programmaticTimeoutRef.current !== null) {
        window.clearTimeout(programmaticTimeoutRef.current);
      }
    };
  }, []);

  const goTo = useCallback(
    (index: number) => {
      if (index < 0 || index >= itemCount) {
        return;
      }

      commitIndex(index);
      scrollToIndex(index, true);
    },
    [itemCount, commitIndex, scrollToIndex]
  );

  const togglePause = useCallback(() => {
    setIsPaused((current) => !current);
  }, []);

  // Derived (not synced via an effect) so a shrinking member list can never leave a stale index.
  const safeActiveIndex = activeIndex < itemCount ? activeIndex : 0;

  return { activeIndex: safeActiveIndex, isPaused, togglePause, goTo };
}
