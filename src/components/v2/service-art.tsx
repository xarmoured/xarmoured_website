// v2 ServiceArt: one line drawing per kind of service, in the hero's language: orange is the path
// in, dashed cyan is the trust boundary, the octagon is the control that stops it. Decorative, the
// row's own text says what the service is. v2-motion.css redraws the path on hover.
const octagon = (x: number, y: number, r: number) => {
  const c = r * 0.414;
  return `M${x - c} ${y - r}H${x + c}L${x + r} ${y - c}V${y + c}L${x + c} ${y + r}H${x - c}L${x - r} ${y + c}V${y - c}Z`;
};

type Kind = 'web' | 'api' | 'mobile' | 'retest' | 'code' | 'system';

export function serviceKind(name: string): Kind {
  const n = name.toLowerCase();
  if (/retest|remediation/.test(n)) return 'retest';
  if (/\bapi\b/.test(n)) return 'api';
  if (/mobile|android|ios\b/.test(n)) return 'mobile';
  if (/code/.test(n)) return 'code';
  if (/\bweb\b/.test(n)) return 'web';
  return 'system';
}

const Path = ({ d }: { d: string }) => <path className="sa-path" pathLength={1} d={d} />;

const ART: Record<Kind, React.ReactNode> = {
  web: (
    <>
      <path className="sa-box" d="M30 18h132l8 8v76l-8 8H30l-8-8V26Z" />
      <path className="sa-line" d="M22 36h148M32 27h4M42 27h4M52 27h4M36 52h40M36 64h28M36 76h34" />
      <path className="sa-trust" d="M112 40v66" />
      <path className="sa-box" d="M126 54h30v34h-30Z" />
      <Path d="M4 92H92V71H126" />
      <path className="sa-stop" d={octagon(112, 71, 8)} />
    </>
  ),
  api: (
    <>
      <path className="sa-line" d="M96 64 50 30M96 64 50 98M96 64l48-34M96 64l48 34" />
      {[
        [50, 30],
        [50, 98],
        [144, 30],
        [144, 98],
      ].map(([x, y]) => (
        <path key={`${x}${y}`} className="sa-box" d={octagon(x, y, 13)} />
      ))}
      <path className="sa-trust" d="M120 8v112" />
      <path className="sa-box" d={octagon(96, 64, 18)} />
      <Path d="M4 98H50L96 64L120 47" />
      <path className="sa-stop" d={octagon(120, 47, 8)} />
    </>
  ),
  mobile: (
    <>
      <path className="sa-box" d="M42 8h44l8 8v96l-8 8H42l-8-8V16Z" />
      <path className="sa-line" d="M56 17h16M44 34h40M44 46h26M44 82h40M44 94h30" />
      <path className="sa-box" d="M136 44h36v40h-36Z" />
      <path className="sa-line" d="M143 55h22M143 64h22M143 73h14" />
      <path className="sa-trust" d="M115 8v112" />
      <Path d="M44 64H136" />
      <path className="sa-stop" d={octagon(115, 64, 8)} />
    </>
  ),
  retest: (
    <>
      <path className="sa-trust" d="M112 8v112" />
      <path className="sa-box" d="M146 46h30v36h-30Z" />
      <path className="sa-ghost" d="M4 50H146" />
      <path className="sa-verify" pathLength={1} d="M4 78H92" />
      <path className="sa-stop" d={octagon(112, 64, 24)} />
      <path className="sa-check" pathLength={1} d="m101 64 8 8 14-16" />
    </>
  ),
  code: (
    <>
      <path className="sa-box" d="M34 14h116l8 8v84l-8 8H34l-8-8V22Z" />
      <path className="sa-line" d="M40 32h52M50 46h64M50 60h34M50 74h72M40 88h40" />
      <Path d="M4 60H84L122 74H182" />
      <path className="sa-stop" d={octagon(146, 74, 9)} />
    </>
  ),
  system: (
    <>
      <path className="sa-box" d="M16 46h40v36H16ZM76 14h40v36H76ZM76 78h40v36H76Z" />
      <path className="sa-trust" d="M132 8v112" />
      <path className="sa-box" d="M146 46h34v36h-34Z" />
      <Path d="M36 64H66V96H124V64H146" />
      <path className="sa-stop" d={octagon(132, 64, 8)} />
    </>
  ),
};

export function ServiceArt({ name, className }: { name: string; className?: string }) {
  return (
    <svg
      className={className ? `v2-art ${className}` : 'v2-art'}
      viewBox="0 0 192 128"
      aria-hidden="true"
    >
      {ART[serviceKind(name)]}
    </svg>
  );
}
