// v2 ReportFan: the first three pages of docs/xarmoured_sample_report.pdf, fanned like paper. They
// spread apart on hover. The report is a labelled sample about a fictional company.
import Image from 'next/image';
import page1 from '@/assets/report/page-1.webp';
import page2 from '@/assets/report/page-2.webp';
import page3 from '@/assets/report/page-3.webp';

const PAGES = [
  [page3, 'Sample report, detailed findings page with reproduction steps and recommendations.'],
  [page2, 'Sample report, executive summary with a severity table and findings overview.'],
  [page1, 'Sample report cover: API and web application penetration test for a fictional company.'],
] as const;

export function ReportFan() {
  return (
    <div className="v2-fan">
      {PAGES.map(([src, alt]) => (
        <Image key={alt} src={src} width={910} height={1287} alt={alt} sizes="300px" />
      ))}
    </div>
  );
}
