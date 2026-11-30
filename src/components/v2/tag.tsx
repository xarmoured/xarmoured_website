// v2 Tag (docs/v2/02-components.md): a 10 px mini octagon plus sentence-case text. The text
// always says the meaning; colour never carries it alone. Maturity text comes only from
// src/lib/capabilities.ts.
import { maturityTagLabel, type Maturity } from '@/lib/capabilities';

export type Severity = 'critical' | 'high' | 'medium' | 'low' | 'informational';

export const SEVERITIES: readonly Severity[] = [
  'critical',
  'high',
  'medium',
  'low',
  'informational',
];

const SEVERITY_TEXT: Record<Severity, string> = {
  critical: 'Critical',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
  informational: 'Informational',
};

export function Tag(props: { maturity: Maturity } | { severity: Severity }) {
  const [kind, value, text] =
    'maturity' in props
      ? ['maturity', props.maturity, maturityTagLabel[props.maturity]]
      : ['severity', props.severity, SEVERITY_TEXT[props.severity]];
  return (
    <span className="v2-tag" data-kind={kind} data-value={value}>
      <i aria-hidden="true" />
      {text}
    </span>
  );
}
