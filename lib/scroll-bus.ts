import type Lenis from "lenis";

type ScrollListener = () => void;

let activeLenis: Lenis | null = null;
const listeners = new Set<ScrollListener>();

/**
 * Registers the active Lenis instance so scroll-driven widgets tick in the exact
 * same animation frame as Lenis rather than lagging 1 frame behind native scroll.
 */
export function registerLenis(instance: Lenis | null) {
  activeLenis = instance;
}

export function notifyScroll() {
  for (const fn of listeners) {
    fn();
  }
}

/**
 * Subscribes to synchronous Lenis scroll frames (with native passive scroll
 * fallback when Lenis is inactive, e.g., reduced motion or before mount).
 */
export function subscribeScroll(fn: ScrollListener): () => void {
  listeners.add(fn);
  let fallbackFrame = 0;
  const onNativeScroll = () => {
    if (activeLenis) return;
    if (!fallbackFrame) {
      fallbackFrame = requestAnimationFrame(() => {
        fallbackFrame = 0;
        fn();
      });
    }
  };
  window.addEventListener("scroll", onNativeScroll, { passive: true });
  return () => {
    listeners.delete(fn);
    window.removeEventListener("scroll", onNativeScroll);
    if (fallbackFrame) cancelAnimationFrame(fallbackFrame);
  };
}

export function lockSmoothScroll() {
  activeLenis?.stop();
}

export function unlockSmoothScroll() {
  activeLenis?.start();
}

export function scrollToElement(el: HTMLElement, offset = -72) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (activeLenis && !reduced) {
    activeLenis.scrollTo(el, { offset, duration: 0.9 });
  } else {
    el.scrollIntoView({ behavior: "auto", block: "start" });
  }
}

export function scrollToY(y: number, immediate = false) {
  const clamped = Math.max(0, Math.round(y));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (activeLenis && !reduced) {
    activeLenis.scrollTo(clamped, {
      immediate,
      duration: immediate ? 0 : 0.85,
    });
  } else {
    window.scrollTo(0, clamped);
  }
}

export function resizeSmoothScroll() {
  activeLenis?.resize();
}
