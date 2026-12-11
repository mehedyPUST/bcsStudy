'use client';

/**
 * Scrolls an element (such as the first question of a newly selected page)
 * cleanly into view inside the active workspace scroll container or window,
 * waiting for layout to settle and respecting reduced-motion preferences.
 */
export function scheduleScrollToElementStart(
  getElement: () => HTMLElement | null
): () => void {
  if (typeof window === 'undefined') {
    return () => undefined;
  }

  let raf1 = 0;
  let raf2 = 0;

  raf1 = window.requestAnimationFrame(() => {
    raf2 = window.requestAnimationFrame(() => {
      const target = getElement();
      if (!target) return;

      const prefersReducedMotion =
        document.documentElement.dataset.reducedMotion === 'on' ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      target.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start',
        inline: 'nearest',
      });
    });
  });

  return () => {
    if (raf1) window.cancelAnimationFrame(raf1);
    if (raf2) window.cancelAnimationFrame(raf2);
  };
}
