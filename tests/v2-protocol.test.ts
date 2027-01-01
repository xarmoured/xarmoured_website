import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ProtocolV2 } from '../src/components/v2/protocol';
import { evidenceLifecycle, maturityTagLabel, protocolComponents } from '../src/lib/capabilities';

describe('Protocol claims', () => {
  it('labels every lifecycle step and component as available (repo v2.1.45 checked)', () => {
    for (const s of evidenceLifecycle) expect(s.maturity).toBe('available');
    for (const c of protocolComponents) expect(c.maturity).toBe('available');
  });
});

describe('ProtocolV2', () => {
  const html = renderToStaticMarkup(h(ProtocolV2, { breadcrumbs: null }));
  const main = html.split('class="v2-cta')[0];

  it('leads with the available tag before the h1', () => {
    const tag = main.indexOf(maturityTagLabel.available);
    expect(tag).toBeGreaterThan(-1);
    expect(tag).toBeLessThan(main.indexOf('<h1'));
    expect(main.match(/<h1[ >]/g)).toHaveLength(1);
  });

  it('never labels any part of Protocol as in development or planned', () => {
    expect(main).not.toContain(maturityTagLabel.development);
    expect(main).not.toContain(maturityTagLabel.planned);
  });

  it('does not advertise what Protocol itself marks unverified or switched off', () => {
    expect(main).not.toMatch(/simulator|Sentinel|Defender|Splunk|Security Onion|Slack/);
  });

  it('shows a video only for a YouTube link', () => {
    const page = (videoUrl?: string) =>
      renderToStaticMarkup(h(ProtocolV2, { breadcrumbs: null, videoUrl }));
    expect(page('https://youtu.be/dQw4w9WgXcQ')).toContain('Play video');
    expect(page('https://youtu.be/dQw4w9WgXcQ')).not.toContain('<iframe');
    for (const none of [undefined, '', 'https://example.com/watch?v=dQw4w9WgXcQ'])
      expect(page(none)).not.toContain('v2-video');
  });

  it('offers a conversation, never a primary button, for Protocol', () => {
    expect(main).toContain('href="/assessment?topic=protocol"');
    expect(main).not.toContain('class="v2-button"');
  });
});
