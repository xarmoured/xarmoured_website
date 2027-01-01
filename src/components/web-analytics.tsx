'use client';
import { useEffect } from 'react';
import { clarityId, gaId } from '@/lib/web-analytics';

declare global {
  interface Window {
    dataLayer?: unknown[];
    clarity?: { (...args: unknown[]): void; q?: unknown[] };
  }
}

/** Where analytics cookies need prior consent: EU, other EEA states, UK and Switzerland. */
const CONSENT_REGIONS =
  'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO GB CH'.split(
    ' '
  );

function load(src: string) {
  const script = document.createElement('script');
  script.async = true;
  script.src = src;
  document.head.appendChild(script);
}

function startGoogleAnalytics() {
  if (!gaId || window.dataLayer) return;
  const layer: unknown[] = (window.dataLayer = []);
  // gtag.js only accepts the arguments object itself, not an array.
  function gtag(..._args: unknown[]) {
    layer.push(arguments);
  }
  const ads = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
  gtag('consent', 'default', { ...ads, analytics_storage: 'granted' });
  // No consent banner yet, so these regions are measured without cookies.
  gtag('consent', 'default', { ...ads, analytics_storage: 'denied', region: CONSENT_REGIONS });
  gtag('js', new Date());
  // Client-side navigations are counted by GA4 enhanced measurement (browser history events).
  // Sending page_view here as well would count them twice.
  gtag('config', gaId);
  load(`https://www.googletagmanager.com/gtag/js?id=${gaId}`);
}

function startClarity() {
  if (!clarityId || window.clarity) return;
  const clarity: NonNullable<Window['clarity']> = function () {
    (clarity.q ??= []).push(arguments);
  };
  window.clarity = clarity;
  load(`https://www.clarity.ms/tag/${clarityId}`);
}

/** Loads GA4 and Clarity on public pages, after hydration. Skips private CMS previews. */
export function WebAnalytics() {
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('preview') === 'true') return;
    startGoogleAnalytics();
    startClarity();
  }, []);
  return null;
}
