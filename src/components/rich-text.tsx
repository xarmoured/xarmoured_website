'use client';
import { useEffect, useRef, useState } from 'react';
import { EditorContent, useEditor, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import { Placeholder } from '@tiptap/extensions';
import {
  Bold,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Redo2,
  Undo2,
  Upload,
} from 'lucide-react';
import { safeUrl } from '@/lib/modules';
import { tidyUrl } from '@/lib/admin-ui';
import { uploadPublicFile } from '@/lib/upload';
import { docToMarkdown, looksLikeMarkdown, toDoc, type DocNode } from '@/lib/rich-text';
import type { Asset } from './admin-field';

const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/avif'];
const STYLES: [string, string, (e: Editor) => void][] = [
  ['text', 'Normal text', (e) => e.chain().focus().clearNodes().run()],
  ['h2', 'Heading', (e) => e.chain().focus().clearNodes().setHeading({ level: 2 }).run()],
  ['h3', 'Smaller heading', (e) => e.chain().focus().clearNodes().setHeading({ level: 3 }).run()],
  ['quote', 'Quote', (e) => e.chain().focus().clearNodes().setBlockquote().run()],
  ['code', 'Code', (e) => e.chain().focus().clearNodes().setCodeBlock().run()],
];
/**
 * Text as visitors see it, stored as Markdown. The stored value changes only when someone edits,
 * so opening a record never rewrites it.
 */
export function RichText({
  doc,
  onChange,
  labelledBy,
  describedBy,
  invalid,
  editable,
  assets,
  canUpload,
}: {
  doc: DocNode;
  onChange: (markdown: string) => void;
  labelledBy: string;
  describedBy: string;
  invalid: boolean;
  editable: boolean;
  assets: Asset[];
  canUpload: boolean;
}) {
  const [panel, setPanel] = useState<'' | 'link' | 'image'>('');
  const [address, setAddress] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const change = useRef(onChange);
  change.current = onChange;
  const add = useRef<(file: File) => void>(() => {});
  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    editable,
    content: doc,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        // The website does not show these two.
        strike: false,
        underline: false,
        link: {
          openOnClick: false,
          autolink: true,
          defaultProtocol: 'https',
          isAllowedUri: (url) => Boolean(url) && (url.startsWith('#') || safeUrl(url)),
        },
        code: { HTMLAttributes: { spellcheck: 'false' } },
      }),
      Image,
      Placeholder.configure({ placeholder: 'Write here, or paste from Word or Google Docs…' }),
    ],
    editorProps: {
      attributes: {
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-labelledby': labelledBy,
        'aria-describedby': describedBy,
        class: 'prose rich-content',
      },
      handlePaste: (_view, event) => {
        const data = event.clipboardData;
        const image = [...(data?.files || [])].find((f) => IMAGE_TYPES.includes(f.type));
        const html = data?.getData('text/html');
        if (image && !html) {
          add.current(image);
          return true;
        }
        const text = data?.getData('text/plain') || '';
        const pasted = !html && looksLikeMarkdown(text) ? toDoc(text) : null;
        if (!pasted) return false;
        current.current?.chain().focus().insertContent(pasted.content!).run();
        return true;
      },
      handleDrop: (_view, event) => {
        const image = [...((event as DragEvent).dataTransfer?.files || [])].find((f) =>
          IMAGE_TYPES.includes(f.type)
        );
        if (!image) return false;
        event.preventDefault();
        add.current(image);
        return true;
      },
    },
    onUpdate: ({ editor }) => change.current(docToMarkdown(editor.getJSON() as DocNode)),
  });
  const current = useRef<Editor | null>(null);
  current.current = editor;
  useEffect(() => {
    // The second argument keeps this from counting as an edit.
    editor?.setEditable(editable, false);
  }, [editor, editable]);
  useEffect(() => {
    editor?.view.dom.setAttribute('aria-invalid', String(invalid));
  }, [editor, invalid]);
  add.current = async (picked) => {
    if (!canUpload) return setMessage('Your account cannot upload files.');
    setBusy(true);
    setMessage('Uploading…');
    try {
      insertImage(await uploadPublicFile(picked), '');
      setMessage('Image added.');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Upload failed. Please try again.');
    } finally {
      setBusy(false);
      if (file.current) file.current.value = '';
    }
  };
  function insertImage(src: string, alt: string) {
    current.current?.chain().focus().setImage({ src, alt }).run();
    setPanel('');
  }
  if (!editor) return null;
  const style = editor.isActive('heading', { level: 2 })
    ? 'h2'
    : editor.isActive('heading')
      ? 'h3'
      : editor.isActive('codeBlock')
        ? 'code'
        : editor.isActive('blockquote')
          ? 'quote'
          : 'text';
  const image = editor.isActive('image');
  const tool = (
    label: string,
    Icon: typeof Bold,
    run: () => void,
    pressed?: boolean,
    disabled = false
  ) => (
    <button
      type="button"
      key={label}
      title={label}
      aria-label={label}
      aria-pressed={pressed}
      disabled={!editable || disabled}
      // Keeps the selection in the text while a button is pressed.
      onMouseDown={(e) => e.preventDefault()}
      onClick={run}
    >
      <Icon size={18} />
    </button>
  );
  function applyLink() {
    const url = tidyUrl(address);
    if (!url) editor!.chain().focus().extendMarkRange('link').unsetLink().run();
    else if (!url.startsWith('#') && !safeUrl(url))
      return setMessage('Use a page such as /services, or a full https:// address.');
    else if (editor!.state.selection.empty && !editor!.isActive('link'))
      editor!
        .chain()
        .focus()
        .insertContent({
          type: 'text',
          text: address.trim(),
          marks: [{ type: 'link', attrs: { href: url } }],
        })
        .run();
    else editor!.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
    setMessage('');
    setPanel('');
  }
  const pictures = assets.filter((a) => a.image);
  return (
    <div className="rich-text">
      <div className="rich-head">
        <div className="rich-tools" role="group" aria-label="Formatting">
          <select
            aria-label="Text style"
            value={style}
            disabled={!editable}
            onChange={(e) => STYLES.find(([key]) => key === e.target.value)![2](editor)}
          >
            {STYLES.map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
          {tool(
            'Bold',
            Bold,
            () => editor.chain().focus().toggleBold().run(),
            editor.isActive('bold')
          )}
          {tool(
            'Italic',
            Italic,
            () => editor.chain().focus().toggleItalic().run(),
            editor.isActive('italic')
          )}
          {tool(
            'Bulleted list',
            List,
            () => editor.chain().focus().toggleBulletList().run(),
            editor.isActive('bulletList')
          )}
          {tool(
            'Numbered list',
            ListOrdered,
            () => editor.chain().focus().toggleOrderedList().run(),
            editor.isActive('orderedList')
          )}
          {tool(
            'Link',
            Link2,
            () => {
              setAddress(editor.getAttributes('link').href || '');
              setMessage('');
              setPanel(panel === 'link' ? '' : 'link');
            },
            editor.isActive('link')
          )}
          {tool('Image', ImageIcon, () => {
            setMessage('');
            setPanel(panel === 'image' ? '' : 'image');
          })}
          {tool('Dividing line', Minus, () => editor.chain().focus().setHorizontalRule().run())}
          <span className="rich-history">
            {tool(
              'Undo',
              Undo2,
              () => editor.chain().focus().undo().run(),
              undefined,
              !editor.can().undo()
            )}
            {tool(
              'Redo',
              Redo2,
              () => editor.chain().focus().redo().run(),
              undefined,
              !editor.can().redo()
            )}
          </span>
        </div>
        {panel === 'link' && (
          <div className="rich-panel">
            <input
              autoFocus
              type="text"
              aria-label="Link address"
              placeholder="Paste a link, or type a page such as /services"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  applyLink();
                }
                if (e.key === 'Escape') setPanel('');
              }}
            />
            <button type="button" className="button compact" onClick={applyLink}>
              {address || !editor.isActive('link') ? 'Add link' : 'Remove link'}
            </button>
          </div>
        )}
        {panel === 'image' && (
          <div className="rich-panel">
            {canUpload && (
              <button
                type="button"
                className="button compact"
                disabled={busy}
                onClick={() => file.current?.click()}
              >
                <Upload size={16} />
                {busy ? 'Uploading…' : 'Upload from this device'}
              </button>
            )}
            {pictures.length > 0 ? (
              <div className="asset-list">
                {pictures.map((a) => (
                  <button type="button" key={a.url} onClick={() => insertImage(a.url, '')}>
                    <img src={a.url} alt="" loading="lazy" />
                    <span>{a.title}</span>
                  </button>
                ))}
              </div>
            ) : (
              <p>Images you upload are also kept under “Images and files”.</p>
            )}
          </div>
        )}
        <input
          ref={file}
          type="file"
          hidden
          aria-label="Upload an image"
          accept={IMAGE_TYPES.join(',')}
          onChange={(e) => e.target.files?.[0] && add.current(e.target.files[0])}
        />
        {image && (
          <div className="rich-panel">
            <label>
              Describe this image for people who cannot see it
              <input
                type="text"
                value={editor.getAttributes('image').alt || ''}
                onChange={(e) => editor.commands.updateAttributes('image', { alt: e.target.value })}
              />
            </label>
            <button
              type="button"
              className="button secondary compact"
              onClick={() => editor.chain().focus().deleteSelection().run()}
            >
              Remove image
            </button>
          </div>
        )}
        {message && (
          <p role="status" className="rich-message">
            {message}
          </p>
        )}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
