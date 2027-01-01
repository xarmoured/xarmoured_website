import { designV2 } from './design';
import { slugify, type Field } from './modules';

/**
 * How the admin explains itself: plain labels, help text and which controls to show. The stored
 * fields and their validation stay in ./modules; nothing here changes what is saved.
 */
type Guide = { label?: string; help?: string; hidden?: boolean; section?: string };
const HTTPS = 'Paste the full link.';
const shared: Record<string, Guide> = {
  seo_title: {
    label: 'Title in Google',
    help: 'Shown in search results and the browser tab. Aim for up to 60 characters. Leave empty to use the page title.',
  },
  seo_description: {
    label: 'Description in Google',
    help: 'One or two sentences under the title in search results. Aim for 120 to 160 characters.',
  },
  og_image: {
    label: 'Image when shared',
    help: 'Shown when someone shares the page on LinkedIn, WhatsApp or X. Best size: 1200 × 630.',
  },
  order: { label: 'Position in the list', help: 'Lower numbers come first.', section: 'Options' },
  featured: {
    label: 'Feature this',
    help: 'Give it priority where the website highlights items.',
    section: 'Options',
  },
  tags: { label: 'Tags', help: 'Separate with commas.', section: 'Options' },
  related_services: {
    label: 'Related services',
    help: 'Tick the services to link to.',
    section: 'Options',
  },
  related_research: {
    label: 'Related research',
    help: 'Tick the research to link to.',
    section: 'Options',
  },
  publication_date: { help: 'The date readers see.', section: 'Options' },
};
const guides: Record<string, Record<string, Guide>> = {
  pages: {
    eyebrow: { hidden: true },
    headline: {
      label: 'Main heading',
      help: 'The large text at the top. A new line starts a new line on the page.',
    },
    summary: { label: 'Introduction', help: 'One or two sentences under the heading.' },
    content: {
      label: 'Page text',
      help: 'Leave empty to keep the built-in text, where the page has some.',
    },
    video_url: {
      label: 'YouTube video',
      help: 'Paste the link of one video. Leave empty to show no video.',
    },
    primary_label: { label: 'Main button: text' },
    primary_url: { label: 'Main button: link', help: 'For example /assessment.' },
    secondary_label: { label: 'Second link: text' },
    secondary_url: { label: 'Second link: link', help: 'For example /protocol.' },
    services_heading: { label: 'Heading above services' },
    research_heading: { label: 'Heading above research' },
    final_cta: { label: 'Heading at the bottom of the page' },
    show_lifecycle: { label: 'Show how testing works' },
    show_protocol: { label: 'Show Protocol' },
  },
  services: {
    summary: {
      label: 'Short description',
      help: 'One sentence, shown in lists. Needed to publish.',
    },
    description: {
      label: 'Introduction',
      help: 'Shown at the top of the service page. Needed to publish.',
    },
    testing_areas: { label: 'What we test', help: 'One per line. Needed to publish.' },
    capability_group: { hidden: true },
    icon: { hidden: true },
    category: { section: 'Options' },
    timeline: { section: 'Overview' },
    features: { hidden: true },
    faq_ids: { label: 'Questions on this page', help: 'Tick the FAQs to show.' },
  },
  research: {
    category: { label: 'Type', section: 'Options' },
    content: { label: 'Text', section: 'Overview' },
    references: { label: 'References', help: 'One link per line.', section: 'Options' },
    researcher: { section: 'Options' },
    disclosure: {
      label: 'Disclosure status',
      help: 'Research can only be published when this is “public”.',
    },
    discovered_at: { help: 'For your records. Not shown on the website.' },
    cvss: { label: 'CVSS score', help: 'From 0 to 10.' },
  },
  jobs: {
    job_country: { label: 'Country', help: 'For remote roles: where applicants must be based.' },
    remote: { label: 'Work style' },
    salary: { label: 'Salary', help: 'Optional.' },
  },
  team: {
    photo: { label: 'Photo' },
    specialisms: { hidden: true },
    linkedin: { help: HTTPS },
  },
  navigation: {
    destination: { label: 'Link', help: 'A page such as /services, or a full https:// address.' },
    placement: { label: 'Where it appears' },
    external: { hidden: true },
  },
  announcements: {
    cta: { label: 'Link text', help: 'For example “Read more”.' },
    destination: { label: 'Link', help: 'A page such as /research, or a full https:// address.' },
  },
  redirects: {
    from: { label: 'Old address', help: 'Starts with /, for example /old-page.' },
    to: { label: 'Send visitors to', help: 'For example /new-page.' },
    code: {
      label: 'Type',
      help: '301 is permanent and right for almost everything. 302 is temporary.',
    },
  },
  reports: { file: { label: 'Report file', help: 'Upload the PDF or pick one from the library.' } },
  resources: {
    category: { label: 'Type', section: 'Options' },
    content: { label: 'Text', section: 'Overview' },
    download: { label: 'File to download', help: 'Optional.', section: 'Options' },
  },
  industries: { content: { label: 'Text', section: 'Overview' } },
  case_studies: {
    visibility: {
      help: 'Choose “public” before publishing, and only with the client’s permission.',
    },
  },
  seo: {
    default_title: { hidden: true },
    title_template: { help: 'How page titles are built, for example “%s | Xarmoured”.' },
    description: { label: 'Default description', help: 'Used for pages without their own.' },
    site_url: { label: 'Website address', help: 'Do not change this unless the domain changes.' },
    organization: { label: 'About the company', help: 'Read by Google and AI assistants.' },
  },
  settings: {
    company: { label: 'Company name' },
    legal_name: { label: 'Registered company name', help: 'Shown in the footer.' },
    support_email: { hidden: true },
    careers_email: { hidden: true },
    founder_website: { hidden: true },
    sales_cta: { hidden: true },
    registration: { help: 'For example the CIN. Shown in the footer and on the legal pages.' },
    address: { help: 'Full postal address with PIN code. Shown in the footer and legal pages.' },
    phone: { help: 'Shown in the footer and on the legal pages. Leave empty to hide it.' },
    privacy_contact: { help: 'Who answers privacy questions. Shown on the legal pages.' },
    privacy_email: { help: 'Where people ask to see or erase their data.' },
    sales_email: { label: 'Contact email', help: 'Shown on the website for enquiries.' },
    security_email: {
      label: 'Security contact email',
      help: 'Where researchers report problems. Used in security.txt.',
    },
    security_canonical: { label: 'Address of security.txt' },
    security_policy: { label: 'Address of the disclosure policy' },
    security_languages: { label: 'Languages you accept reports in', help: 'For example: en, hi.' },
    security_expires: {
      label: 'security.txt expires on',
      help: 'After this date the file stops working. Set it less than a year ahead and renew it.',
    },
    disclosure_policy_enabled: { label: 'Show the disclosure policy on the website' },
    linkedin: { help: HTTPS },
    facebook: { help: `${HTTPS} Leave empty to hide the icon.` },
    instagram: { help: 'Leave empty to hide the icon.' },
    twitter: { help: 'Leave empty to hide the icon.' },
    youtube: { help: 'Leave empty to hide the icon.' },
    github: { help: 'Leave empty to hide the icon.' },
    assessment_enabled: { label: 'Accept assessment requests' },
    booking_url: { label: 'Booking link', help: 'Your Cal.com page. Leave empty to hide booking.' },
    lead_source: { help: 'Saved on each new lead.' },
    careers_enabled: { label: 'Show careers' },
    general_applications: { label: 'Accept applications without an open role' },
    research_enabled: { label: 'Show research' },
    labs_enabled: { label: 'Show Labs' },
    sample_report_enabled: { label: 'Show the sample report' },
    announcements_enabled: { label: 'Show announcements' },
    remote: {
      label: 'Usual work style',
      help: 'Filled in for new jobs: remote, hybrid or onsite.',
    },
    application_confirmation: { label: 'Message after someone applies' },
    assessment_received: { label: 'Email: request received' },
    application_received: { label: 'Email: application received' },
    interview_invitation: { label: 'Email: interview invitation' },
    application_rejection: { label: 'Email: application declined' },
    onboarding_dismissed: { label: 'Hide the setup checklist on the dashboard' },
  },
};
/** Homepage-only controls the live design reads; every other page uses heading, text and search. */
const HOME_ONLY =
  /^(primary_|secondary_|services_heading|research_heading|methodology_cta|final_cta|show_|lifecycle_)/;
const HOME_UNUSED =
  /^(methodology_cta|show_(report|careers|labs|who|problem|defensive|principles|case_studies|industries|faq))$/;
const SECTIONS: Record<string, string> = {
  Overview: 'Basics',
  CTAs: 'Buttons',
  Sections: 'Homepage sections',
  Lifecycle: 'How testing works',
  SEO: 'Google and sharing',
  Features: 'Website features',
  'Email templates': 'Email wording',
  Related: 'Related content',
  Options: 'More options',
};
/** Sections that start closed, because most edits never need them. */
export const COLLAPSED = ['Options', 'SEO', 'Lifecycle'];
export const sectionLabel = (section: string) => SECTIONS[section] || section;
const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * The field as shown in the editor, or null when the website ignores it. A hidden field keeps its
 * stored value. `v2` is a parameter for tests.
 */
export function guideField(
  module: string,
  field: Field,
  slug?: string,
  v2 = designV2
): (Field & { help?: string }) | null {
  // Only the v2 Protocol page has a place for a video.
  if (module === 'pages' && field.key === 'video_url' && !(v2 && slug === 'protocol')) return null;
  const guide = { ...shared[field.key], ...guides[module]?.[field.key] };
  if (v2) {
    if (guide.hidden) return null;
    if (module === 'pages' && HOME_ONLY.test(field.key))
      if (slug !== 'home' || HOME_UNUSED.test(field.key)) return null;
  }
  // On an ordinary page the text is the page, so it sits right under the title.
  const page = module === 'pages' && slug !== 'home';
  const section = page && field.key === 'content' ? 'Overview' : guide.section;
  return {
    ...field,
    label: guide.label || sentence(field.label),
    // A new page has no built-in text to fall back on.
    help: page && field.key === 'content' && !slug ? undefined : guide.help || field.help,
    section: section || field.section,
  };
}

/** Modules whose slug is part of a public address. Elsewhere the slug is only an internal name. */
const ADDRESSES: Record<string, string> = {
  pages: '/',
  services: '/services/',
  research: '/research/',
  resources: '/resources/',
  case_studies: '/case-studies/',
  industries: '/industries/',
  jobs: '/careers/',
};
export const addressPrefix = (module: string): string | undefined => ADDRESSES[module];
/** Where a visitor sees this record. */
export function viewPath(module: string, slug: string): string | undefined {
  if (module === 'pages' && slug === 'home') return '/';
  if (ADDRESSES[module]) return ADDRESSES[module] + slug;
  return (
    {
      faqs: '/faq',
      team: '/about',
      reports: '/sample-report',
      navigation: '/',
      announcements: '/',
    } as Record<string, string>
  )[module];
}
/** An internal name nobody sees, made unique so that two similar titles never collide. */
export const internalSlug = (title: string, unique: string) =>
  `${slugify(title).slice(0, 150) || 'item'}-${slugify(unique).slice(0, 8)}`;

/** Accepts what people paste: "facebook.com/x" becomes "https://facebook.com/x". */
export function tidyUrl(value: string): string {
  const v = value.trim();
  return /^(?:[a-z0-9-]+\.)+[a-z]{2,}(?:[/?#]\S*)?$/i.test(v) ? `https://${v}` : v;
}

export const LIVE = ['published', 'open'];
/** Modules the API publishes only after the reviewer has seen a preview. */
export const REVIEWED = [
  'research',
  'jobs',
  'services',
  'pages',
  'resources',
  'case_studies',
  'industries',
];
/** A module's singular name inside a sentence: "service", but "FAQ". */
export const noun = (singular: string) =>
  /^[A-Z]{2}/.test(singular) ? singular : singular.toLowerCase();
/** What the current status means for visitors. */
export function statusMeaning(module: string, status: string): string {
  if (status === 'draft') return 'Only your team can see this.';
  if (status === 'open') return 'On the website and accepting applications.';
  if (status === 'paused') return 'Not accepting applications for now.';
  if (status === 'closed') return 'No longer accepting applications.';
  if (status === 'published')
    return module === 'media' ? 'Available on the website.' : 'On the website.';
  if (status === 'private') return 'Only your team can see this.';
  if (status === 'inactive') return 'Turned off. Not on the website.';
  if (status === 'archived') return 'Kept for your records. Not on the website.';
  return '';
}
/** Button text for each change of status, other than publishing. */
export function statusAction(module: string, status: string): string {
  if (status === 'draft') return 'Move back to draft';
  if (status === 'inactive') return 'Turn off';
  if (status === 'paused') return 'Pause applications';
  if (status === 'closed') return 'Close applications';
  if (status === 'private') return 'Make private';
  if (status === 'archived') return 'Archive';
  return status;
}

/** Whole days until a yyyy-mm-dd date; negative once it has passed. */
export function daysUntil(date: unknown, now = Date.now()): number | undefined {
  const t = Date.parse(`${String(date || '').slice(0, 10)}T23:59:59Z`);
  return Number.isNaN(t) ? undefined : Math.floor((t - now) / 86400000);
}

/** Switches the website treats as on until someone turns them off. */
const ON_BY_DEFAULT: Record<string, RegExp> = {
  settings: /^(assessment|careers|research|sample_report|announcements)_enabled$/,
  jobs: /^accept_applications$/,
  pages: /^show_(?!labs)/,
};
/** Every visible control gets a value, so an unset switch shows what the website really does. */
export function editorData(module: string, fields: Field[], data: Record<string, any>) {
  const filled: Record<string, any> = { ...data };
  for (const { key, type } of fields)
    if (filled[key] === undefined || filled[key] === null)
      filled[key] =
        type === 'checkbox'
          ? Boolean(ON_BY_DEFAULT[module]?.test(key))
          : type === 'number'
            ? null
            : '';
  return filled;
}
/** Drops values that were never set, so that opening and saving a record changes nothing else. */
export function dataToSave(
  module: string,
  data: Record<string, any>,
  original: Record<string, any>
) {
  return Object.fromEntries(
    Object.entries(data).filter(([key, value]) => {
      if (original[key] !== undefined) return value !== undefined;
      if (value === '' || value === null || value === undefined) return false;
      return typeof value !== 'boolean' || value !== Boolean(ON_BY_DEFAULT[module]?.test(key));
    })
  );
}
