'use client';
import { useEffect } from 'react';
import { choiceFrom, CONSENT_CHANGED } from '@/lib/consent';
import { clarityId, gaId } from '@/lib/web-analytics';

declare global {
  interface Window {
    dataLayer?: unknown[];
    clarity?: { (...args: unknown[]): void; q?: unknown[] };
  }
}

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
  // Runs only after Accept, which covers statistics and never advertising.
  gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  gtag('js', new Date());
  // Client-side navigations are counted by GA4 enhanced measurement (browser history events).
  // Sending page_view here as well would count them twice.
  gtag('config', gaId, { allow_google_signals: false });
  load(`https://www.googletagmanager.com/gtag/js?id=${gaId}`);
}

function startClarity() {
  if (!clarityId || window.clarity) return;
  const clarity: NonNullable<Window['clarity']> = function () {
    (clarity.q ??= []).push(arguments);
  };
  window.clarity = clarity;
  clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
  load(`https://www.clarity.ms/tag/${clarityId}`);
}

/** Removes the tools' cookies, which they set on the widest domain they can. */
function clearCookies() {
  const names = document.cookie
    .split(';')
    .map((c) => c.split('=')[0].trim())
    .filter((name) => /^(_ga(_.+)?|_clck|_clsk)$/.test(name));
  const host = window.location.hostname.split('.');
  for (const name of names) {
    document.cookie = `${name}=; Max-Age=0; Path=/`;
    for (let i = 0; i < host.length - 1; i++)
      document.cookie = `${name}=; Max-Age=0; Path=/; Domain=${host.slice(i).join('.')}`;
  }
}

/**
 * Loads GA4 and Clarity on public pages once the visitor accepts statistics (docs/compliance.md).
 * Skips private CMS previews. A running tool cannot be unloaded, so rejecting reloads the page.
 */
export function WebAnalytics() {
  useEffect(() => {
    if (!gaId && !clarityId) return;
    const apply = () => {
      if (choiceFrom(document.cookie) === 'yes') {
        if (new URLSearchParams(window.location.search).get('preview') === 'true') return;
        startGoogleAnalytics();
        startClarity();
        return;
      }
      clearCookies();
      if (!window.dataLayer && !window.clarity) return;
      // Stops Google Analytics from sending a last event as the page closes.
      (window as unknown as Record<string, unknown>)[`ga-disable-${gaId}`] = true;
      window.location.reload();
    };
    apply();
    window.addEventListener(CONSENT_CHANGED, apply);
    return () => window.removeEventListener(CONSENT_CHANGED, apply);
  }, []);
  return null;
}
