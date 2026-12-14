'use client';
// v2 copy button for code blocks in research write-ups (docs/v2/07-rollout.md, 3.4). It sits after
// the server-rendered <pre> and copies that block's text. Without JavaScript, or without the
// Clipboard API, it stays hidden, so it never shows a control that does nothing.
import { useEffect, useRef, useState } from 'react';

export function CodeCopy() {
  const ref = useRef<HTMLButtonElement>(null);
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    setReady(typeof navigator !== 'undefined' && !!navigator.clipboard?.writeText);
  }, []);

  useEffect(() => {
    if (state === 'idle') return;
    const t = window.setTimeout(() => setState('idle'), 2000);
    return () => window.clearTimeout(t);
  }, [state]);

  async function copy() {
    const pre = ref.current?.parentElement?.querySelector('pre');
    if (!pre) return;
    try {
      await navigator.clipboard.writeText(pre.textContent ?? '');
      setState('copied');
    } catch {
      setState('failed');
    }
  }

  return (
    <button
      ref={ref}
      type="button"
      className="v2-code-copy"
      hidden={!ready}
      onClick={copy}
    >
      <span aria-live="polite">
        {state === 'copied' ? 'Copied' : state === 'failed' ? 'Copy failed' : 'Copy'}
        <span className="sr-only"> code</span>
      </span>
    </button>
  );
}
