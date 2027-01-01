import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { docToMarkdown, looksLikeMarkdown, toDoc, type DocNode } from '../src/lib/rich-text';
const text = (value: string, ...marks: string[]): DocNode => ({
  type: 'text',
  text: value,
  marks: marks.map((type) => ({ type })),
});
const paragraph = (...content: DocNode[]): DocNode => ({
  type: 'doc',
  content: [{ type: 'paragraph', content }],
});

describe('Visual editing of stored Markdown', () => {
  it('keeps every kind of formatting the website shows', () => {
    const source = [
      '## Heading',
      'A **bold** word, an *italic* one, **_both_**, `code` and a [link](https://a.test/x "T").',
      'First line\\\nsecond line',
      '- one\n- two\n  - nested\n\n3. three\n4. four',
      '> A quote',
      '```js\nconst a = "**not bold**";\n```',
      '![A chart](/images/a.png)',
      '---',
      '#### Small heading',
    ].join('\n\n');
    const doc = toDoc(source)!;
    expect(doc).not.toBeNull();
    const again = docToMarkdown(doc);
    expect(docToMarkdown(toDoc(again)!)).toBe(again);
    expect(again).toContain('[link](https://a.test/x "T")');
    expect(again).toContain('const a = "**not bold**";');
  });
  it('opens the content that ships with this project', () => {
    // The SQL seeds hold the real page, service and FAQ text inside quoted values.
    const files = readdirSync('.').filter((f) => /^xarmoured_.*\.sql$/.test(f));
    let checked = 0;
    for (const file of files)
      for (const [, value] of readFileSync(file, 'utf8').matchAll(/'((?:[^']|'')*)'/g)) {
        const source = value.replaceAll("''", "'");
        if (!/^#{2,3} |\n- |\*\*/m.test(source) || /insert into|jsonb?_build|\$\$/i.test(source))
          continue;
        checked++;
        expect(toDoc(source), source.slice(0, 300)).not.toBeNull();
      }
    expect(checked).toBeGreaterThan(20);
  });
  it('refuses text it cannot show, instead of dropping it', () => {
    for (const source of [
      'Before <b>raw</b> after',
      '<div>block</div>',
      'Text ![inline](/a.png) image',
      '[ref][1]\n\n[1]: https://a.test',
      '##### Level five',
    ])
      expect(toDoc(source), source).toBeNull();
  });
  it('keeps symbols that look like formatting as plain text', () => {
    for (const value of ['2 * 3 * 4', '# not a heading', '- not a list', '1. no', 'a_b_c', '<b>']) {
      const doc = toDoc(docToMarkdown(paragraph(text(value))));
      expect(doc?.content?.[0].content?.map((n) => n.text).join(''), value).toBe(value);
    }
  });
  it('moves spaces out of bold text', () => {
    expect(docToMarkdown(paragraph(text('A '), text('bold ', 'bold'), text('word')))).toBe(
      'A **bold** word'
    );
  });
  it('stores nothing for an empty editor', () => {
    expect(docToMarkdown({ type: 'doc', content: [{ type: 'paragraph' }] })).toBe('');
    expect(toDoc('')).toEqual({ type: 'doc', content: [{ type: 'paragraph' }] });
  });
  it('recognises pasted Markdown but not ordinary text', () => {
    expect(looksLikeMarkdown('## Title\n\nText')).toBe(true);
    expect(looksLikeMarkdown('- one\n- two')).toBe(true);
    expect(looksLikeMarkdown('We test 2 * 3 things - quickly.')).toBe(false);
  });
});
