'use client';
import { useState, useRef } from 'react';
import {
  Bold,
  Heading2,
  Image as ImageIcon,
  Link2,
  List,
  ListOrdered,
  Upload,
  Eye,
  Pencil,
  X,
} from 'lucide-react';
import type { UseFormRegister } from 'react-hook-form';
import type { Field } from '@/lib/modules';
import { tidyUrl } from '@/lib/admin-ui';
import { Markdown } from './markdown';

export type Choice = { value: string; label: string };
export type Asset = { url: string; title: string; image: boolean };
type Props = {
  field: Field;
  value: any;
  error?: string;
  register: UseFormRegister<any>;
  onChange: (value: string) => void;
  /** Records to tick, for fields that store one id or slug per line. */
  choices?: Choice[];
  assets: Asset[];
  canUpload: boolean;
  locked?: boolean;
};
const IDEAL: Record<string, [number, number]> = {
  seo_title: [15, 60],
  seo_description: [110, 160],
};
const FILES = ['og_image', 'photo', 'file', 'download'];

export function AdminField(props: Props) {
  const { field, value, error, register, onChange, choices, locked } = props;
  const id = `field-${field.key}`;
  // In the server's HTML too, so the boxes are never empty while the page is still loading.
  const [first] = useState(value ?? '');
  const name = `data.${field.key}`;
  const described = `${field.help ? `${id}-help ` : ''}${id}-error`;
  const common = {
    id,
    ...(field.type === 'checkbox' ? {} : { defaultValue: first }),
    'aria-describedby': described,
    'aria-invalid': error ? true : undefined,
  };
  const help = field.help && (
    <small id={`${id}-help`} className="field-help">
      {field.help}
    </small>
  );
  const problem = (
    <span id={`${id}-error`} className="error-text">
      {error}
    </span>
  );
  if (field.type === 'checkbox')
    return (
      <div className="field">
        <div className="switch-row">
          <div>
            <label htmlFor={id}>{field.label}</label>
            {help}
          </div>
          <input
            type="checkbox"
            className="switch"
            defaultChecked={Boolean(first)}
            {...common}
            {...register(name)}
          />
        </div>
        {problem}
      </div>
    );
  if (choices) {
    const chosen = String(value || '')
      .split(/\r?\n/)
      .map((v) => v.trim())
      .filter(Boolean);
    return (
      <fieldset className="field choice-field" aria-describedby={described}>
        <legend>{field.label}</legend>
        {help}
        <input type="hidden" {...register(name)} />
        <div className="choice-list">
          {choices.map((c) => (
            <label key={c.value}>
              <input
                type="checkbox"
                checked={chosen.includes(c.value)}
                onChange={(e) =>
                  onChange(
                    (e.target.checked
                      ? [...chosen, c.value]
                      : chosen.filter((v) => v !== c.value)
                    ).join('\n')
                  )
                }
              />
              {c.label}
            </label>
          ))}
          {!choices.length && <p>Nothing to choose from yet.</p>}
        </div>
        {problem}
      </fieldset>
    );
  }
  const ideal = IDEAL[field.key];
  const length = String(value || '').length;
  return (
    <div className="field">
      <div className="field-top">
        <label htmlFor={id}>{field.label}</label>
        {ideal && length > 0 && (
          <span className={length < ideal[0] || length > ideal[1] ? 'count off' : 'count'}>
            {length} characters
            {length > ideal[1] ? ' · too long' : length < ideal[0] ? ' · short' : ' · good'}
          </span>
        )}
      </div>
      {help}
      {field.type === 'markdown' ? (
        <TextEditor {...props} common={common} name={name} />
      ) : field.type === 'textarea' ? (
        <textarea rows={3} {...common} {...register(name)} />
      ) : field.type === 'select' ? (
        <select disabled={locked} {...common} {...register(name)}>
          <option value="">Choose…</option>
          {field.options?.map((o) => (
            <option key={o} value={o}>
              {o.charAt(0).toUpperCase() + o.slice(1).replaceAll('-', ' ')}
            </option>
          ))}
        </select>
      ) : FILES.includes(field.key) ? (
        <FileField {...props} common={common} name={name} />
      ) : (
        <input
          type={field.type === 'url' ? 'text' : field.type || 'text'}
          inputMode={field.type === 'url' ? 'url' : undefined}
          {...common}
          {...register(name, {
            ...(field.type === 'number'
              ? { setValueAs: (v: any) => (v === '' || v == null ? null : Number(v)) }
              : {}),
            ...(field.type === 'url'
              ? {
                  onBlur: (e: any) => {
                    const tidy = tidyUrl(e.target.value);
                    if (tidy !== e.target.value) onChange(tidy);
                  },
                }
              : {}),
          })}
        />
      )}
      {problem}
    </div>
  );
}

/** Markdown with buttons, so nobody has to know the syntax. */
function TextEditor({
  value,
  register,
  onChange,
  common,
  name,
}: Props & { common: Record<string, any>; name: string }) {
  const [show, setShow] = useState(false);
  const edit = (change: (picked: string) => [string, number, number]) => {
    const el = document.getElementById(common.id) as HTMLTextAreaElement | null;
    if (!el) return;
    const { selectionStart: a, selectionEnd: b } = el;
    const text = el.value;
    const [insert, from, to] = change(text.slice(a, b));
    onChange(text.slice(0, a) + insert + text.slice(b));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(a + from, a + to);
    });
  };
  const wrap = (before: string, after: string, empty: string) =>
    edit((s) => {
      const body = s || empty;
      return [before + body + after, before.length, before.length + body.length];
    });
  const lines = (mark: (i: number) => string, empty: string) =>
    edit((s) => {
      const out = (s || empty)
        .split('\n')
        .map((line, i) => mark(i) + line)
        .join('\n');
      return [`\n${out}\n`, 1, 1 + out.length];
    });
  const tools = [
    ['Bold', Bold, () => wrap('**', '**', 'bold text')],
    ['Heading', Heading2, () => lines(() => '## ', 'Heading')],
    ['Bulleted list', List, () => lines(() => '- ', 'First point')],
    ['Numbered list', ListOrdered, () => lines((i) => `${i + 1}. `, 'First step')],
    ['Link', Link2, () => wrap('[', '](https://)', 'link text')],
  ] as const;
  return (
    <div className="text-editor">
      <div className="text-tools">
        {tools.map(([label, Icon, run]) => (
          <button
            type="button"
            key={label}
            title={label}
            aria-label={label}
            disabled={show}
            onClick={run}
          >
            <Icon size={17} />
          </button>
        ))}
        <button
          type="button"
          className="text-toggle"
          aria-pressed={show}
          onClick={() => setShow(!show)}
        >
          {show ? <Pencil size={15} /> : <Eye size={15} />}
          {show ? 'Edit text' : 'See formatting'}
        </button>
      </div>
      {show && (
        <div className="text-preview">
          <Markdown>{String(value || 'Nothing written yet.')}</Markdown>
        </div>
      )}
      <textarea rows={9} hidden={show} className="markdown-input" {...common} {...register(name)} />
    </div>
  );
}

/** A link to a file, filled in by uploading or by picking from the media library. */
function FileField({
  field,
  value,
  register,
  onChange,
  common,
  name,
  assets,
  canUpload,
}: Props & { common: Record<string, any>; name: string }) {
  const image = ['og_image', 'photo'].includes(field.key);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const options = assets.filter((a) => a.image === image);
  async function upload(file?: File) {
    if (!file) return;
    setBusy(true);
    setMessage('');
    try {
      const body = new FormData();
      body.set('file', file);
      body.set('bucket', 'public-assets');
      const res = await fetch('/api/admin/media-upload', { method: 'POST', body });
      const result = await res.json().catch(() => ({ error: 'Upload failed. Please try again.' }));
      if (!res.ok) throw new Error(result.error);
      onChange(result.url);
      setMessage('Uploaded. Save to keep it here.');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Upload failed. Please try again.');
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  }
  return (
    <div className="file-field">
      {image && value && <img src={String(value)} alt="" />}
      <input type="text" placeholder="No file chosen" {...common} {...register(name)} />
      <div className="button-row">
        {canUpload && (
          <button
            type="button"
            className="button secondary compact"
            disabled={busy}
            onClick={() => input.current?.click()}
          >
            <Upload size={15} />
            {busy ? 'Uploading…' : 'Upload'}
          </button>
        )}
        <input
          ref={input}
          type="file"
          hidden
          aria-label={`Upload ${field.label}`}
          accept={image ? 'image/png,image/jpeg,image/webp,image/avif' : 'application/pdf'}
          onChange={(e) => upload(e.target.files?.[0])}
        />
        {options.length > 0 && (
          <button
            type="button"
            className="button secondary compact"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <ImageIcon size={15} />
            Choose from library
          </button>
        )}
        {value && (
          <button type="button" className="button secondary compact" onClick={() => onChange('')}>
            <X size={15} />
            Remove
          </button>
        )}
      </div>
      {message && (
        <p role="status" className="field-help">
          {message}
        </p>
      )}
      {open && (
        <div className="asset-list">
          {options.map((a) => (
            <button
              type="button"
              key={a.url}
              onClick={() => {
                onChange(a.url);
                setOpen(false);
              }}
            >
              {a.image && <img src={a.url} alt="" loading="lazy" />}
              <span>{a.title}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
