// Screens of the current Protocol build, captured on its built-in demo tenant (fictional people,
// companies and hosts). Bundled as static imports so they are fingerprinted and cached forever.
// To refresh them, seed Protocol's demo data and recapture at 1440 x 900, 1.5x.
import type { StaticImageData } from 'next/image';
import attackPath from '@/assets/protocol/attack-path.webp';
import findings from '@/assets/protocol/findings.webp';
import overview from '@/assets/protocol/overview.webp';
import retest from '@/assets/protocol/retest.webp';
import surface from '@/assets/protocol/surface.webp';

export type ShotImage = {
  src: StaticImageData | string;
  width: number;
  height: number;
  alt: string;
};

export const SHOT_CAPTION =
  'The current Protocol build, running on demo data. Every person and company shown is fictional.';

export const overviewShot: ShotImage = {
  src: overview,
  width: 2160,
  height: 1350,
  alt: 'Protocol overview: engagements needing attention, what changed in the last seven days, and recent activity.',
};

export const tourSteps: { title: string; text: string; image: ShotImage }[] = [
  {
    title: 'Map the attack surface',
    text: 'Applications, routes and services in one tree, each showing how much of it has been tested.',
    image: {
      src: surface,
      width: 1800,
      height: 1350,
      alt: 'Attack surface screen: 47% test coverage and a list of application routes with their testing state.',
    },
  },
  {
    title: 'Record findings with evidence',
    text: 'Severity, CVSS, owner and review state travel with every finding.',
    image: {
      src: findings,
      width: 1800,
      height: 1350,
      alt: 'Findings table: twelve findings with severity, affected route, status, review state and owner.',
    },
  },
  {
    title: 'Follow the attack path',
    text: 'See which critical assets are exposed, and which findings lead to them.',
    image: {
      src: attackPath,
      width: 1800,
      height: 1350,
      alt: 'Attack path screen: critical assets with the live findings on them and the routes that reach them.',
    },
  },
  {
    title: 'Prove the fix',
    text: 'The same request, before and after. 200 becomes 401, and the retest is on record.',
    image: {
      src: retest,
      width: 1800,
      height: 1350,
      alt: 'Retest screen marked Verified fixed, comparing the original request and response with the retest: status 200 became 401.',
    },
  },
];
