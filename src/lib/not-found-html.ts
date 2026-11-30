import { BRAND_MARK_PATHS } from '@/design/brand-mark-paths';
import { designV2 } from '@/lib/design';

/**
 * Self-contained 404 document returned by the proxy with a real HTTP 404 status.
 * No scripts. Colors follow the Xarmoured tokens and the visitor's system theme.
 */
export function notFoundHtml() {
  if (designV2) return notFoundHtmlV2();
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page not found — Xarmoured</title><style>
:root{color-scheme:light dark;--bg:#f5f3ee;--fg:#10151b;--muted:#4f5964;--accent:#ac3d18;--line:#d2cec5}
@media(prefers-color-scheme:dark){:root{--bg:#0b0e11;--fg:#f0efeb;--muted:#b2b8bd;--accent:#ee9b68;--line:#252c33}}
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:32px;background:var(--bg);color:var(--fg);font-family:'Inter Variable',Inter,Arial,Helvetica,sans-serif;line-height:1.6}
main{max-width:560px;width:100%}.eyebrow{font-family:'IBM Plex Mono','SFMono-Regular',Consolas,monospace;font-size:12px;letter-spacing:.06em;color:var(--accent)}
h1{font-size:clamp(34px,6vw,52px);letter-spacing:-.05em;line-height:1.1;margin:16px 0}p{color:var(--muted);margin:0 0 28px}
a{color:var(--accent);text-underline-offset:4px}nav{display:flex;flex-wrap:wrap;gap:8px 20px;border-top:1px solid var(--line);padding-top:20px;margin-top:8px;font-size:14px}
.home{display:inline-block;font-weight:600;font-size:16px}
</style></head><body><main><span class="eyebrow">404 / UNMAPPED TERRITORY</span><h1>This page isn’t here.</h1><p>It may have moved, been archived, or isn’t published yet.</p><a class="home" href="/">Back to Xarmoured →</a><nav aria-label="Main pages"><a href="/services">Services</a><a href="/industries">Solutions</a><a href="/protocol">Protocol</a><a href="/research">Research</a><a href="/assessment">Request an Assessment</a></nav></main></body></html>`;
}

/**
 * v2 404 (docs/v2/03-pages.md): on the black ground in both themes, the octagon, one sentence and
 * three ways on. Same rules as above: no scripts, real 404 from the proxy. The mark comes from the
 * same paths as BrandMark; system fonts, because next/font is not available to a static document.
 */
export function notFoundHtmlV2() {
  const mark = BRAND_MARK_PATHS.map((p) => `<path d="${p.d}" fill="${p.fill}"/>`).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | Xarmoured</title><style>
:root{color-scheme:dark}*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;align-items:center;padding:48px clamp(20px,4vw,48px);background:#000;color:#f2f4f5;font-family:ui-sans-serif,system-ui,-apple-system,'Segoe UI',sans-serif;line-height:1.6}
main{max-width:1240px;width:100%;margin:0 auto}svg{width:56px;height:56px;display:block}
h1{font-size:clamp(2.5rem,1.5rem + 3.4vw,4.5rem);font-weight:800;line-height:1.02;letter-spacing:-.025em;margin:32px 0 16px;max-width:14ch}
p{color:#9aa4ae;margin:0 0 32px;max-width:46ch;font-size:1.125rem}
nav{display:flex;flex-wrap:wrap;gap:8px 32px}
a{display:inline-flex;align-items:center;min-height:44px;color:#f2f4f5;font-weight:600;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:6px;text-decoration-color:#5c6670}
a:hover{text-decoration-color:#fc5b02}a:focus-visible{outline:2px solid #55c8c3;outline-offset:4px}
</style></head><body><main><svg viewBox="0 0 32 32" aria-hidden="true">${mark}</svg><h1>This page doesn’t exist.</h1><p>It may have moved, been archived, or not be published yet.</p><nav aria-label="Ways on"><a href="/services">Services</a><a href="/research">Research</a><a href="/assessment">Request an assessment</a></nav></main></body></html>`;
}
