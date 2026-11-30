'use client';
// Client islands for the server-rendered public header (public-shell.tsx).
// Only the theme select, the services panel and the mobile dialog hydrate;
// the links inside them arrive as server-rendered children.
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Menu, X, ChevronDown, Sun, Moon, Monitor } from 'lucide-react';
import { Brand } from './ui';
import { BrandMark } from './v2/brand-mark';
import { designV2 } from '@/lib/design';
import { applyTheme } from '@/lib/theme';

export function ThemeControl() {
  const [theme, setTheme] = useState('system');
  useEffect(() => {
    try {
      setTheme(localStorage.getItem('xa-theme') || 'system');
    } catch {}
  }, []);
  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)');
    const update = () => {
      try {
        if (!localStorage.getItem('xa-theme') || localStorage.getItem('xa-theme') === 'system')
          applyTheme(media.matches ? 'dark' : 'light');
      } catch {}
    };
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  const change = (next: string) => {
    setTheme(next);
    try {
      localStorage.setItem('xa-theme', next);
    } catch {}
    applyTheme(
      next === 'system'
        ? matchMedia('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light'
        : next === 'light'
          ? 'light'
          : 'dark'
    );
    window.dispatchEvent(new Event('xa-theme-change'));
  };
  return (
    <label className="xa-theme-control">
      <span className="sr-only">Color theme</span>
      {theme === 'light' ? (
        <Sun size={17} aria-hidden="true" />
      ) : theme === 'dark' ? (
        <Moon size={17} aria-hidden="true" />
      ) : (
        <Monitor size={17} aria-hidden="true" />
      )}
      <select aria-label="Color theme" value={theme} onChange={(e) => change(e.target.value)}>
        <option value="system">System</option>
        <option value="dark">Dark</option>
        <option value="light">Light</option>
      </select>
    </label>
  );
}

type HeaderState = {
  ready: boolean;
  menu: boolean;
  setMenu: (open: boolean) => void;
  mega: boolean;
  setMega: (open: boolean) => void;
};
const HeaderContext = createContext<HeaderState | null>(null);
function useHeader() {
  const state = useContext(HeaderContext);
  if (!state) throw new Error('Header islands must be inside <HeaderStateProvider>');
  return state;
}

/** Shared open/closed state for the services panel and mobile menu. Closes both on navigation. */
export function HeaderStateProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [menu, setMenu] = useState(false);
  const [mega, setMega] = useState(false);
  const path = usePathname();
  const previousPath = useRef(path);
  useEffect(() => setReady(true), []);
  useEffect(() => {
    if (previousPath.current !== path) {
      setMenu(false);
      setMega(false);
      previousPath.current = path;
    }
  }, [path]);
  return (
    <HeaderContext.Provider value={{ ready, menu, setMenu, mega, setMega }}>
      {children}
    </HeaderContext.Provider>
  );
}

/** Runs `close` when a click inside the element lands on a link (server-rendered children carry no handlers). */
function closeOnLink(close: () => void) {
  return (e: MouseEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest('a[href]')) close();
  };
}

export function DesktopNav({
  nav,
  panel,
}: {
  nav: { label: string; href: string }[];
  panel: ReactNode;
}) {
  const { ready, mega, setMega } = useHeader();
  const desktop = useRef<HTMLDivElement>(null);
  const serviceButton = useRef<HTMLButtonElement>(null);
  const path = usePathname();
  useEffect(() => {
    if (!mega) return;
    const close = (e: PointerEvent) => {
      if (!desktop.current?.contains(e.target as Node)) setMega(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMega(false);
        serviceButton.current?.focus();
      }
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', escape);
    };
  }, [mega, setMega]);
  return (
    <div
      className="xa-desktop-nav"
      ref={desktop}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setMega(false);
      }}
    >
      <nav aria-label="Main navigation">
        <button
          ref={serviceButton}
          disabled={!ready}
          aria-expanded={mega}
          aria-controls="xa-services-menu"
          onClick={() => setMega(!mega)}
        >
          Services <ChevronDown size={13} aria-hidden="true" />
        </button>
        {nav.map((n) => (
          <Link key={n.href} aria-current={path === n.href ? 'page' : undefined} href={n.href}>
            {n.label}
          </Link>
        ))}
      </nav>
      {mega && (
        <div
          id="xa-services-menu"
          className="xa-mega-menu"
          onClick={closeOnLink(() => setMega(false))}
        >
          {panel}
        </div>
      )}
    </div>
  );
}

export function MenuToggle() {
  const { ready, menu, setMenu } = useHeader();
  return (
    <button
      className="menu-toggle"
      aria-label="Open navigation"
      disabled={!ready}
      aria-haspopup="dialog"
      aria-expanded={menu}
      onClick={() => setMenu(true)}
    >
      <Menu />
    </button>
  );
}

export function MobileMenu({ children }: { children: ReactNode }) {
  const { menu, setMenu } = useHeader();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (menu) {
      if (!dialog.current?.open) dialog.current?.showModal();
    } else dialog.current?.close();
    if (!menu) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = old;
    };
  }, [menu]);
  return (
    <dialog
      className="xa-mobile-nav"
      ref={dialog}
      aria-label="Mobile navigation"
      onClick={closeOnLink(() => setMenu(false))}
      onKeyDown={(e) => {
        if (e.key !== 'Tab') return;
        const targets = Array.from(
          e.currentTarget.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), select:not([disabled]), input:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.tabIndex >= 0 && el.checkVisibility());
        const first = targets[0];
        const last = targets[targets.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }}
      onClose={() => setMenu(false)}
    >
      <div className="xa-mobile-top">
        {designV2 ? <BrandMark /> : <Brand />}
        <button aria-label="Close navigation" onClick={() => setMenu(false)}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
