import { NextResponse } from 'next/server';
import { privileged, isDemo } from '@/lib/server';
import { choiceFrom } from '@/lib/consent';
import { rateLimit } from '@/lib/rate-limit';
import { isTrafficSource } from '@/lib/traffic-source';
export async function POST(req: Request) {
  if (req.headers.get('origin') !== new URL(req.url).origin)
    return new Response(null, { status: 403 });
  // No consent, no record: the browser already checks this, and the server does not rely on it.
  if (choiceFrom(req.headers.get('cookie') || '') !== 'yes')
    return new Response(null, { status: 204 });
  try {
    await rateLimit('events', 120);
    const b = await req.json();
    if (
      ![
        'page_view',
        'job_view',
        'sample_report_view',
        'cta_used',
        'service_view',
        'assessment_start',
        'booking_click',
        'research_view',
        'careers_view',
      ].includes(b.event) ||
      typeof b.path !== 'string' ||
      !b.path.startsWith('/') ||
      b.path.length > 500
    )
      return new Response(null, { status: 400 });
    if (!isDemo)
      await privileged()
        .from('analytics_events')
        .insert({
          event: b.event,
          path: b.path.split('?')[0],
          // Only the first view of a visit carries a category; everything else is on-site activity.
          source: isTrafficSource(b.source) ? b.source : 'Website',
        });
    return NextResponse.json({ ok: true });
  } catch {
    return new Response(null, { status: 204 });
  }
}
