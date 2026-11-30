// Checks a deployed site for the search problems in docs/v2/08-seo-aeo.md (S1, S2, S4, S5).
// Usage: node scripts/check-seo.mjs https://xarmoured.tech
// Read-only: it only sends GET requests to the site you name.
const base = new URL(process.argv[2] || 'https://xarmoured.tech').origin;
const ua = { 'User-Agent': 'xarmoured-seo-check' };
const failures = [];
const fail = (m) => (failures.push(m), console.log('FAIL', m));
const pass = (m) => console.log('ok  ', m);
const get = (url, redirect = 'manual') => fetch(url, { redirect, headers: ua });

const sitemap = await (await get(`${base}/sitemap.xml`, 'follow')).text();
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (!urls.length) fail('sitemap.xml lists no URLs');
const off = urls.filter((u) => new URL(u).origin !== base);
off.length
  ? fail(`${off.length} sitemap URLs are not on ${base}, e.g. ${off[0]}`)
  : pass(`${urls.length} sitemap URLs use ${base}`);

const robots = await (await get(`${base}/robots.txt`, 'follow')).text();
robots.includes(`Sitemap: ${base}/sitemap.xml`)
  ? pass('robots.txt points at this host’s sitemap')
  : fail(`robots.txt Sitemap line is not ${base}/sitemap.xml`);

const canonicals = new Map();
for (const url of urls) {
  const r = await get(url);
  if (r.status !== 200) {
    fail(
      `${url} returns ${r.status}${r.headers.get('location') ? ' → ' + r.headers.get('location') : ''}`
    );
    continue;
  }
  const html = await r.text();
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (!canonical) fail(`${url} has no canonical`);
  else if (canonical.replace(/\/$/, '') !== url.replace(/\/$/, ''))
    fail(`${url} has canonical ${canonical}; listed URLs should be their own canonical`);
  if (canonical) canonicals.set(canonical, [...(canonicals.get(canonical) || []), url]);
}
for (const [c, list] of canonicals)
  if (list.length > 1) fail(`${list.length} sitemap URLs share canonical ${c}`);
if (!failures.length) pass('every sitemap URL returns 200 and is its own canonical');

const llms = await get(`${base}/llms.txt`);
if (llms.status !== 200) fail(`llms.txt returns ${llms.status}`);
else {
  const links = [...(await llms.text()).matchAll(/\]\((https?:[^)]+)\)/g)].map((m) => m[1]);
  let bad = 0;
  for (const l of links) {
    const r = await get(l);
    if (r.status !== 200) (bad++, fail(`llms.txt link ${l} returns ${r.status}`));
  }
  if (!bad) pass(`${links.length} llms.txt links return 200 with no redirect`);
}

const sec = await get(`${base}/.well-known/security.txt`);
sec.status === 200
  ? pass('security.txt returns 200')
  : fail(`security.txt returns ${sec.status} (configure it in site settings)`);

console.log(failures.length ? `\n${failures.length} problem(s)` : '\nAll checks passed');
process.exit(failures.length ? 1 : 0);
