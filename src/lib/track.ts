// The only way the site sends a visit statistic. Nothing leaves the browser before Accept;
// /api/events checks the same cookie again on the server.
import { choiceFrom } from './consent';

export function track(event: string, path: string, source?: string) {
  if (choiceFrom(document.cookie) !== 'yes') return;
  if (new URLSearchParams(window.location.search).get('preview') === 'true') return;
  fetch('/api/events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ event, path, source }),
    keepalive: true,
  }).catch(() => {});
}
