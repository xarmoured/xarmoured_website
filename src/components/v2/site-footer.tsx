// v2 SiteFooter (docs/v2/02-components.md): server-rendered on the ground band. Three columns
// (Services; Explore; Company and contact) take the items removed from primary navigation; the
// bottom row carries copyright, location when configured, Privacy, Terms and the ThemeSwitch.
import Link from 'next/link';
import type { RecordData } from '@/lib/modules';
import { BrandMark } from './brand-mark';
import { ThemeSwitch } from './theme-switch';
import { CookieSettings } from '@/components/cookie-consent';
import { SocialLinks } from '@/components/social-links';

type Fields = Record<string, any>;

function Column({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <nav aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <ul>{children}</ul>
    </nav>
  );
}

export function SiteFooter({
  settings,
  links,
  services,
}: {
  settings: Fields;
  links: RecordData[];
  services: RecordData[];
}) {
  const extra = links.filter((r) => r.data.placement === 'footer' && r.data.destination);
  return (
    <footer className="v2-site-footer band-ground">
      <div className="v2-wrap">
        <div className="v2-footer-top">
          <div className="v2-footer-brand">
            <BrandMark />
            <p>Manual penetration testing for web applications, APIs and Android apps.</p>
            <SocialLinks settings={settings} className="v2-social-links" />
          </div>
          <Column id="footer-services" title="Services">
            {services.map((s) => (
              <li key={s.id}>
                <Link href={`/services/${s.slug}`}>{s.title}</Link>
              </li>
            ))}
            <li>
              <Link href="/assessment">Request an assessment</Link>
            </li>
          </Column>
          <Column id="footer-explore" title="Explore">
            {settings.research_enabled !== false && (
              <li>
                <Link href="/research">Research</Link>
              </li>
            )}
            <li>
              <Link href="/resources">Resources</Link>
            </li>
            <li>
              <Link href="/industries">Industries</Link>
            </li>
            <li>
              <Link href="/partners">Partners</Link>
            </li>
            <li>
              <Link href="/pricing">Pricing and scoping</Link>
            </li>
            <li>
              <Link href="/how-we-work">How we work</Link>
            </li>
            <li>
              <Link href="/deliverables">Deliverables</Link>
            </li>
            <li>
              <Link href="/faq">FAQ</Link>
            </li>
            {extra.map((r) => (
              <li key={r.id}>
                <Link href={String(r.data.destination)}>{r.title}</Link>
              </li>
            ))}
          </Column>
          <Column id="footer-company" title="Company and contact">
            <li>
              <Link href="/about">About</Link>
            </li>
            {settings.careers_enabled !== false && (
              <li>
                <Link href="/careers">Careers</Link>
              </li>
            )}
            <li>
              <Link href="/contact">Contact</Link>
            </li>
            {settings.sales_email && (
              <li>
                <a href={`mailto:${settings.sales_email}`}>{settings.sales_email}</a>
              </li>
            )}
            {settings.phone && (
              <li>
                <a href={`tel:${String(settings.phone).replace(/[^+\d]/g, '')}`}>
                  {settings.phone}
                </a>
              </li>
            )}
            <li>
              <Link href="/security">Responsible disclosure</Link>
            </li>
            <li>
              <a href="/.well-known/security.txt">security.txt</a>
            </li>
          </Column>
        </div>
        <div className="v2-footer-bottom">
          <p>
            © {new Date().getFullYear()} {settings.legal_name || settings.company || 'Xarmoured'}
            {settings.registration ? `, ${settings.registration}` : ''}
            {settings.address
              ? `. ${settings.address}`
              : settings.country
                ? `. Based in ${settings.country}.`
                : '.'}
          </p>
          <ul>
            <li>
              <Link href="/privacy">Privacy</Link>
            </li>
            <li>
              <Link href="/cookies">Cookies</Link>
            </li>
            <li>
              <Link href="/terms">Terms</Link>
            </li>
            <li>
              <Link href="/refunds">Refunds</Link>
            </li>
            <li>
              <Link href="/privacy#your-rights">Your data</Link>
            </li>
            <li>
              <CookieSettings />
            </li>
          </ul>
          <ThemeSwitch />
        </div>
      </div>
    </footer>
  );
}
