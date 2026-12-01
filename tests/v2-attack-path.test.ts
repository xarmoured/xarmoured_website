import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AttackPath } from '../src/components/v2/attack-path';

describe('AttackPath', () => {
  const html = renderToStaticMarkup(h(AttackPath));

  it('draws each hop as its own path, so a stage can show part of the route', () => {
    // Chromium restarts a dash pattern at every subpath; one multi-part path made Discover, Trace
    // and Validate look the same. Four hops per drawing, path and retest, desktop and mobile.
    expect(html.match(/class="ap-path"/g)).toHaveLength(8);
    expect(html.match(/class="ap-retest"/g)).toHaveLength(8);
    for (const tag of html.match(/<path class="ap-(?:path|retest)"[^>]*>/g) || []) {
      expect(tag).toMatch(/data-hop="[0-3]"/);
      expect(tag).toMatch(/--len:\d+/);
      // Each hop is a single subpath.
      expect(tag.match(/d="([^"]+)"/)![1].match(/M/g)).toHaveLength(1);
    }
  });

  it('renders the final state with the stepper disabled until its script runs', () => {
    expect(html.match(/<button[^>]*data-go="\d"[^>]*disabled/g)).toHaveLength(5);
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('Illustrative example. Not live data.');
  });
});
