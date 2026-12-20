import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// The app copy of the v2 tokens (src/styles/tokens-v2.css) must stay scoped to the
// flagged public wrapper and carry the same values as the reference docs/v2/tokens.css.
const app = readFileSync('src/styles/tokens-v2.css', 'utf8');
const reference = readFileSync('docs/v2/tokens.css', 'utf8');
const SCOPE = ".public-site[data-design='v2']";
// The app loads Fira Sans through next/font, which names the family in --font-fira.
// The family is also named directly, because Turbopack (next dev) puts a different name in the variable.
const fromNextFont = (value: string) =>
  value.replace("'Fira Sans'", "'Xarmoured Fira Sans', var(--font-fira)");

// Comments, and @keyframes / @property blocks: their steps are not selectors.
const strip = (css: string) =>
  css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/@keyframes [\w-]+\s*\{(?:[^{}]*\{[^{}]*\})*\s*\}/g, '')
    .replace(/@property [\w-]+\s*\{[^{}]*\}/g, '');
function declarations(css: string) {
  const out: Record<string, string> = {};
  for (const block of strip(css).matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selector = block[1].trim();
    for (const d of block[2].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g))
      out[`${selector.replace(/\s+/g, ' ')}|${d[1]}`] = d[2].replace(/\s+/g, ' ').trim();
  }
  return out;
}

describe('v2 design tokens', () => {
  it.each([
    'src/styles/tokens-v2.css',
    'src/styles/v2.css',
    'src/styles/v2-pages.css',
    'src/styles/v2-motion.css',
  ])('%s scopes every selector under the flagged public wrapper', (file) => {
    const selectors = [...strip(readFileSync(file, 'utf8')).matchAll(/([^{}]+)\{/g)]
      .map((m) => m[1].trim())
      .filter((s) => !s.startsWith('@'));
    expect(selectors.length).toBeGreaterThan(0);
    for (const group of selectors)
      // Split on top-level commas only: :is(h2, h3) is one selector.
      for (const s of group.split(/,(?![^(]*\))/)) expect(s.trim()).toContain(SCOPE);
  });

  it('matches the reference token values', () => {
    const scoped = (selector: string) =>
      selector
        .replace(/^:root\[data-theme='light'\]$/, `:root[data-theme='light'] ${SCOPE}`)
        .replace(/^:root$/, SCOPE)
        .replace(/^\.band-ground$/, `${SCOPE} .band-ground`);
    const expected: Record<string, string> = {};
    for (const [key, value] of Object.entries(declarations(reference))) {
      const [selector, name] = key.split('|');
      expected[`${scoped(selector)}|${name}`] = fromNextFont(value);
    }
    expect(declarations(app)).toEqual(expected);
  });
});
