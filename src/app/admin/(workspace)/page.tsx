import Link from 'next/link';
import { after } from 'next/server';
import {
  AlertTriangle,
  ArrowUpRight,
  Inbox,
  Users,
  Briefcase,
  FilePenLine,
  ArrowRight,
  Check,
  FlaskConical,
} from 'lucide-react';
import { listRecords, requireUser, siteSettings, dashboardCounts } from '@/lib/server';
import { can, type RecordData } from '@/lib/modules';
import { daysUntil } from '@/lib/admin-ui';
import { purgeExpired } from '@/lib/retention';
import { Status } from '@/components/ui';
import { Reveal } from '@/components/motion';
export default async function Dashboard() {
  const user = await requireUser();
  after(purgeExpired);
  const read = async (m: string): Promise<RecordData[]> =>
    can(user.role, `${m}:read`) ? listRecords(m) : [];
  const [leads, applications, jobs, research, pages, activity, settings, services, reports] =
    await Promise.all([
      read('leads'),
      read('applications'),
      read('jobs'),
      read('research'),
      read('pages'),
      read('activity'),
      can(user.role, 'settings:read')
        ? read('settings').then((rows) => rows[0]?.data || {})
        : siteSettings(),
      read('services'),
      read('reports'),
    ]);
  const drafts = [...jobs, ...research, ...pages].filter((r) => r.status === 'draft');
  const aggregate = user.role === 'viewer' ? await dashboardCounts() : null;
  const recent = (rows: RecordData[], module: string) =>
    !can(user.role, `${module}:read`) ? (
      <div className="dashboard-empty">
        <Inbox size={23} />
        <h3>Protected record details.</h3>
        <p>
          Your role provides aggregate insights. Contact and candidate information is limited to
          authorized team members.
        </p>
      </div>
    ) : rows.length ? (
      <div className="dashboard-list">
        {rows.slice(0, 4).map((r) => (
          <Link key={r.id} href={`/admin/${module}/${r.id}`}>
            <span className="avatar record-avatar">
              {(r.data.name || r.title).slice(0, 2).toUpperCase()}
            </span>
            <div>
              <strong>{r.title}</strong>
              <span>{r.data.services || r.data.job_title || r.data.email}</span>
            </div>
            <Status value={r.status} />
            <ArrowUpRight size={16} />
          </Link>
        ))}
      </div>
    ) : (
      <div className="dashboard-empty">
        <Inbox size={23} />
        <h3>
          {module === 'leads'
            ? 'A new conversation starts here.'
            : 'Your next teammate starts here.'}
        </h3>
        <p>
          {module === 'leads'
            ? 'Assessment requests appear here automatically.'
            : 'Applications arrive when candidates apply to an open role.'}
        </p>
        <Link href={module === 'leads' ? '/assessment' : '/admin/jobs/new'}>
          {module === 'leads' ? 'View assessment form' : 'Create a job'} <ArrowUpRight size={14} />
        </Link>
      </div>
    );
  // The disclosure policy has three independent switches; name the first one still missing.
  const securityPage = pages.find((r) => r.slug === 'security');
  const disclosureStep = !settings.security_email
    ? ['Add a security contact email for disclosure', false, '/admin/settings']
    : securityPage?.status !== 'published'
      ? [
          'Publish the responsible disclosure policy page (it is not published)',
          false,
          '/admin/pages',
        ]
      : !settings.disclosure_policy_enabled
        ? ['Turn on “Publish reviewed disclosure policy” in Settings', false, '/admin/settings']
        : ['Responsible disclosure policy is published', true, '/security'];
  const checklist = [
    ['Add company details', !!settings.company, '/admin/settings'],
    disclosureStep as [string, boolean, string],
    ['Configure sales email', !!settings.sales_email, '/admin/settings'],
    ['Review email integrations', !!process.env.RESEND_API_KEY, '/admin/settings'],
    ['Configure assessment protection', !!process.env.TURNSTILE_SECRET_KEY, '/admin/settings'],
    ['Add your first service', services.some((r) => r.status === 'published'), '/admin/services'],
    [
      'Prepare security research',
      research.some((r) => r.status === 'published'),
      '/admin/research',
    ],
    ['Upload a sample report', reports.some((r) => r.status === 'published'), '/admin/reports'],
    ['Configure booking', !!settings.booking_url, '/admin/settings'],
  ];
  const expiry = daysUntil(settings.security_expires);
  const newLeads = leads.filter((r) => r.status === 'new').length;
  const unreadApplications = applications.filter((r) => r.data.unread).length;
  const attention = [
    ...(can(user.role, 'settings:update') && expiry !== undefined && expiry <= 30
      ? [
          [
            expiry < 0
              ? 'security.txt has expired and no longer works. Set a new date in Settings.'
              : `security.txt expires in ${expiry} ${expiry === 1 ? 'day' : 'days'}. Set a new date in Settings.`,
            '/admin/settings#section-security',
          ],
        ]
      : []),
    ...(newLeads
      ? [
          [
            `${newLeads} new ${newLeads === 1 ? 'lead is' : 'leads are'} waiting for a reply.`,
            '/admin/leads',
          ],
        ]
      : []),
    ...(unreadApplications
      ? [
          [
            `${unreadApplications} job ${unreadApplications === 1 ? 'application has' : 'applications have'} not been read.`,
            '/admin/applications',
          ],
        ]
      : []),
  ];
  const tasks = [
    ['Edit the homepage', 'Heading, text and buttons', '/admin/pages/home', 'pages'],
    ['Edit other pages', 'About, Privacy, FAQ and more', '/admin/pages', 'pages'],
    ['Contact and social links', 'Email, LinkedIn, Facebook', '/admin/settings', 'settings'],
    ['Services', 'Edit or add a service', '/admin/services', 'services'],
    ['Research', 'Publish an advisory', '/admin/research', 'research'],
    ['Articles and guides', 'Write something new', '/admin/resources', 'resources'],
    ['FAQs', 'Questions and answers', '/admin/faqs', 'faqs'],
    ['Post a job', 'Shown on Careers', '/admin/jobs/new', 'jobs'],
  ].filter((t) => can(user.role, `${t[3]}:update`));
  return (
    <>
      <div className="admin-page-heading">
        <div>
          <h1>
            Hello, {user.name.split(' ')[0]}
            <span className="accent">.</span>
          </h1>
          <p>What would you like to do today?</p>
        </div>
        <span className="dashboard-date">
          {new Date().toLocaleDateString('en-GB', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </span>
      </div>
      {attention.length > 0 && (
        <section className="attention" aria-labelledby="attention-title">
          <h2 id="attention-title">Needs your attention</h2>
          {attention.map(([text, href]) => (
            <Link href={href} key={text}>
              <AlertTriangle size={18} />
              <span>{text}</span>
              <ArrowRight size={16} />
            </Link>
          ))}
        </section>
      )}
      <nav className="task-grid" aria-label="Common tasks">
        {tasks.map(([label, help, href]) => (
          <Link href={href} key={href}>
            <strong>{label}</strong>
            <span>{help}</span>
          </Link>
        ))}
      </nav>
      <div className="metric-grid">
        {[
          [
            'New leads',
            aggregate?.new_leads ?? leads.filter((r) => r.status === 'new').length,
            'Ready for a first conversation',
            Inbox,
            '/admin/leads',
          ],
          [
            'Applications',
            aggregate?.applications ?? applications.length,
            `${aggregate?.unread_applications ?? applications.filter((r) => r.data.unread).length} unread applications`,
            Users,
            '/admin/applications',
          ],
          [
            'Open jobs',
            aggregate?.open_jobs ?? jobs.filter((r) => r.status === 'open').length,
            'Accepting new applications',
            Briefcase,
            '/admin/jobs',
          ],
          [
            'Drafts',
            aggregate?.drafts ?? drafts.length,
            'Not on the website yet',
            FilePenLine,
            '/admin/research',
          ],
        ].map(([label, value, caption, Icon, href], i) => {
          const I = Icon as typeof Inbox;
          return (
            <Reveal key={String(label)} delay={i * 0.04}>
              <Link
                href={user.role === 'viewer' ? '/admin/analytics' : String(href)}
                className={`metric-card metric-${i}`}
              >
                <div>
                  <span>{String(label)}</span>
                  <I size={18} />
                </div>
                <strong>{String(value).padStart(2, '0')}</strong>
                <p>
                  {String(caption)}
                  <ArrowUpRight size={14} />
                </p>
              </Link>
            </Reveal>
          );
        })}
      </div>
      <div className="dashboard-grid">
        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <span className="panel-indicator orange" />
              <h2>Recent leads</h2>
            </div>
            <Link href="/admin/leads">
              View all <ArrowUpRight size={14} />
            </Link>
          </div>
          {recent(leads, 'leads')}
        </section>
        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <span className="panel-indicator teal" />
              <h2>Recent applications</h2>
            </div>
            <Link href="/admin/applications">
              View all <ArrowUpRight size={14} />
            </Link>
          </div>
          {recent(applications, 'applications')}
        </section>
        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <FilePenLine size={16} />
              <h2>Unfinished drafts</h2>
            </div>
            <span className="tiny-tag">{drafts.length} drafts</span>
          </div>
          <div className="draft-list">
            {drafts.length ? (
              drafts.slice(0, 4).map((r) => (
                <Link
                  key={r.id}
                  href={`/admin/${jobs.includes(r) ? 'jobs' : research.includes(r) ? 'research' : 'pages'}/${r.id}`}
                >
                  <span className="draft-type">
                    {jobs.includes(r) ? <Briefcase size={18} /> : <FlaskConical size={18} />}
                  </span>
                  <div>
                    <strong>{r.title}</strong>
                    <span>{jobs.includes(r) ? 'Career opportunity' : 'Research & content'}</span>
                  </div>
                  <Status value="draft" />
                  <ArrowUpRight size={16} />
                </Link>
              ))
            ) : (
              <div className="dashboard-empty">
                <FilePenLine size={23} />
                <h3>Room for your next idea.</h3>
                <p>Saved drafts will be waiting here when you’re ready to publish.</p>
              </div>
            )}
          </div>
        </section>
        <section className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <span className="panel-indicator neutral" />
              <h2>Recent changes</h2>
            </div>
            <Link href="/admin/activity">
              Full history <ArrowUpRight size={14} />
            </Link>
          </div>
          <div className="activity-mini">
            {activity.length ? (
              activity.slice(0, 4).map((r) => (
                <div key={r.id}>
                  <span className="activity-mini-dot" />
                  <div>
                    <strong>{r.title || (r as any).action}</strong>
                    <p>{r.data?.actor || r.data?.entity || (r as any).entity_type}</p>
                  </div>
                  <time>
                    {new Date(r.created_at).toLocaleTimeString('en-GB', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </time>
                </div>
              ))
            ) : (
              <div className="dashboard-empty">
                <Check size={23} />
                <h3>A clear record from day one.</h3>
                <p>Publications, status changes, and updates are logged here.</p>
              </div>
            )}
          </div>
        </section>
      </div>
      {!settings.onboarding_dismissed && can(user.role, 'settings:update') && (
        <section className="onboarding">
          <div>
            <h2>Finish setting up</h2>
            <p>You can hide this list in Settings, under Preferences.</p>
            <Link className="text-link" href="/admin/settings">
              Review settings <ArrowRight size={15} />
            </Link>
          </div>
          <div className="checklist">
            {checklist.map(([label, done, href]) => (
              <Link href={String(href)} key={String(label)}>
                <span className={done ? 'checked' : ''}>{done && <Check size={12} />}</span>
                {label}
                <ArrowUpRight size={13} />
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
