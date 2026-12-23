import { fromMarkdown } from 'mdast-util-from-markdown';
import { toMarkdown } from 'mdast-util-to-markdown';

/**
 * Text is stored as Markdown and edited visually. These functions convert between the two with
 * the same parser the website renders with (react-markdown), so the editor shows what visitors
 * see. Anything the editor cannot represent makes `toDoc` return null, and the caller falls back
 * to plain text instead of silently dropping it.
 */
export type Mark = { type: string; attrs?: Record<string, any> };
export type DocNode = {
  type: string;
  attrs?: Record<string, any>;
  content?: DocNode[];
  text?: string;
  marks?: Mark[];
};
type Md = { type: string; children?: Md[]; [key: string]: any };
class Unsupported extends Error {}

function inline(nodes: Md[], marks: Mark[] = []): DocNode[] {
  return nodes.flatMap((n): DocNode[] => {
    const text = (value: string, extra: Mark[] = []): DocNode[] =>
      value
        ? [
            {
              type: 'text',
              text: value,
              ...(marks.length + extra.length ? { marks: [...marks, ...extra] } : {}),
            },
          ]
        : [];
    if (n.type === 'text') return text(n.value.replace(/\s*\n\s*/g, ' '));
    if (n.type === 'strong') return inline(n.children!, [...marks, { type: 'bold' }]);
    if (n.type === 'emphasis') return inline(n.children!, [...marks, { type: 'italic' }]);
    if (n.type === 'inlineCode') return text(n.value, [{ type: 'code' }]);
    if (n.type === 'link')
      return inline(n.children!, [
        ...marks,
        { type: 'link', attrs: { href: n.url, title: n.title || null } },
      ]);
    if (n.type === 'break') return [{ type: 'hardBreak' }];
    throw new Unsupported(n.type);
  });
}
function block(n: Md): DocNode {
  const children = () => n.children!.map(block);
  switch (n.type) {
    case 'paragraph': {
      if (n.children!.length === 1 && n.children![0].type === 'image') {
        const { url, alt, title } = n.children![0];
        return { type: 'image', attrs: { src: url, alt: alt || '', title: title || null } };
      }
      return { type: 'paragraph', content: inline(n.children!) };
    }
    case 'heading':
      // The page title is the only first-level heading; the website shows "#" as "##".
      if (n.depth > 4) throw new Unsupported('heading');
      return {
        type: 'heading',
        attrs: { level: Math.max(2, n.depth) },
        content: inline(n.children!),
      };
    case 'blockquote':
      return { type: 'blockquote', content: children() };
    case 'list':
      return n.ordered
        ? { type: 'orderedList', attrs: { start: n.start ?? 1 }, content: children() }
        : { type: 'bulletList', content: children() };
    case 'listItem': {
      const items = children();
      // The editor needs every list item to begin with text.
      if (items[0]?.type !== 'paragraph') items.unshift({ type: 'paragraph' });
      return { type: 'listItem', content: items };
    }
    case 'code':
      if (n.meta) throw new Unsupported('code');
      return {
        type: 'codeBlock',
        attrs: { language: n.lang || null },
        ...(n.value ? { content: [{ type: 'text', text: n.value }] } : {}),
      };
    case 'thematicBreak':
      return { type: 'horizontalRule' };
    default:
      throw new Unsupported(n.type);
  }
}

const ORDER = ['link', 'bold', 'italic'];
/** Nests flat marks. Spaces at the edge of bold or italic move outside, as Markdown requires. */
function phrasing(nodes: DocNode[], level = 0): Md[] {
  if (level === ORDER.length)
    return nodes.map((n) =>
      n.type === 'hardBreak'
        ? { type: 'break' }
        : { type: n.marks?.some((m) => m.type === 'code') ? 'inlineCode' : 'text', value: n.text! }
    );
  const key = (n: DocNode) => {
    const mark = n.marks?.find((m) => m.type === ORDER[level]);
    return mark ? JSON.stringify([mark.attrs?.href, mark.attrs?.title]) : '';
  };
  const out: Md[] = [];
  for (let i = 0; i < nodes.length;) {
    const k = key(nodes[i]);
    let j = i + 1;
    while (j < nodes.length && key(nodes[j]) === k) j++;
    const inner = phrasing(nodes.slice(i, j), level + 1);
    const mark = nodes[i].marks?.find((m) => m.type === ORDER[level]);
    i = j;
    if (!mark) {
      out.push(...inner);
      continue;
    }
    if (level === 0) {
      out.push({
        type: 'link',
        url: mark.attrs?.href || '',
        title: mark.attrs?.title || null,
        children: inner,
      });
      continue;
    }
    let before = '';
    let after = '';
    const first = inner[0];
    if (first.type === 'text') {
      before = first.value.match(/^\s*/)[0];
      first.value = first.value.slice(before.length);
    }
    const last = inner[inner.length - 1];
    if (last.type === 'text') {
      after = last.value.match(/\s*$/)[0];
      last.value = last.value.slice(0, last.value.length - after.length);
    }
    const kept = inner.filter((n) => n.type !== 'text' || n.value);
    if (before) out.push({ type: 'text', value: before });
    if (kept.length)
      out.push({ type: ORDER[level] === 'bold' ? 'strong' : 'emphasis', children: kept });
    if (after) out.push({ type: 'text', value: after });
  }
  return out;
}
function line(nodes: DocNode[] = []): Md[] {
  const out = phrasing(nodes);
  while (out[0]?.type === 'break') out.shift();
  while (out[out.length - 1]?.type === 'break') out.pop();
  if (out[0]?.type === 'text') out[0].value = out[0].value.trimStart();
  const last = out[out.length - 1];
  if (last?.type === 'text') last.value = last.value.trimEnd();
  return out.filter((n) => n.type !== 'text' || n.value);
}
function unblock(n: DocNode): Md[] {
  const children = () => (n.content || []).flatMap(unblock);
  switch (n.type) {
    case 'paragraph': {
      const inner = line(n.content);
      return inner.length ? [{ type: 'paragraph', children: inner }] : [];
    }
    case 'heading': {
      const inner = line(n.content);
      return inner.length ? [{ type: 'heading', depth: n.attrs?.level || 2, children: inner }] : [];
    }
    case 'blockquote': {
      const inner = children();
      return inner.length ? [{ type: 'blockquote', children: inner }] : [];
    }
    case 'bulletList':
    case 'orderedList':
      return [
        {
          type: 'list',
          ordered: n.type === 'orderedList',
          start: n.type === 'orderedList' ? (n.attrs?.start ?? 1) : null,
          spread: false,
          children: (n.content || []).map((item) => ({
            type: 'listItem',
            spread: false,
            children: (item.content || []).flatMap(unblock),
          })),
        },
      ];
    case 'codeBlock':
      return [
        {
          type: 'code',
          lang: n.attrs?.language || null,
          value: (n.content || []).map((c) => c.text).join(''),
        },
      ];
    case 'horizontalRule':
      return [{ type: 'thematicBreak' }];
    case 'image':
      return n.attrs?.src
        ? [
            {
              type: 'paragraph',
              children: [
                {
                  type: 'image',
                  url: n.attrs.src,
                  alt: n.attrs.alt || '',
                  title: n.attrs.title || null,
                },
              ],
            },
          ]
        : [];
    default:
      return children();
  }
}
/** The editor's document as Markdown. */
export function docToMarkdown(doc: DocNode): string {
  const children = (doc.content || []).flatMap(unblock);
  if (!children.length) return '';
  return toMarkdown({ type: 'root', children } as any, {
    bullet: '-',
    rule: '-',
    emphasis: '*',
    fences: true,
    listItemIndent: 'one',
  }).trim();
}

const read = (markdown: string) => (fromMarkdown(markdown) as Md).children!.map(block);
/** What a reader sees: the order of nested marks and split runs of text make no difference. */
function meaning(nodes: DocNode[]): string {
  const clean = (n: DocNode): DocNode => {
    const content: DocNode[] = [];
    for (const child of (n.content || []).map(clean)) {
      const last = content[content.length - 1];
      if (
        child.type === 'text' &&
        last?.type === 'text' &&
        JSON.stringify(last.marks) === JSON.stringify(child.marks)
      )
        last.text = (last.text || '') + child.text;
      else content.push(child);
    }
    const marks = n.marks?.length
      ? [...n.marks].sort((a, b) => a.type.localeCompare(b.type))
      : undefined;
    return { ...n, marks, ...(n.content ? { content } : {}) };
  };
  return JSON.stringify(nodes.map(clean));
}
/** The Markdown as an editor document, or null when editing it visually would change it. */
export function toDoc(markdown: string): DocNode | null {
  try {
    const content = read(markdown);
    const doc = { type: 'doc', content: content.length ? content : [{ type: 'paragraph' }] };
    return meaning(read(docToMarkdown(doc))) === meaning(content) ? doc : null;
  } catch {
    return null;
  }
}
/** Whether pasted plain text was written as Markdown, for example copied from an AI assistant. */
export const looksLikeMarkdown = (text: string) =>
  /^#{1,4} \S|^\s*[-*] \S.*\n\s*[-*] \S|^\s*1\. \S.*\n\s*2\. \S|\*\*\S[^*\n]*\*\*|\[[^\]\n]+\]\([^)\s]+\)|^```/m.test(
    text
  );
