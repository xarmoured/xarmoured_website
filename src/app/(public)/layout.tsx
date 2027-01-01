import '@/styles/public-base.css';
import '@/styles/public.css';
import '@/styles/tokens-v2.css';
import '@/styles/v2.css';
import '@/styles/v2-pages.css';
import '@/styles/v2-motion.css';
import { PublicHeader, PublicFooter } from '@/components/public-shell';
import { listRecords, siteSettings, isDemo } from '@/lib/server';
import { AnalyticsTracker } from '@/components/tracker';
import { WebAnalytics } from '@/components/web-analytics';
import { cookies, headers } from 'next/headers';
import { CookieBanner } from '@/components/cookie-consent';
import { CONSENT_COOKIE, readChoice } from '@/lib/consent';
import { siteOrigin } from '@/lib/seo';
import { designV2 } from '@/lib/design';
import { Interactions } from '@/components/v2/interactions';
import { SiteHeader } from '@/components/v2/site-header';
import { SiteFooter } from '@/components/v2/site-footer';
import { designFontClass } from 'xarmoured-design-fonts';
export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const seo = (await listRecords('seo', true))[0]?.data || {};
  let metadataBase: URL | undefined;
  try {
    metadataBase = new URL(await siteOrigin());
  } catch {}
  return {
    metadataBase,
    description: seo.description || undefined,
    openGraph: { images: seo.og_image ? [seo.og_image] : [] },
  };
}
export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const [settings, links, announcements, services, categories] = await Promise.all([
    siteSettings(),
    listRecords('navigation', true),
    listRecords('announcements', true),
    listRecords('services', true),
    listRecords('service_categories', true),
  ]);
  const nonce = (await headers()).get('x-nonce') || undefined;
  const cookieChoice = readChoice((await cookies()).get(CONSENT_COOKIE)?.value);
  const now = new Date().toISOString().slice(0, 10);
  const seo = (await listRecords('seo', true))[0]?.data || {};
  // One origin for canonicals, sitemap and JSON-LD (siteOrigin normalizes the configured URL).
  const origin = seo.site_url ? await siteOrigin() : '';
  const banner =
    settings.announcements_enabled !== false
      ? announcements.find(
          (r) =>
            (!r.data.starts_at || r.data.starts_at <= now) &&
            (!r.data.ends_at || r.data.ends_at >= now)
        )
      : null;
  return (
    <div
      className={designFontClass ? `public-site ${designFontClass}` : 'public-site'}
      data-design={designV2 ? 'v2' : undefined}
    >
      {origin && (
        <script
          nonce={nonce}
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                '@context': 'https://schema.org',
                '@type': 'ProfessionalService',
                '@id': `${origin}/#organization`,
                name: settings.company || 'Xarmoured',
                ...(settings.legal_name ? { legalName: settings.legal_name } : {}),
                ...(settings.phone ? { telephone: settings.phone } : {}),
                url: origin,
                logo: `${origin}/logo.png`,
                ...(seo.organization ? { description: seo.organization } : {}),
                ...(settings.sales_email
                  ? {
                      email: settings.sales_email,
                      contactPoint: {
                        '@type': 'ContactPoint',
                        contactType: 'sales',
                        email: settings.sales_email,
                        url: `${origin}/assessment`,
                      },
                    }
                  : {}),
                ...(settings.country
                  ? {
                      address: {
                        '@type': 'PostalAddress',
                        addressCountry: settings.country,
                        ...(settings.address ? { streetAddress: settings.address } : {}),
                      },
                    }
                  : {}),
                knowsAbout: [
                  'Web application penetration testing',
                  'API security testing',
                  'Android application security testing',
                  'Remediation validation and retesting',
                  'Security research and responsible vulnerability disclosure',
                ],
                ...(services.length
                  ? {
                      hasOfferCatalog: {
                        '@type': 'OfferCatalog',
                        name: 'Security testing services',
                        itemListElement: services.map((s) => ({
                          '@type': 'Offer',
                          itemOffered: {
                            '@type': 'Service',
                            '@id': `${origin}/services/${s.slug}#service`,
                            name: s.title,
                            url: `${origin}/services/${s.slug}`,
                          },
                        })),
                      },
                    }
                  : {}),
                sameAs: [
                  settings.linkedin,
                  settings.facebook,
                  settings.instagram,
                  settings.twitter,
                  settings.youtube,
                  settings.github,
                ].filter(Boolean),
              },
              {
                '@context': 'https://schema.org',
                '@type': 'WebSite',
                name: settings.company || 'Xarmoured',
                url: origin,
                publisher: { '@id': `${origin}/#organization` },
              },
            ]).replaceAll('<', '\\u003c'),
          }}
        />
      )}
      {designV2 ? (
        <SiteHeader settings={settings} links={links} services={services} />
      ) : (
        <PublicHeader
          settings={settings}
          links={links}
          services={services}
          categories={categories}
        />
      )}
      {isDemo && (
        <div className="demo-banner">
          SAMPLE DATA · All sample jobs, research, leads, and applications are fictional.
        </div>
      )}
      {banner && (
        <div className="announcement">
          {banner.data.message}{' '}
          {banner.data.destination && (
            <a href={banner.data.destination}>{banner.data.cta || 'Read the announcement'} →</a>
          )}
        </div>
      )}
      <main id="main">{children}</main>
      {designV2 ? (
        <SiteFooter settings={settings} links={links} services={services} />
      ) : (
        <PublicFooter settings={settings} links={links} services={services} />
      )}
      {designV2 && <Interactions />}
      <CookieBanner initial={cookieChoice} />
      <AnalyticsTracker />
      <WebAnalytics />
    </div>
  );
}
