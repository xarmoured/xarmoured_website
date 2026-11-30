import Link from 'next/link';
import { NotFoundV2 } from '@/components/v2/company';
import { designV2 } from '@/lib/design';
/** notFound() from public pages: rendered inside the public layout and its stylesheets. */
export default function NotFound() {
  if (designV2) return <NotFoundV2 />;
  return (
    <div className="empty-state full-page">
      <span className="eyebrow">404 / UNMAPPED TERRITORY</span>
      <h1>This page isn’t here.</h1>
      <p>It may have moved, been archived, or isn’t published yet.</p>
      <Link className="button" href="/">
        Back to Xarmoured →
      </Link>
    </div>
  );
}
