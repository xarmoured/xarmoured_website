'use client';
// Plays the AttackPath sequence once (docs/v2/04-motion.md) and wires its stepper. The server
// markup is the final state; this only sets stage 0 at the moment it is about to play, so there is
// never a flash of an empty diagram. Reduced motion: no autoplay, the stepper still works.
import { useEffect } from 'react';

const SCHEDULE: [number, number][] = [
  [700, 1],
  [1500, 2],
  [2500, 3],
  [3200, 4],
];

export function AttackPathController({ id, notes }: { id: string; notes: string[] }) {
  useEffect(() => {
    const fig = document.getElementById(id);
    if (!fig) return;
    const note = fig.querySelector('[data-note]');
    const buttons = Array.from(fig.querySelectorAll<HTMLButtonElement>('[data-go]'));
    const timers: number[] = [];
    const set = (stage: number) => {
      fig.dataset.stage = String(stage);
      if (note) note.textContent = notes[stage];
      buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === stage)));
    };
    let observer: IntersectionObserver | undefined;
    const clicks = buttons.map((b) => {
      const onClick = () => {
        // The visitor took over: stop any running sequence and never start the autoplay later.
        timers.forEach(clearTimeout);
        observer?.disconnect();
        observer = undefined;
        set(Number(b.dataset.go));
      };
      b.addEventListener('click', onClick);
      return () => b.removeEventListener('click', onClick);
    });
    // The server renders the stepper disabled so an early click is never silently lost.
    buttons.forEach((b) => (b.disabled = false));
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      observer = new IntersectionObserver(
        (entries) => {
          if (!entries[0].isIntersecting) return;
          observer?.disconnect();
          // Jump to stage 0 without animating backwards, then play forwards.
          fig.classList.add('ap-reset');
          set(0);
          fig.getBoundingClientRect();
          fig.classList.remove('ap-reset');
          for (const [delay, stage] of SCHEDULE)
            timers.push(window.setTimeout(() => set(stage), delay));
        },
        { threshold: 0.4 }
      );
      observer.observe(fig);
    }
    return () => {
      observer?.disconnect();
      timers.forEach(clearTimeout);
      clicks.forEach((off) => off());
    };
  }, [id, notes]);
  return null;
}
