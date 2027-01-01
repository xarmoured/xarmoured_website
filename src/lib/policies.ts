// The four legal pages. They live in code, not the CMS, because they describe what the code does:
// change them together with the forms, statistics or retention (docs/compliance.md). Business details
// come from Admin > Settings, and a missing detail is left out rather than invented.
import { CONSENT_COOKIE, KEEP_MONTHS } from './consent';
import { analyticsTools, clarityId, gaId } from './web-analytics';

type Fields = Record<string, any>;
export const POLICY_SLUGS = ['privacy', 'cookies', 'terms', 'refunds'] as const;
export type PolicySlug = (typeof POLICY_SLUGS)[number];
export const isPolicy = (slug: string): slug is PolicySlug =>
  (POLICY_SLUGS as readonly string[]).includes(slug);
export const POLICY_UPDATED = '1 January 2027';

export const POLICY_META: Record<PolicySlug, { title: string; summary: string }> = {
  privacy: {
    title: 'Privacy policy',
    summary: 'What we collect, why, how long we keep it, and what you can ask us to do.',
  },
  cookies: {
    title: 'Cookie policy',
    summary: 'What this website stores on your device, and how to change your choice.',
  },
  terms: {
    title: 'Terms and conditions',
    summary: 'The rules for using this website, and the basics of working with us.',
  },
  refunds: {
    title: 'Refund policy',
    summary: 'When you can cancel an engagement, and what you get back.',
  },
};

// The outside analytics tools are described only while they are switched on (src/lib/web-analytics.ts).
const toolsCollect = analyticsTools.length
  ? `\n- **When you accept visit statistics, through ${analyticsTools.join(' and ')}:** pages viewed, clicks, scrolling, device and browser details, approximate location and a random visitor number kept in a cookie.${
      clarityId
        ? ' Microsoft Clarity also records how the page is used, so that we can replay it. What you type in our forms is hidden from these recordings.'
        : ''
    }`
  : '';
const toolsProcess = [
  gaId &&
    '\n- **Google Analytics**, run by Google, measures visits only if you accept statistics. It receives your internet address.',
  clarityId &&
    '\n- **Microsoft Clarity**, run by Microsoft, records visits only if you accept statistics. It receives your internet address.',
]
  .filter(Boolean)
  .join('');
const toolsCookies = analyticsTools.length
  ? `We count page visits with our own tool, which sets no extra cookie. We also use ${analyticsTools.join(' and ')}, with advertising features off. Until you accept, none of them loads, and nothing is sent or recorded.
${gaId ? '\n- **_ga** and **_ga_…** let Google Analytics recognise a returning browser. They last up to 2 years.' : ''}${
      clarityId
        ? '\n- **_clck** (up to 1 year) and **_clsk** (1 day) let Microsoft Clarity recognise a browser and join its page views into one recording.'
        : ''
    }`
  : 'We count page visits with our own tool, not an outside analytics company. It sets no extra cookie. Until you accept, nothing is sent or recorded.';

const line = (v: unknown) =>
  String(v || '')
    .replace(/\s*\n\s*/g, ', ')
    .trim();

/** Who the visitor is dealing with. Shown on every policy, the contact page and the footer. */
export function businessDetails(s: Fields): [string, string, string?][] {
  const privacy = line(s.privacy_email || s.sales_email);
  const phone = line(s.phone);
  const rows: [string, string, string?][] = [
    ['Business', line(s.legal_name || s.company || 'Xarmoured')],
    ['Registration', line(s.registration)],
    ['Address', line(s.address) || line(s.country)],
    ['Email', line(s.sales_email), `mailto:${line(s.sales_email)}`],
    ['Phone', phone, `tel:${phone.replace(/[^+\d]/g, '')}`],
    ['Privacy questions and complaints', privacy, `mailto:${privacy}`],
  ];
  if (s.privacy_contact) rows[5][1] = `${line(s.privacy_contact)}, ${privacy}`;
  return rows.filter(([label, value]) => value && (label !== rows[5][0] || privacy));
}

const details = (s: Fields) =>
  `## Who we are\n\n${businessDetails(s)
    .map(([label, value]) => `- **${label}:** ${value}`)
    .join('\n')}`;

const write = (s: Fields) => {
  const email = line(s.privacy_email || s.sales_email);
  return email ? `[${email}](mailto:${email})` : 'the contact page';
};

const privacy = (s: Fields) => `## What we collect and why

You can read this website without telling us who you are. We collect personal data only in these cases.

- **When you request an assessment:** your name, work email, what you want tested and, if you add them, your company, website, timeline and notes. We use them to reply, agree a scope and prepare a proposal.
- **When you apply for a role:** your name, email, introduction, resume and, if you add them, your profile links. We use them to consider your application.
- **When you accept visit statistics:** the page opened, the kind of website you came from, such as a search engine, and a few actions, such as starting a form. Our own counter does not store your name, internet address or a visitor number with them.${toolsCollect}
- **When you send a form or sign in:** a scrambled code made from your internet address, used to stop spam and break-in attempts. We clear it automatically.

We rely on your consent for forms and statistics. Please do not send passwords, secrets, identity numbers, bank details or health information.

## Who else handles it

We do not sell personal data or use it for advertising. These companies process data for us:

- **Vercel** hosts the website.
- **Supabase** stores form submissions and resumes.
- **Cloudflare Turnstile** checks that a form is sent by a person. It loads only on pages with a form and receives technical details such as your internet address and browser.
- **Resend** delivers our emails, including the confirmation you receive.
- **YouTube**, run by Google, receives your internet address only if you press play on a video.${toolsProcess}

Some of them may keep data outside India, where Indian law allows it.

## How long we keep it

Assessment requests and job applications are erased after ${KEEP_MONTHS} months. If we work together, we keep project and billing records for as long as the contract and tax law require. Your cookie choice is remembered for 180 days, then we ask again.

Information gathered during a security test is covered by the written agreement for that test, not by this page.

## Your rights

You can ask us to:

- show you the personal data we hold about you and who it was shared with
- correct, complete or update it
- erase it
- stop using it, by withdrawing your consent
- record the name of someone who can act for you if you die or cannot act yourself

Write to ${write(s)} from the address you used before, so that we can find your records. It is free, and we answer within 30 days. Withdrawing consent is as easy as giving it, and does not affect work already done. We then erase the data unless a law requires us to keep it.

## Complaints

Please tell us first, using the contact below. If our answer does not settle it, you can complain to the Data Protection Board of India.

## Children

This website is for adults. If you are under 18, please do not send a form or accept statistics. If we learn that we hold a child’s data without a parent’s verified consent, we erase it.

## Keeping it safe

Data is encrypted while it travels between you and this website. Only team members who sign in and need it can read submissions, and resumes are stored privately. If a breach affects your data, we will tell you and the Data Protection Board what happened and what to do.

## Other languages

You can ask us for this policy in English or in any language listed in the Eighth Schedule to the Constitution of India.

## संक्षेप में, हिन्दी में

हम आपका नाम, ईमेल और संदेश केवल आपको जवाब देने या आपके आवेदन पर विचार करने के लिए लेते हैं। यह जानकारी ${KEEP_MONTHS} महीने बाद मिटा दी जाती है, जब तक हम साथ काम न कर रहे हों। आपकी अनुमति के बिना विज़िट के आँकड़े नहीं लिए जाते। आप अपनी जानकारी देख, सुधार या मिटवा सकते हैं और अपनी सहमति कभी भी वापस ले सकते हैं।

## Changes

We put changes on this page with a new date. If we want to use your data for something new, we will ask you first.`;

const cookies = () => `## Always on

- **${CONSENT_COOKIE}** remembers whether you accepted or rejected visit statistics. It lasts 180 days.
- **xa-theme** remembers the light or dark theme if you choose one. It stays in your browser and is never sent to us.
- **Sign-in cookies** keep our own team signed in to the admin area. Visitors never get them.
- **Cloudflare Turnstile** may store what it needs to check that a form is sent by a person, only on pages with a form.

## Only if you accept

${toolsCookies}

## Videos

Our videos are on YouTube. Nothing is requested from YouTube by your browser until you press play. After that, YouTube may store data on your device under Google’s own privacy policy. We use YouTube’s reduced-tracking player.

## Change your mind

Choose “Cookie settings” at the bottom of any page. If you reject, counting stops straight away.${analyticsTools.length ? ' The page reloads without the outside tools, and their cookies are removed.' : ''}

## Other websites

We embed no advertising, maps or social media posts. Links to our social media accounts and other websites open those sites, which have their own policies.`;

const terms = () => `## Using this website

By using this website you agree to these terms. You may read and share its pages. Please do not overload it or use it to send spam or anything unlawful.

## No permission to test

Nothing on this website allows you to test our systems or anyone else’s. Good-faith research on our own systems is covered only by our [responsible disclosure policy](/security).

## Information here

We try to keep this website correct and up to date. Articles and research are general information, not advice about your system. Use security information only on systems you own or have written permission to test.

## Quotes and engagements

Testing starts only after both sides sign a written agreement. It sets out the scope, authorisation, test window, price, payments, confidentiality and data handling. If that agreement says something different from this page, the agreement applies. Taxes are added where the law requires.

## What we need from you

You must own the systems in scope or have the right to authorise testing of them, including any permission needed from hosting or other providers. Please give correct information and keep backups of systems we test.

## What a test can and cannot show

A security test covers an agreed scope for a limited time. It reduces risk, but it cannot prove that a system has no weaknesses, and it is not a compliance certificate.

## Who owns the work

Your report is yours to use once it is fully paid for. Our methods, tools, templates and the Protocol platform stay ours. The Xarmoured name, logo and website content remain ours.

## Responsibility

We are responsible for doing the agreed work with reasonable care. As far as the law allows, we are not responsible for indirect losses, such as lost profit, and our total responsibility for an engagement is limited to the amount you paid for it. Nothing here removes rights or responsibility that the law does not let us limit.

## Payments and refunds

See our [refund policy](/refunds). This website does not take payments.

## Personal data

See our [privacy policy](/privacy) and [cookie policy](/cookies).

## Law and disputes

The laws of India apply. Please contact us first so that we can try to settle a problem together. If we cannot, the courts at the place of our business address have jurisdiction, without taking away your right to use a consumer commission near you.

## Changes

We may update this page and will change the date at the top. Engagements already agreed keep the terms they started with.`;

const refunds = (
  s: Fields
) => `This applies to security testing and retesting, unless your written agreement says something different.

## If you cancel

- **Before work starts:** we refund everything you paid.
- **After work starts:** we refund what you paid, less the work done until that day and any costs already paid for you. We show you how we worked it out and hand over the findings recorded so far.
- **After the final report is delivered:** there is no refund for that work. We still correct mistakes in the report.

A test that finds few or no weaknesses is still completed work.

## If we cannot deliver

If we cannot complete the agreed work, we refund the part you paid for and did not receive.

## How to ask

Write to ${s.sales_email ? `[${line(s.sales_email)}](mailto:${line(s.sales_email)})` : 'us through the contact page'} with your project name, the payment date and the reason. We reply within 7 working days. Approved refunds go back to the original payment method within 10 working days of approval. Your bank may need more time.

## Wrong or double payment

If you were charged twice or by mistake, tell us and we will refund the extra amount in full.

## Your legal rights

This policy does not reduce your rights under the Consumer Protection Act, 2019 or any other law.`;

const BODIES: Record<PolicySlug, (s: Fields) => string> = { privacy, cookies, terms, refunds };

export const policyContent = (slug: PolicySlug, settings: Fields) =>
  `Last updated: ${POLICY_UPDATED}\n\n${BODIES[slug](settings)}\n\n${details(settings)}`;
