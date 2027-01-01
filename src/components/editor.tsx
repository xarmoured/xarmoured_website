'use client';
import { useState, useRef, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { modules, recordSchema, slugify, type Field, type RecordData } from '@/lib/modules';
import {
  COLLAPSED,
  LIVE,
  REVIEWED,
  addressPrefix,
  dataToSave,
  editorData,
  guideField,
  internalSlug,
  noun,
  sectionLabel,
  statusAction,
  statusMeaning,
  viewPath,
} from '@/lib/admin-ui';
import { Status } from './ui';
import { Markdown } from './markdown';
import { RecordActions } from './record-actions';
import { AdminField, type Asset, type Choice } from './admin-field';
import {
  ArrowLeft,
  ChevronDown,
  ArrowUpRight,
  Save,
  Check,
  Copy,
  Mail,
  Clock,
  LockKeyhole,
  Plus,
  AlertTriangle,
  Send,
  FileText,
} from 'lucide-react';
type Timeline = { id: string; action: string; created_at: string; metadata?: Record<string, any> };
type Note = { id: string; body: string; created_at: string; created_by?: string };
const TITLES: Record<string, string> = {
  faqs: 'Question',
  team: 'Name',
  navigation: 'Link text',
  media: 'File name',
  redirects: 'Name (only your team sees this)',
  leads: 'Record title',
  applications: 'Record title',
};
// Carries "saved" across the change of address after a first save, which remounts the editor.
const FLASH = 'admin-saved';
export function Editor({
  module,
  record,
  writable,
  notes = [],
  timeline = [],
  choices = {},
  assets = [],
  canUpload = false,
  defaultData = {},
}: {
  module: string;
  record?: RecordData;
  writable: boolean;
  notes?: Note[];
  timeline?: Timeline[];
  /** Records to tick in fields that link to other content. */
  choices?: Record<string, Choice[]>;
  assets?: Asset[];
  canUpload?: boolean;
  defaultData?: Record<string, unknown>;
}) {
  const config = modules[module];
  const router = useRouter();
  const business = ['leads', 'applications'].includes(module);
  const singleton = ['settings', 'seo'].includes(module);
  const prefix = addressPrefix(module);
  const live = config.statuses.find((s) => LIVE.includes(s));
  // Leads, applications and notifications are worked through, not published.
  const publishes = !singleton && !business && Boolean(live) && module !== 'media';
  const isHome = module === 'pages' && record?.slug === 'home';
  const fields = useMemo(
    () =>
      config.fields
        .map((f) => guideField(module, f, record?.slug))
        .filter((f): f is Field => Boolean(f) && f!.key !== 'resume_path')
        // Most pages use their title as the heading; a different one is the exception.
        .map((f) =>
          module === 'pages' && f.key === 'headline' && !record?.data.headline
            ? {
                ...f,
                label: 'A different heading on the page',
                help: 'Leave empty to show the title.',
                section: 'Options',
              }
            : f
        ),
    [config, module, record?.slug, record?.data.headline]
  );
  const original: Record<string, any> = record?.data ?? defaultData;
  const [initial] = useState(() => {
    const data = { ...original };
    delete data.notes;
    return {
      title:
        record?.title ??
        (module === 'settings' ? 'Website settings' : module === 'seo' ? 'Global SEO' : ''),
      slug: record?.slug ?? (module === 'settings' ? 'site' : module === 'seo' ? 'global' : ''),
      status: record?.status ?? config.statuses[0],
      data: editorData(module, fields, data),
    };
  });
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError: setFieldError,
    setFocus,
    reset,
    formState: { errors, isDirty },
  } = useForm<any>({ resolver: zodResolver(recordSchema(module)), defaultValues: initial });
  const values = watch();
  const sections = useMemo(() => {
    const all = Array.from(new Set(['Overview', ...fields.map((f) => f.section || 'Overview')]));
    const used = all.filter(
      (s) => (s === 'Overview' && !singleton) || fields.some((f) => (f.section || 'Overview') === s)
    );
    return [
      ...used.filter((s) => !COLLAPSED.includes(s)),
      ...used.filter((s) => COLLAPSED.includes(s)),
    ];
  }, [fields, singleton]);
  const [opened, setOpened] = useState<string[]>([]);
  const [editAddress, setEditAddress] = useState(false);
  const isOpen = (s: string) => singleton || !COLLAPSED.includes(s) || opened.includes(s);
  const open = (s: string) => setOpened((now) => (now.includes(s) ? now : [...now, s]));
  // Text typed before the page has finished loading would be mixed with the stored text.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [reviewing, setReviewing] = useState(false);
  const [confirm, setConfirm] = useState('');
  const [note, setNote] = useState('');
  const [savedNotes, setSavedNotes] = useState(notes);
  const [auto, setAuto] = useState(false);
  const [currentId, setCurrentId] = useState(record?.id);
  const [savedAt, setSavedAt] = useState(record?.updated_at);
  const [status, setStatus] = useState(record?.status || config.statuses[0]);
  const [saved, setSaved] = useState(initial);
  const [redirect, setRedirect] = useState(true);
  const [unique] = useState(() => Math.random().toString(36).slice(2, 10));
  const dialog = useRef<HTMLDialogElement>(null);
  const review = useRef<HTMLDialogElement>(null);
  const isLive = LIVE.includes(status);
  const fingerprint = JSON.stringify(values);
  const address = viewPath(module, saved.slug);
  useEffect(() => {
    if (!record) return;
    const text = sessionStorage.getItem(FLASH);
    if (text) setMessage(text);
    sessionStorage.removeItem(FLASH);
  }, [record]);
  useEffect(() => {
    if (confirm) dialog.current?.showModal();
    else dialog.current?.close();
  }, [confirm]);
  useEffect(() => {
    if (reviewing) review.current?.showModal();
    else review.current?.close();
  }, [reviewing]);
  // Closing the tab and following a link inside the admin both lose edits, so both ask first.
  useEffect(() => {
    if (!isDirty) return;
    const unload = (e: BeforeUnloadEvent) => e.preventDefault();
    const click = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!link || link.target === '_blank' || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (link.origin !== location.origin || link.hash) return;
      if (!window.confirm('You have changes that are not saved. Leave without saving?')) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener('beforeunload', unload);
    document.addEventListener('click', click, true);
    return () => {
      window.removeEventListener('beforeunload', unload);
      document.removeEventListener('click', click, true);
    };
  }, [isDirty]);
  async function persist(v: any, reviewed = false) {
    setBusy(true);
    setError('');
    setMessage('');
    const slug = v.slug || internalSlug(v.title, unique);
    try {
      const res = await fetch(`/api/admin/${module}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: currentId,
          record: { ...v, slug, data: dataToSave(module, v.data, original) },
          previewed: reviewed,
          expectedUpdatedAt: savedAt,
          createRedirect: redirect,
        }),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error);
      const next = { ...v, slug };
      reset(next);
      setSaved(next);
      const was = status;
      setStatus(v.status);
      setCurrentId(body.id);
      setSavedAt(body.updatedAt || new Date().toISOString());
      const text =
        body.warning ||
        (singleton || business || !LIVE.includes(v.status)
          ? `${config.singular} saved successfully.`
          : LIVE.includes(was)
            ? 'The website is updated: published successfully.'
            : `${config.singular} published successfully.`);
      setMessage(text);
      if (!record) {
        sessionStorage.setItem(FLASH, text);
        router.replace(`/admin/${module}/${body.id}`);
      }
      router.refresh();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : 'Unable to save. Your changes are still in this editor.'
      );
    } finally {
      setBusy(false);
      setConfirm('');
      setReviewing(false);
    }
  }
  const invalid = (issues: any) => {
    const key = Object.keys(issues.data || {})[0];
    const label = issues.title
      ? TITLES[module] || 'Title'
      : issues.slug
        ? 'Page address'
        : fields.find((f) => f.key === key)?.label;
    const detail =
      issues.title?.message || issues.slug?.message || (key && issues.data[key]?.message);
    setConfirm('');
    setReviewing(false);
    setError(`${label || 'Please check the form'}: ${detail || 'check this field.'}`);
    const section = fields.find((f) => f.key === key)?.section;
    if (section) open(section);
    // React Hook Form focuses registered fields itself; ticked lists have no focusable input.
    if (key)
      requestAnimationFrame(() =>
        document.getElementById(`field-${key}`)?.scrollIntoView({ block: 'center' })
      );
  };
  /** Validates with the new status, then runs the next step. */
  const withStatus = (next: string, then: (v: any) => void) =>
    handleSubmit((v) => {
      const checked = recordSchema(module).safeParse({
        ...v,
        slug: v.slug || 'item',
        status: next,
      });
      if (!checked.success) {
        const issue = checked.error.issues[0];
        const path = issue.path.join('.');
        setFieldError(path, { message: issue.message });
        const [first, key] = issue.path as string[];
        invalid({ [first]: first === 'data' ? { [key]: issue } : issue });
        try {
          setFocus(path);
        } catch {}
        return;
      }
      then({ ...checked.data, slug: v.slug });
    }, invalid)();
  // An internal name is created on save, so an empty one is not something to report.
  const submit = (then: (v: any) => void) => () => {
    if (!values.slug && !prefix && values.title)
      setValue('slug', internalSlug(values.title, unique));
    return handleSubmit(then, invalid)();
  };
  const publish = () => {
    if (!values.slug && !prefix && values.title)
      setValue('slug', internalSlug(values.title, unique));
    withStatus(live!, (v) => {
      if (REVIEWED.includes(module)) setReviewing(true);
      else persist({ ...v, status: live });
    });
  };
  const publishLabel =
    module === 'jobs'
      ? 'Open applications'
      : ['navigation', 'redirects'].includes(module)
        ? 'Turn on'
        : 'Publish';
  const saveLabel = busy
    ? 'Saving…'
    : publishes && isLive
      ? 'Update website'
      : publishes && status === 'draft'
        ? 'Save draft'
        : 'Save changes';
  const save = publishes && isLive ? publish : submit((v) => persist({ ...v, status: v.status }));
  const saveRef = useRef(save);
  saveRef.current = save;
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (writable && !busy && !document.querySelector('dialog[open]')) saveRef.current();
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [writable, busy]);
  useEffect(() => {
    if (!auto || !isDirty || busy || status !== 'draft' || !values.title || !values.slug) return;
    const timer = setTimeout(() => {
      const parsed = recordSchema(module).safeParse(values);
      if (parsed.success) persist(parsed.data);
    }, 15000);
    return () => clearTimeout(timer); /* Auto-save only drafts, after an idle interval. */
  }, [fingerprint, auto]);
  async function addNote() {
    if (!note.trim()) return;
    setBusy(true);
    setError('');
    try {
      const res = await fetch(`/api/admin/${module}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: currentId, action: 'note', note }),
      });
      const body = await res.json();
      if (res.ok) {
        setSavedNotes([
          ...savedNotes,
          { id: crypto.randomUUID(), body: note, created_at: new Date().toISOString() },
        ]);
        setNote('');
        setMessage('Internal note saved.');
        router.refresh();
      } else setError(body.error);
    } catch {
      setError(
        'Unable to save your note. Your text is still here; check your connection and try again.'
      );
    } finally {
      setBusy(false);
    }
  }
  const filled = (v: unknown) => v !== '' && v !== null && v !== undefined;
  const changed = [
    ...(values.title !== saved.title ? [TITLES[module] || 'Title'] : []),
    ...(values.slug !== saved.slug ? ['Page address'] : []),
    ...fields
      .filter(
        (f) =>
          (filled(values.data?.[f.key]) || filled(saved.data?.[f.key])) &&
          values.data?.[f.key] !== saved.data?.[f.key]
      )
      .map((f) => f.label),
  ];
  const others = config.statuses.filter((s) => s !== status && !LIVE.includes(s));
  const jump = (s: string) => {
    open(s);
    requestAnimationFrame(() => {
      const el = document.getElementById(`section-${slugify(s)}`);
      el?.scrollIntoView({ block: 'start' });
      el?.focus({ preventScroll: true });
    });
  };
  const slugChanged = Boolean(record) && saved.slug !== values.slug;
  return (
    <>
      <div className="editor-bar">
        <div className="editor-bar-title">
          {!singleton && (
            <Link className="back-link" href={`/admin/${module}`}>
              <ArrowLeft size={16} />
              {config.label}
            </Link>
          )}
          <h1>
            {singleton
              ? module === 'seo'
                ? 'Google and sharing'
                : 'Settings'
              : saved.title || `New ${noun(config.singular)}`}
          </h1>
          <div className="editor-meta">
            {!singleton && <Status value={status} />}
            {record?.data.reference && <span className="mono">{record.data.reference}</span>}
            <span className={isDirty ? 'unsaved' : ''}>
              {busy
                ? 'Saving…'
                : isDirty
                  ? 'Not saved yet'
                  : savedAt
                    ? 'All changes saved'
                    : 'Nothing entered yet'}
            </span>
          </div>
        </div>
        <div className="button-row">
          {currentId && isLive && address && publishes && (
            <a className="button secondary compact" target="_blank" href={address}>
              <ArrowUpRight size={16} />
              View on website
            </a>
          )}
          {currentId && !isLive && prefix && (
            <a
              className="button secondary compact"
              target="_blank"
              href={`${viewPath(module, saved.slug)}?preview=true`}
            >
              <ArrowUpRight size={16} />
              Preview
            </a>
          )}
          {writable && (
            <button
              type="button"
              className={`button compact ${publishes && !isLive ? 'secondary' : ''}`}
              disabled={!ready || busy}
              onClick={() => save()}
            >
              <Save size={16} />
              {saveLabel}
            </button>
          )}
          {writable && publishes && !isLive && (
            <button
              type="button"
              className="button compact"
              disabled={!ready || busy}
              onClick={publish}
            >
              <ArrowUpRight size={16} />
              {publishLabel}
            </button>
          )}
        </div>
        {(message || error) && (
          <div
            className={`toast-message ${error ? 'error' : ''}`}
            role={error ? 'alert' : 'status'}
          >
            {error ? <AlertTriangle size={18} /> : <Check size={18} />} {error || message}
          </div>
        )}
      </div>
      {sections.length > 3 && (
        <nav className="section-nav" aria-label="Sections on this page">
          {sections.map((s) => (
            <button type="button" key={s} onClick={() => jump(s)}>
              {sectionLabel(s)}
            </button>
          ))}
        </nav>
      )}
      <div className="editor-layout">
        <div className="editor-main">
          <fieldset disabled={!ready || !writable || busy} className="editor-form">
            {sections.map((s, i) => (
              <section
                key={s}
                id={`section-${slugify(s)}`}
                className="editor-section"
                tabIndex={-1}
                aria-labelledby={`heading-${slugify(s)}`}
              >
                {COLLAPSED.includes(s) && !singleton ? (
                  <h2 id={`heading-${slugify(s)}`} className="section-toggle">
                    <button
                      type="button"
                      aria-expanded={isOpen(s)}
                      onClick={() =>
                        isOpen(s) ? setOpened(opened.filter((o) => o !== s)) : open(s)
                      }
                    >
                      <span>{sectionLabel(s)}</span>
                      <ChevronDown size={18} />
                    </button>
                  </h2>
                ) : (
                  <h2 id={`heading-${slugify(s)}`} className={i === 0 && prefix ? 'sr-only' : ''}>
                    {sectionLabel(s)}
                  </h2>
                )}
                <div className="section-body" hidden={!isOpen(s)}>
                  {i === 0 && !singleton && (
                    <div className={`field ${prefix ? 'title-field' : ''}`}>
                      <label htmlFor="field-title">{TITLES[module] || 'Title'}</label>
                      <input
                        id="field-title"
                        defaultValue={initial.title}
                        aria-describedby="field-title-error"
                        {...register('title', {
                          onChange: (e) => {
                            if (!record && prefix) setValue('slug', slugify(e.target.value));
                          },
                        })}
                      />
                      <span id="field-title-error" className="error-text">
                        {errors.title?.message as string}
                      </span>
                    </div>
                  )}
                  {i === 0 &&
                    prefix &&
                    !isHome &&
                    (!editAddress && !slugChanged && !errors.slug ? (
                      <p className="address-line">
                        xarmoured.tech{prefix}
                        <strong>{values.slug || '…'}</strong>
                        <button type="button" onClick={() => setEditAddress(true)}>
                          Change address
                        </button>
                      </p>
                    ) : (
                      <div className="field">
                        <label htmlFor="field-slug">Page address</label>
                        <small id="field-slug-help" className="field-help">
                          Small letters, numbers and hyphens only.
                        </small>
                        <div className="address-input">
                          <span>{prefix}</span>
                          <input
                            id="field-slug"
                            defaultValue={values.slug}
                            aria-describedby="field-slug-help field-slug-error"
                            {...register('slug')}
                          />
                        </div>
                        <span id="field-slug-error" className="error-text">
                          {errors.slug?.message as string}
                        </span>
                        {slugChanged && (
                          <div className="slug-warning">
                            <AlertTriangle size={17} />
                            <span>Links to the old address will stop working.</span>
                            <label>
                              <input
                                type="checkbox"
                                checked={redirect}
                                onChange={(e) => setRedirect(e.target.checked)}
                              />
                              Send visitors from the old address to the new one
                            </label>
                          </div>
                        )}
                      </div>
                    ))}
                  {fields
                    .filter((f) => (f.section || 'Overview') === s)
                    .map((f) => (
                      <AdminField
                        key={f.key}
                        field={f}
                        value={values.data?.[f.key]}
                        error={(errors.data as any)?.[f.key]?.message}
                        register={register}
                        onChange={(v) =>
                          setValue(`data.${f.key}`, v, { shouldDirty: true, shouldValidate: true })
                        }
                        choices={choices[f.key]}
                        assets={assets}
                        canUpload={canUpload}
                        editable={ready && writable && !busy}
                        locked={module === 'media' && Boolean(record) && f.key === 'bucket'}
                      />
                    ))}
                  {(s === 'SEO' || module === 'seo') && (
                    <div className="serp-preview">
                      <span className="eyebrow">How it can look in Google</span>
                      <small>
                        {module === 'seo'
                          ? values.data.site_url || 'xarmoured.tech'
                          : `xarmoured.tech${(viewPath(module, values.slug) || '/').replaceAll('/', ' › ')}`}
                      </small>
                      <h3>{values.data.seo_title || values.title}</h3>
                      <p>
                        {values.data.seo_description ||
                          values.data.summary ||
                          values.data.description ||
                          'Add a clear description of this page.'}
                      </p>
                    </div>
                  )}
                </div>
              </section>
            ))}
          </fieldset>
          {business && (
            <div className="notes-panel">
              <h2>
                <LockKeyhole size={17} /> Internal notes
              </h2>
              <p>Only your team can see these. Never shown to the customer or candidate.</p>
              {savedNotes.map((n) => (
                <div className="internal-note" key={n.id}>
                  <p>{n.body}</p>
                  <small>{new Date(n.created_at).toLocaleString('en-GB')}</small>
                </div>
              ))}
              {writable && (
                <>
                  <label className="sr-only" htmlFor="internal-note">
                    Add an internal note
                  </label>
                  <textarea
                    id="internal-note"
                    placeholder="Add context, next steps, or interview feedback…"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    rows={3}
                    maxLength={5000}
                  />
                  <button
                    type="button"
                    className="button secondary compact"
                    onClick={addNote}
                    disabled={busy || !note.trim()}
                  >
                    <Plus size={15} />
                    Add note
                  </button>
                </>
              )}
              <h2>History</h2>
              <div className="timeline">
                {timeline.length ? (
                  timeline.map((e) => (
                    <div key={e.id}>
                      <span className="timeline-dot" />
                      <strong>{e.action}</strong>
                      <p>{e.metadata?.from && `${e.metadata.from} → ${e.metadata.to}`}</p>
                      <small>{new Date(e.created_at).toLocaleString('en-GB')}</small>
                    </div>
                  ))
                ) : (
                  <p>No activity has been recorded yet.</p>
                )}
              </div>
            </div>
          )}
        </div>
        {!singleton && (
          <aside className="editor-aside">
            <div className="editor-aside-panel">
              {publishes ? (
                <>
                  <h2>
                    {isLive
                      ? module === 'jobs'
                        ? 'This job is open'
                        : 'This is live'
                      : 'Not live'}
                  </h2>
                  <p>{statusMeaning(module, status)}</p>
                  {writable &&
                    currentId &&
                    others.map((s) => (
                      <button
                        type="button"
                        key={s}
                        className="aside-action"
                        disabled={busy}
                        onClick={() => setConfirm(s)}
                      >
                        {statusAction(module, s)}
                      </button>
                    ))}
                  {['jobs', 'research'].includes(module) && writable && status === 'draft' && (
                    <label className="aside-check">
                      <input
                        type="checkbox"
                        checked={auto}
                        onChange={(e) => setAuto(e.target.checked)}
                      />
                      Save this draft automatically
                    </label>
                  )}
                </>
              ) : (
                <>
                  <label htmlFor="field-status">Status</label>
                  <select id="field-status" {...register('status')} disabled={!writable}>
                    {config.statuses.map((s) => (
                      <option key={s} value={s}>
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                      </option>
                    ))}
                  </select>
                  <p>{statusMeaning(module, values.status) || 'Choose, then save.'}</p>
                </>
              )}
              {currentId && writable && (
                <RecordActions
                  module={module}
                  id={currentId}
                  unread={record?.data.unread || record?.status === 'unread'}
                />
              )}
            </div>
            {business && (
              <div className="editor-aside-panel">
                <h2>Contact</h2>
                {values.data.email && (
                  <>
                    <a className="aside-action" href={`mailto:${values.data.email}`}>
                      <Mail size={16} />
                      Write an email
                    </a>
                    <button
                      type="button"
                      className="aside-action"
                      onClick={async () => {
                        await navigator.clipboard.writeText(values.data.email);
                        setMessage('Email copied.');
                      }}
                    >
                      <Copy size={16} />
                      Copy email address
                    </button>
                    <EmailAction
                      module={module}
                      id={currentId}
                      writable={writable}
                      onResult={setMessage}
                    />
                  </>
                )}
                {module === 'applications' && record?.data.resume_path && (
                  <a
                    className="aside-action"
                    href={`/api/admin/resume/${record.id}`}
                    target="_blank"
                  >
                    <FileText size={16} />
                    View private resume
                  </a>
                )}
                <span className="aside-created">
                  <Clock size={14} />
                  Received{' '}
                  {record ? new Date(record.created_at).toLocaleDateString('en-GB') : 'today'}
                </span>
              </div>
            )}
            {module === 'research' && (
              <div className="editor-aside-panel">
                <h2>Before you publish</h2>
                {values.data.disclosure !== 'public' && (
                  <div className="disclosure-warning">
                    <LockKeyhole size={18} />
                    <strong>Disclosure is not public.</strong>
                    <p>
                      You can’t publish this yet. Agree the disclosure with the vendor first, then
                      set “Disclosure status” to public.
                    </p>
                  </div>
                )}
                <ul>
                  <li>Check that the vendor has agreed.</li>
                  <li>Remove sensitive details.</li>
                  <li>Read the full text once more.</li>
                </ul>
              </div>
            )}
          </aside>
        )}
      </div>
      <dialog
        ref={review}
        className="preview-dialog"
        aria-label="Check before publishing"
        onClose={() => setReviewing(false)}
      >
        <div className="dialog-header">
          <span className="eyebrow">Check before it goes live</span>
          <button type="button" onClick={() => setReviewing(false)} aria-label="Close">
            ×
          </button>
        </div>
        {isLive && (
          <p className="change-list">
            {changed.length ? (
              <>
                <strong>You changed:</strong> {changed.join(', ')}.
              </>
            ) : (
              'You have not changed anything.'
            )}
          </p>
        )}
        <h1>{values.data.headline || values.title || 'Untitled'}</h1>
        <p>{values.data.summary}</p>
        {fields
          .filter((f) => f.type === 'markdown')
          .map(
            (f) =>
              values.data[f.key] && (
                <div key={f.key}>
                  <h2>{f.label}</h2>
                  <Markdown>{values.data[f.key]}</Markdown>
                </div>
              )
          )}
        <div className="dialog-actions">
          <button
            type="button"
            className="button secondary compact"
            onClick={() => setReviewing(false)}
          >
            Keep editing
          </button>
          <button
            type="button"
            className="button compact"
            disabled={busy}
            onClick={() => withStatus(live!, (v) => persist(v, true))}
          >
            <Check size={16} />
            {busy
              ? 'Publishing…'
              : isLive
                ? 'Update website now'
                : module === 'jobs'
                  ? 'Open applications now'
                  : 'Publish now'}
          </button>
        </div>
      </dialog>
      <dialog
        ref={dialog}
        className="confirm-dialog"
        aria-label="Confirm"
        onClose={() => setConfirm('')}
      >
        <h2>{confirm && `${statusAction(module, confirm)}?`}</h2>
        <p>
          {confirm === 'closed' || confirm === 'paused'
            ? 'Candidates can no longer apply. The applications you already have are kept.'
            : isLive
              ? 'This will be taken off the website. Nothing is deleted, and you can publish it again.'
              : 'Nothing is deleted, and you can change this again.'}
        </p>
        <div className="dialog-actions">
          <button type="button" className="button secondary compact" onClick={() => setConfirm('')}>
            Cancel
          </button>
          <button
            type="button"
            className="button compact"
            disabled={busy}
            onClick={() => withStatus(confirm, (v) => persist(v))}
          >
            {busy ? 'Saving…' : confirm && statusAction(module, confirm)}
          </button>
        </div>
      </dialog>
    </>
  );
}
function EmailAction({
  module,
  id,
  writable,
  onResult,
}: {
  module: string;
  id?: string;
  writable: boolean;
  onResult: (s: string) => void;
}) {
  const [template, setTemplate] = useState(
    module === 'leads' ? 'assessment_received' : 'application_received'
  );
  const [sending, setSending] = useState(false);
  if (!writable || !id) return null;
  return (
    <div className="email-action">
      <label>
        Message template
        <select value={template} onChange={(e) => setTemplate(e.target.value)}>
          {(module === 'leads'
            ? ['assessment_received']
            : ['application_received', 'interview_invitation', 'application_rejection']
          ).map((t) => (
            <option key={t} value={t}>
              {t.replaceAll('_', ' ')}
            </option>
          ))}
        </select>
      </label>
      <button
        className="aside-action"
        disabled={sending}
        onClick={async () => {
          setSending(true);
          const res = await fetch('/api/admin/email', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ module, id, template }),
          });
          const body = await res.json();
          onResult(body.message || body.error);
          setSending(false);
        }}
      >
        <Send size={15} />
        {sending ? 'Sending…' : 'Send configured template'}
      </button>
    </div>
  );
}
