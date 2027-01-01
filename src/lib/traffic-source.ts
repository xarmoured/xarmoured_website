/**
 * Where a visit came from, as a broad category (docs/v2/08-seo-aeo.md, S13). The browser works it
 * out and sends only the category; the referring URL itself is never sent or stored.
 */
export const TRAFFIC_SOURCES = {
  'ai-chatgpt': 'ChatGPT',
  'ai-perplexity': 'Perplexity',
  'ai-claude': 'Claude',
  'ai-copilot': 'Copilot',
  'ai-gemini': 'Gemini',
  search: 'Search engines',
  social: 'Social networks',
  referral: 'Other websites',
  direct: 'Direct or unknown',
} as const;
export type TrafficSource = keyof typeof TRAFFIC_SOURCES;

export const isTrafficSource = (v: unknown): v is TrafficSource =>
  typeof v === 'string' && Object.hasOwn(TRAFFIC_SOURCES, v);
export const isAiSource = (v: unknown) => isTrafficSource(v) && v.startsWith('ai-');

/** First match wins, so assistants on a search engine's domain come before the engine. */
const HOSTS: [TrafficSource, RegExp][] = [
  ['ai-chatgpt', /(^|\.)(chatgpt\.com|chat\.openai\.com)$/],
  ['ai-perplexity', /(^|\.)perplexity\.ai$/],
  ['ai-claude', /(^|\.)claude\.ai$/],
  ['ai-copilot', /^copilot\.(microsoft|cloud\.microsoft)(\.com)?$/],
  ['ai-gemini', /^gemini\.google\.com$/],
  [
    'search',
    /^(www\.)?google(\.com?)?\.[a-z]{2,3}$|(^|\.)(bing\.com|duckduckgo\.com|ecosia\.org|baidu\.com|qwant\.com|startpage\.com)$|^search\.(brave\.com|yahoo\.com)$|(^|\.)search\.yahoo\.com$|(^|\.)yandex\.[a-z]{2,3}$/,
  ],
  [
    'social',
    /(^|\.)(linkedin\.com|lnkd\.in|x\.com|twitter\.com|t\.co|facebook\.com|instagram\.com|reddit\.com|youtube\.com|threads\.net|threads\.com|bsky\.app)$/,
  ],
];

const match = (host: string) => HOSTS.find(([, pattern]) => pattern.test(host))?.[0];

/**
 * The category for a page load, or undefined when the visitor came from this same site, which is
 * not a new visit. Assistants often strip the referrer but add utm_source (ChatGPT sends
 * utm_source=chatgpt.com), so a recognised utm_source is used first.
 */
export function trafficSource(
  referrer: string,
  siteHost: string,
  search = ''
): TrafficSource | undefined {
  let host = '';
  try {
    host = new URL(referrer).hostname.toLowerCase();
  } catch {}
  if (host && host === siteHost.toLowerCase()) return undefined;
  const tagged = match((new URLSearchParams(search).get('utm_source') || '').toLowerCase());
  return tagged ?? (host ? (match(host) ?? 'referral') : 'direct');
}
