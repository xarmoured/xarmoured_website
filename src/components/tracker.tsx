'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { choiceFrom, CONSENT_CHANGED } from '@/lib/consent';
import { track } from '@/lib/track';
import { trafficSource } from '@/lib/traffic-source';
import type { ButtonEvent } from './v2/button';
/** Click events a data-event attribute may send; anything else is ignored. */
const TRACKED_EVENTS = new Set<string>(['booking_click'] satisfies ButtonEvent[]);
export function AnalyticsTracker() {
  const path = usePathname();
  // document.referrer stays the same during in-site navigation, so only the first view uses it.
  const landed = useRef(false);
  // Statistics start the moment a visitor accepts, and stop when they reject (src/lib/track.ts).
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    const read = () => setAllowed(choiceFrom(document.cookie) === 'yes');
    read();
    window.addEventListener(CONSENT_CHANGED, read);
    return () => window.removeEventListener(CONSENT_CHANGED, read);
  }, []);
  useEffect(() => {
    if (!allowed) return;
    const event =
      path === '/sample-report'
        ? 'sample_report_view'
        : path.startsWith('/careers/') && path !== '/careers/general'
          ? 'job_view'
          : path.startsWith('/services/')
            ? 'service_view'
            : path.startsWith('/research/')
              ? 'research_view'
              : path.startsWith('/careers')
                ? 'careers_view'
                : 'page_view';
    const source = landed.current
      ? undefined
      : trafficSource(document.referrer, window.location.hostname, window.location.search);
    landed.current = true;
    track(event, path, source);
  }, [path, allowed]);
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const send = (event: string) => track(event, window.location.pathname);
      // Server-rendered v2 buttons declare their event in data-event (src/components/v2/button.tsx).
      const declared = (e.target as Element).closest('[data-event]')?.getAttribute('data-event');
      if (declared && TRACKED_EVENTS.has(declared)) send(declared);
      const link = (e.target as Element).closest('a');
      if (link?.getAttribute('href') === '/assessment') send('cta_used');
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
  return null;
}
