// Server-rendered public header and footer. Interactive parts are client islands
// in public-shell-islands.tsx; everything else here ships as HTML only.
import Link from 'next/link';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { Brand } from './ui';
import { BrandMark } from './v2/brand-mark';
import { designV2 } from '@/lib/design';
import {
  DesktopNav,
  HeaderStateProvider,
  MenuToggle,
  MobileMenu,
  ThemeControl,
} from './public-shell-islands';
import type { RecordData } from '@/lib/modules';
import { CookieSettings } from './cookie-consent';
import { SocialLinks } from './social-links';
import { products } from '@/lib/products';
export function PublicHeader({
  links,
  settings,
  services = [],
  categories = [],
}: {
  links: RecordData[];
  settings: Record<string, any>;
  services?: RecordData[];
  categories?: RecordData[];
}) {
  const custom = links
    .filter((r) => r.data.placement === 'header')
    .sort((a, b) => (a.data.order || 0) - (b.data.order || 0));
  const nav = (
    custom.length
      ? custom.map((r) => ({ label: r.title, href: r.data.destination as string }))
      : [
          { label: 'Solutions', href: '/industries' },
          { label: 'Products', href: '#products' },
          ...(settings.research_enabled !== false
            ? [{ label: 'Research', href: '/research' }]
            : []),
          { label: 'Approach', href: '/methodology' },
          { label: 'Partners', href: '/partners' },
          { label: 'Company', href: '/about' },
        ]
  )
    .filter((n) => n.href !== '/services')
    .map((n) =>
      n.href === '#products'
        ? {
            ...n,
            panel: (
              <div className="xa-mega-group">
                <span className="eyebrow">PRODUCTS</span>
                {products.map((p) => (
                  <Link key={p.href} href={p.href}>
                    {p.name}
                    {p.status ? ` (${p.status.toLowerCase()})` : ''}
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                ))}
              </div>
            ),
          }
        : n
    );
  const groups = [...new Set(services.map((s) => s.data.category || 'Offensive Security'))].sort(
    (a, b) =>
      Number(categories.find((c) => c.title === a)?.data.order || 0) -
      Number(categories.find((c) => c.title === b)?.data.order || 0)
  );
  const serviceLinks = (
    <>
      {groups.map((g) => (
        <div className="xa-mega-group" key={g}>
          <span className="eyebrow">{g}</span>
          {categories.find((c) => c.title === g)?.data.summary && (
            <p>{categories.find((c) => c.title === g)!.data.summary}</p>
          )}
          {services
            .filter((s) => (s.data.category || 'Offensive Security') === g)
            .map((s) => (
              <Link key={s.id} href={`/services/${s.slug}`}>
                {s.title}
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            ))}
        </div>
      ))}
    </>
  );
  const panel = (
    <>
      <div className="xa-mega-intro">
        <span className="eyebrow">THE PRACTICE</span>
        <h2>
          Test the boundary.
          <br />
          Understand the risk.
        </h2>
        <Link className="text-link" href="/services">
          All services <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
        <Link className="text-link" href="/methodology">
          How we work →
        </Link>
      </div>
      {services.length ? (
        serviceLinks
      ) : (
        <div className="xa-mega-group">
          <h3>Define the right scope.</h3>
          <p>Discuss your system and testing objectives with a practitioner.</p>
          <Link href="/assessment">Request an assessment →</Link>
        </div>
      )}
    </>
  );
  return (
    <header className="public-header">
      <HeaderStateProvider>
        <div className="public-nav">
          {designV2 ? <BrandMark /> : <Brand />}
          <DesktopNav nav={nav} panel={panel} />
          <div className="xa-nav-actions">
            <ThemeControl />
            <Link className="nav-contact" href="/assessment">
              <span className="cta-label">Talk to an Engineer</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
            <MenuToggle />
          </div>
        </div>
        <MobileMenu>
          <nav aria-label="Mobile main navigation">
            <details>
              <summary>
                Services <ChevronDown size={18} aria-hidden="true" />
              </summary>
              <Link href="/services">All services →</Link>
              {serviceLinks}
            </details>
            {nav.some((n) => 'panel' in n) && (
              <details>
                <summary>
                  Products <ChevronDown size={18} aria-hidden="true" />
                </summary>
                {products.map((p) => (
                  <Link key={p.href} href={p.href}>
                    {p.name}
                  </Link>
                ))}
              </details>
            )}
            {nav
              .filter((n) => !('panel' in n))
              .map((n) => (
                <Link href={n.href} key={n.href}>
                  {n.label}
                  <ArrowUpRight size={18} aria-hidden="true" />
                </Link>
              ))}
            <Link href="/contact">Contact</Link>
          </nav>
          <Link className="button" href="/assessment">
            Talk to an Engineer <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
        </MobileMenu>
      </HeaderStateProvider>
    </header>
  );
}
export function PublicFooter({
  settings,
  links,
  services = [],
}: {
  settings: Record<string, any>;
  links: RecordData[];
  services?: RecordData[];
}) {
  return (
    <footer className="public-footer wrap">
      <div className="xa-footer-brand">
        {designV2 ? <BrandMark /> : <Brand />}
        <p>
          Cybersecurity engineering.
          <br />
          Offense, defense and research.
        </p>
        <span className="mono">FIND / UNDERSTAND / FIX / VERIFY</span>
      </div>
      <div>
        <span className="eyebrow">SERVICES</span>
        {services.slice(0, 6).map((s) => (
          <Link key={s.id} href={`/services/${s.slug}`}>
            {s.title}
          </Link>
        ))}
        <Link href="/assessment">Request an assessment ↗</Link>
        <Link href="/methodology">Our approach</Link>
      </div>
      <div>
        <span className="eyebrow">EXPLORE</span>
        <Link href="/protocol">Protocol</Link>
        {settings.research_enabled !== false && <Link href="/research">Research</Link>}
        <Link href="/industries">Solutions</Link>
        <Link href="/partners">Partners</Link>
        <Link href="/pricing">Pricing &amp; scoping</Link>
        <Link href="/how-we-work">How we work</Link>
        <Link href="/deliverables">Deliverables</Link>
        <Link href="/resources">Resources</Link>
        <Link href="/faq">FAQ</Link>
        {settings.sample_report_enabled !== false && (
          <Link href="/sample-report">Sample report</Link>
        )}
        <Link href="/about">Company</Link>
        {settings.careers_enabled !== false && <Link href="/careers">Careers</Link>}
        {links
          .filter((r) => r.data.placement === 'footer')
          .map((r) => (
            <Link key={r.id} href={r.data.destination}>
              {r.title}
            </Link>
          ))}
      </div>
      <div>
        <span className="eyebrow">GET IN TOUCH</span>
        <Link href="/contact">Contact</Link>
        {settings.sales_email && (
          <a href={`mailto:${settings.sales_email}`}>{settings.sales_email}</a>
        )}
        <Link href="/security">Responsible disclosure</Link>
        <a href="/.well-known/security.txt">Security.txt</a>
        <SocialLinks settings={settings} />
      </div>
      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} {settings.legal_name || settings.company || 'Xarmoured'}
          {settings.address
            ? ` · ${settings.address}`
            : settings.country
              ? ` · ${settings.country}`
              : ''}
        </span>
        <Link href="/privacy">Privacy</Link>
        <Link href="/cookies">Cookies</Link>
        <Link href="/terms">Terms</Link>
        <Link href="/refunds">Refunds</Link>
        <CookieSettings />
        <span className="xa-footer-signal">
          <i /> Evidence over assumptions.
        </span>
      </div>
    </footer>
  );
}
