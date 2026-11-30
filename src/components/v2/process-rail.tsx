// v2 ProcessRail (docs/v2/02-components.md): all seven engagement steps visible at once, numbered
// because the order matters. Orange for finding (1 to 5), cyan for fixing and verifying (6, 7).
// Step names come from src/lib/lifecycle.ts; descriptions from the CMS lifecycle_* fields, falling
// back to lifecycle.ts, as v1 did.
import { lifecycle } from '@/lib/lifecycle';

export function ProcessRail({ copy = [] }: { copy?: (string | undefined)[] }) {
  return (
    <ol className="v2-rail">
      {lifecycle.map(([name, , text], i) => (
        <li key={name}>
          <span className="v2-rail-node" aria-hidden="true">
            {i + 1}
          </span>
          <h3>{name}</h3>
          <p>{copy[i] || text}</p>
        </li>
      ))}
    </ol>
  );
}
