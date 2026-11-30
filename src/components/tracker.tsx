'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import type { ButtonEvent } from './v2/button';
/** Click events a data-event attribute may send; anything else is ignored. */
const TRACKED_EVENTS = new Set<string>(['booking_click'] satisfies ButtonEvent[]);
export function AnalyticsTracker() {
  const path = usePathname();
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('preview') === 'true') return;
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
    fetch('/api/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event, path }),
      keepalive: true,
    }).catch(() => {});
  }, [path]);
  useEffect(() => {
    const track = (e: MouseEvent) => {
      if (new URLSearchParams(window.location.search).get('preview') === 'true') return;
      const send = (event: string) =>
        fetch('/api/events', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ event, path: window.location.pathname }),
          keepalive: true,
        }).catch(() => {});
      // Server-rendered v2 buttons declare their event in data-event (src/components/v2/button.tsx).
      const declared = (e.target as Element).closest('[data-event]')?.getAttribute('data-event');
      if (declared && TRACKED_EVENTS.has(declared)) send(declared);
      const link = (e.target as Element).closest('a');
      if (link?.getAttribute('href') === '/assessment') send('cta_used');
    };
    document.addEventListener('click', track);
    return () => document.removeEventListener('click', track);
  }, []);
  return null;
}
