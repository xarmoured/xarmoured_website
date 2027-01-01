'use client';
// Cookie banner (docs/compliance.md). Not a modal: the page stays usable, and both answers carry
// the same weight. Statistics stay off until Accept (src/lib/track.ts).
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { CONSENT_CHANGED, CONSENT_COOKIE, OPEN_CONSENT, type CookieChoice } from '@/lib/consent';
import { analyticsTools, clarityId } from '@/lib/web-analytics';

export function CookieBanner({ initial }: { initial: CookieChoice }) {
  const [choice, setChoice] = useState<CookieChoice>(initial);
  const [open, setOpen] = useState(!initial);
  const bar = useRef<HTMLElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const show = () => {
      opener.current = document.activeElement as HTMLElement | null;
      setOpen(true);
      requestAnimationFrame(() => bar.current?.focus());
    };
    window.addEventListener(OPEN_CONSENT, show);
    return () => window.removeEventListener(OPEN_CONSENT, show);
  }, []);
  const choose = (next: 'yes' | 'no') => {
    document.cookie = `${CONSENT_COOKIE}=${next}; Max-Age=${180 * 86400}; Path=/; SameSite=Lax${
      window.location.protocol === 'https:' ? '; Secure' : ''
    }`;
    setChoice(next);
    setOpen(false);
    opener.current?.focus();
    window.dispatchEvent(new Event(CONSENT_CHANGED));
  };
  if (!open) return null;
  return (
    <section className="xa-cookie-banner" aria-labelledby="cookie-title" ref={bar} tabIndex={-1}>
      <div>
        <h2 id="cookie-title">May we count your visit?</h2>
        <p>
          If you accept, we record which pages are opened and what kind of site visitors came from.
          {analyticsTools.length > 0 &&
            ` ${analyticsTools.join(' and ')} will also measure your visit using cookies${
              clarityId ? ', including a recording of clicks and scrolling' : ''
            }.`}{' '}
          No advertising, and no tracking on other websites. It stays off unless you accept. If you
          are under 18, please reject. <Link href="/cookies">Read the cookie policy</Link>
        </p>
        {choice && <p>Your choice now: {choice === 'yes' ? 'accepted' : 'rejected'}.</p>}
      </div>
      <div className="xa-cookie-actions">
        <button type="button" onClick={() => choose('no')}>
          Reject cookies
        </button>
        <button type="button" onClick={() => choose('yes')}>
          Accept cookies
        </button>
      </div>
    </section>
  );
}

export function CookieSettings() {
  return (
    <button
      type="button"
      className="xa-cookie-settings"
      onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT))}
    >
      Cookie settings
    </button>
  );
}
