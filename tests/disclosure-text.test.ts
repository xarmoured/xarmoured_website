import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SecurityV2 } from '../src/components/v2/more-pages';
import { disclosureText } from '../src/lib/disclosure-text';

describe('fixed text on the disclosure page', () => {
  it('defers to the policy when one is shown, without a blanket refusal', () => {
    const { boundary, closing } = disclosureText(true);
    expect(boundary).not.toContain('This page does not authorize testing.');
    expect(boundary).toContain('in scope in the policy below');
    expect(boundary).toContain('customer or third-party systems');
    expect(closing).toContain('beyond the policy above');
  });
  it('grants nothing when no policy is shown', () => {
    const { boundary, closing } = disclosureText(false);
    expect(boundary).toContain('This page does not authorize testing.');
    expect(closing).toContain('or authorization to test systems');
    expect(boundary + closing).not.toContain('policy');
  });
  it('always says there is no paid bug bounty', () => {
    for (const has of [true, false])
      expect(disclosureText(has).closing).toContain('does not currently operate a paid bug bounty');
  });
});

describe('the rendered v2 disclosure page', () => {
  const render = (content?: string) =>
    renderToStaticMarkup(
      createElement(SecurityV2, {
        settings: { security_email: 'security@example.test' },
        policy: content ? ({ data: { content } } as any) : undefined,
        breadcrumbs: null,
      })
    );
  it('does not contradict a published policy', () => {
    const html = render('## Safe Harbour\n\nGood-faith research is authorised.');
    expect(html).toContain('Good-faith research is authorised.');
    expect(html).not.toContain('This page does not authorize testing.');
    expect(html).not.toContain('or authorization to test systems');
  });
  it('refuses authorization when there is no policy', () => {
    expect(render()).toContain('This page does not authorize testing.');
  });
});
