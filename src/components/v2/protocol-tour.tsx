'use client';
// v2 ProtocolTour: four real screens in working order. The active step's progress line is a CSS
// animation, and its end advances the tour, so there are no timers: pausing the animation pauses
// the tour. It plays through once, only while in view, waits on hover and focus, and stops for
// good as soon as the visitor picks a step. With reduced motion there is no animation, so it never
// advances by itself.
import { useEffect, useRef, useState } from 'react';
import { SHOT_CAPTION, tourSteps } from './protocol-shots';
import { Shot } from './shot';

export function ProtocolTour() {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    if (!root.current) return;
    const observer = new IntersectionObserver(([e]) => setInView(e.isIntersecting), {
      threshold: 0.35,
    });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  const advance = () => {
    if (active === tourSteps.length - 1) setAuto(false);
    else setActive(active + 1);
  };

  return (
    <div
      ref={root}
      className="v2-tour"
      data-auto={auto || undefined}
      data-running={(auto && inView && !paused) || undefined}
    >
      <div className="v2-tour-steps">
        <ol>
          {tourSteps.map((s, i) => (
            <li key={s.title} data-active={i === active || undefined}>
              <button
                type="button"
                aria-pressed={i === active}
                onClick={() => {
                  setAuto(false);
                  setActive(i);
                }}
              >
                <strong>{s.title}</strong>
                <span>{s.text}</span>
              </button>
              <i
                className="v2-tour-progress"
                aria-hidden="true"
                onAnimationEnd={i === active && auto ? advance : undefined}
              />
            </li>
          ))}
        </ol>
        {auto && (
          <button type="button" className="v2-tour-pause" onClick={() => setPaused(!paused)}>
            {paused ? 'Play tour' : 'Pause tour'}
          </button>
        )}
      </div>
      <div className="v2-tour-stage">
        {tourSteps.map((s, i) => (
          <div key={s.title} className="v2-tour-slide" data-active={i === active || undefined}>
            <Shot image={s.image} sizes="(max-width: 1039px) 92vw, 820px" />
          </div>
        ))}
        <p className="v2-tour-caption">{SHOT_CAPTION}</p>
      </div>
    </div>
  );
}
