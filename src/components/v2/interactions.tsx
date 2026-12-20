'use client';
// One passive listener for every pointer-reactive surface in the public site. It only writes
// custom properties; v2-motion.css decides what they do:
//   [data-tilt]                    --tx / --ty, -1 to 1 from the centre (screenshots lean)
//   hero, page tops, CTA, panels   --mx / --my, pointer position in px (the light follows)
// Mouse and pen only, at most once per frame, and never with reduced motion.
import { useEffect } from 'react';

const LIT = '.v2-hero, .v2-page-top, .v2-cta, .v2-panel';

export function Interactions() {
  useEffect(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let event: PointerEvent | undefined;
    let tilted: HTMLElement | null = null;

    const apply = () => {
      frame = 0;
      const target = event?.target;
      if (!event || !(target instanceof Element)) return;
      const tilt = target.closest<HTMLElement>('[data-tilt]');
      if (tilted && tilted !== tilt) {
        tilted.style.removeProperty('--tx');
        tilted.style.removeProperty('--ty');
      }
      tilted = tilt;
      if (tilt) {
        const r = tilt.getBoundingClientRect();
        tilt.style.setProperty('--tx', (((event.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
        tilt.style.setProperty('--ty', (((event.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
      }
      for (
        let lit = target.closest<HTMLElement>(LIT);
        lit;
        lit = lit.parentElement?.closest<HTMLElement>(LIT) ?? null
      ) {
        const r = lit.getBoundingClientRect();
        lit.style.setProperty('--mx', `${Math.round(event.clientX - r.left)}px`);
        lit.style.setProperty('--my', `${Math.round(event.clientY - r.top)}px`);
        lit.dataset.lit = '';
      }
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || still.matches) return;
      event = e;
      frame ||= requestAnimationFrame(apply);
    };
    document.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      document.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}
