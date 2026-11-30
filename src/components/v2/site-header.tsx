// v2 SiteHeader (docs/v2/02-components.md): server-rendered, reusing v1's header islands for the
// interactive parts, so the behaviour the spec says to keep is the same code: the Services panel
// opens on click or Enter (never on hover) and closes on Escape with focus returned; the mobile
// menu is a native <dialog> with focus containment. Navigation follows 06-ux-accessibility:
// Services, Research, Approach, Protocol, Company, and "Request an assessment" as the one action.
// CMS header links (navigation records with placement "header") override the defaults, as in v1.
import Link from 'next/link';
import type { RecordData } from '@/lib/modules';
import {
  DesktopNav,
  HeaderStateProvider,
  MenuToggle,
  MobileMenu,
} from '@/components/public-shell-islands';
import { BrandMark } from './brand-mark';
import { Button } from './button';

type Fields = Record<string, any>;

export function siteNav(links: RecordData[], settings: Fields) {
  const custom = links
    .filter((r) => r.data.placement === 'header')
    .sort((a, b) => (a.data.order || 0) - (b.data.order || 0))
    .map((r) => ({ label: r.title, href: String(r.data.destination || '') }));
  const items = custom.length
    ? custom
    : [
        ...(settings.research_enabled !== false ? [{ label: 'Research', href: '/research' }] : []),
        { label: 'Approach', href: '/methodology' },
        { label: 'Protocol', href: '/protocol' },
        { label: 'Company', href: '/about' },
      ];
  // Services is the panel button, never a plain link.
  return items.filter((n) => n.href && n.href !== '/services');
}

export function SiteHeader({
  links,
  settings,
  services,
}: {
  links: RecordData[];
  settings: Fields;
  services: RecordData[];
}) {
  const nav = siteNav(links, settings);
  const serviceLinks = services.map((s) => (
    <li key={s.id}>
      <Link href={`/services/${s.slug}`}>{s.title}</Link>
    </li>
  ));
  const secondary = (
    <>
      <li>
        <Link href="/services">All services</Link>
      </li>
      <li>
        <Link href="/pricing">How we price and scope</Link>
      </li>
      {settings.sample_report_enabled !== false && (
        <li>
          <Link href="/sample-report">Sample report</Link>
        </li>
      )}
    </>
  );
  const panel = (
    <div className="v2-wrap v2-services-panel">
      <div>
        <p className="v2-panel-label">Services</p>
        <ul>{services.length ? serviceLinks : secondary}</ul>
      </div>
      {services.length > 0 && (
        <div>
          <p className="v2-panel-label">Before you start</p>
          <ul>{secondary}</ul>
        </div>
      )}
    </div>
  );
  return (
    <header className="v2-site-header">
      <HeaderStateProvider>
        <div className="v2-wrap v2-site-bar">
          <BrandMark />
          <DesktopNav nav={nav} panel={panel} />
          <div className="v2-site-actions">
            <Button href="/assessment" className="v2-header-cta">
              Request an assessment
            </Button>
            <MenuToggle />
          </div>
        </div>
        <MobileMenu>
          <nav aria-label="Mobile main navigation" className="v2-mobile-nav">
            <details>
              <summary>Services</summary>
              <ul>
                {serviceLinks}
                {secondary}
              </ul>
            </details>
            <ul>
              {nav.map((n) => (
                <li key={n.href}>
                  <Link href={n.href}>{n.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <Button href="/assessment">Request an assessment</Button>
        </MobileMenu>
      </HeaderStateProvider>
    </header>
  );
}
