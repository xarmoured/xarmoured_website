'use client';
// v2 ThemeSwitch (docs/v2/02-components.md): a radio group in the footer (System, Dark, Light), since
// theme switching is rare and leaves the header. Same storage key and behaviour as v1's ThemeControl,
// including following the system theme while "System" is chosen. applyTheme switches without
// playing colour transitions (src/lib/theme.ts).
import { useEffect, useId, useState } from 'react';
import { applyTheme } from '@/lib/theme';

const OPTIONS = [
  { value: 'system', label: 'System' },
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
] as const;

const resolve = (choice: string): 'dark' | 'light' =>
  choice === 'light' || choice === 'dark'
    ? choice
    : matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';

export function ThemeSwitch() {
  const [choice, setChoice] = useState('system');
  const name = useId();
  useEffect(() => {
    try {
      setChoice(localStorage.getItem('xa-theme') || 'system');
    } catch {}
    const media = matchMedia('(prefers-color-scheme: dark)');
    const follow = () => {
      try {
        const stored = localStorage.getItem('xa-theme');
        if (!stored || stored === 'system') applyTheme(media.matches ? 'dark' : 'light');
      } catch {}
    };
    media.addEventListener('change', follow);
    return () => media.removeEventListener('change', follow);
  }, []);
  const change = (next: string) => {
    setChoice(next);
    try {
      localStorage.setItem('xa-theme', next);
    } catch {}
    applyTheme(resolve(next));
    window.dispatchEvent(new Event('xa-theme-change'));
  };
  return (
    <fieldset className="v2-theme-switch">
      <legend>Theme</legend>
      {OPTIONS.map((o) => (
        <label key={o.value}>
          <input
            type="radio"
            name={name}
            value={o.value}
            checked={choice === o.value}
            onChange={() => change(o.value)}
          />
          <span>{o.label}</span>
        </label>
      ))}
    </fieldset>
  );
}
