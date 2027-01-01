// Consent wording and the cookie choice, shared by the browser and the server (docs/compliance.md).
import { analyticsTools } from './web-analytics';

/** The exact words people agree to are saved with each submission, with this version. */
export const CONSENT_VERSION = '2027-01-01';
export const CONSENT_TEXT = {
  assessment:
    'I am 18 or older, and I agree to Xarmoured using these details to reply to my request.',
  application:
    'I am 18 or older, and I agree to Xarmoured using these details and my resume to consider my application.',
} as const;
export const CONSENT_ERROR = 'Tick the box to agree before sending.';

/** Enquiries and applications that led nowhere are erased after this many months (migration 009). */
export const KEEP_MONTHS = 12;

/**
 * Remembers the visitor's own choice about visit statistics for 180 days. Accepting our own counter
 * is not accepting outside tools, so switching those on uses a new name and asks everyone again.
 */
export const CONSENT_COOKIE = analyticsTools.length ? 'xa-consent-tools' : 'xa-consent';
export type CookieChoice = 'yes' | 'no' | '';
export const readChoice = (value?: string): CookieChoice =>
  value === 'yes' || value === 'no' ? value : '';
export const choiceFrom = (cookies: string): CookieChoice =>
  readChoice(cookies.match(new RegExp(`(?:^|;\\s*)${CONSENT_COOKIE}=([^;]*)`))?.[1]);

export const OPEN_CONSENT = 'xa-open-consent';
export const CONSENT_CHANGED = 'xa-consent-changed';
