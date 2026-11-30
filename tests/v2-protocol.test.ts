import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ProtocolV2 } from '../src/components/v2/protocol';
import { evidenceLifecycle, maturityTagLabel, protocolComponents } from '../src/lib/capabilities';

describe('Protocol claims', () => {
  it('labels every lifecycle step and component, and none is available now', () => {
    for (const s of evidenceLifecycle) expect(['development', 'planned']).toContain(s.maturity);
    for (const c of protocolComponents) expect(['development', 'planned']).toContain(c.maturity);
  });
});

describe('ProtocolV2', () => {
  const html = renderToStaticMarkup(h(ProtocolV2, { breadcrumbs: null }));
  const main = html.split('class="v2-cta')[0];

  it('leads with the in-development tag before the h1', () => {
    const tag = main.indexOf(maturityTagLabel.development);
    expect(tag).toBeGreaterThan(-1);
    expect(tag).toBeLessThan(main.indexOf('<h1'));
    expect(main.match(/<h1[ >]/g)).toHaveLength(1);
  });

  it('only uses "Available now" in the maturity key, which says Protocol has none', () => {
    expect(main.match(new RegExp(maturityTagLabel.available, 'g'))).toHaveLength(1);
    expect(main).toContain('No part of Protocol is listed here.');
  });

  it('offers a conversation, never a primary button, for Protocol', () => {
    expect(main).toContain('href="/assessment?topic=protocol"');
    expect(main).not.toContain('class="v2-button"');
  });
});
