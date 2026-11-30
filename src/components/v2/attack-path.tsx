// v2 AttackPath, the homepage hero (docs/v2/02-components.md, 04-motion.md). Server-rendered in
// its final, verified state: without JavaScript, with slow JavaScript and with reduced motion,
// everyone sees the whole story. AttackPathController (a small client island) plays the five
// stages once when the figure is first in view, and drives the stepper. Illustrative only: the
// scenario is broken object-level authorization, OWASP API Security Top 10 (2023) #1.
import { AttackPathController } from './attack-path-controller';

const STAGES = ['Discover', 'Trace', 'Validate', 'Fix', 'Verify'];
export const STAGE_NOTES = [
  'A request enters through the public surface. First: what is reachable, and what does it trust?',
  'Follow the path through identity, application and API, and note every trust decision on the way.',
  'The API returns another tenant’s data. The boundary fails, and the evidence is captured.',
  'Authorization is enforced on the server, at the boundary, for the resource and related operations.',
  'The same path is tested again after the fix. It now stops at the control, and the result goes in the report.',
];

const NODES = [
  ['Internet', 'public surface'],
  ['Identity', 'session token'],
  ['Application', 'invoice service'],
  ['API', 'GET /invoices/{id}'],
];

/** The logo octagon, drawn at the boundary as the control that stops the path. */
function Stop({ x, y }: { x: number; y: number }) {
  return (
    <g className="ap-stop" transform={`translate(${x} ${y})`}>
      <path d="M13 0h18l13 13v18l-13 13h-18L0 31V13Z" fill="#F2F4F5" />
      <path d="M14.7 4h14.6l9.7 9.7v14.6L29.3 38H14.7L5 28.3V13.7Z" fill="#000" />
      <path
        d="M12.6 12.4h4.4l5 6.3 5-6.3h4.4l-7.2 9.6 7.3 9.6h-4.4L22 25.2l-5.1 6.4h-4.4l7.3-9.6Z"
        fill="#FC5B02"
      />
    </g>
  );
}

function Desktop() {
  const boxes = [
    [16, 30, 120],
    [112, 110, 132],
    [208, 190, 140],
    [300, 270, 152],
  ];
  return (
    <svg className="ap-desktop" viewBox="0 0 640 372" role="img" aria-labelledby="ap-t ap-d">
      <title id="ap-t">Illustrative attack path</title>
      <desc id="ap-d">
        A path starts at the public internet, moves through identity, application and API, and
        crosses a trust boundary into another tenant’s data. A control is applied at the boundary,
        and a retest of the same path stops there.
      </desc>
      <line className="ap-boundary" x1="491" y1="8" x2="491" y2="364" />
      <text className="ap-boundary-label" x="500" y="22">
        Trust boundary
      </text>
      {NODES.map(([label, detail], i) => {
        const [x, y, w] = boxes[i];
        return (
          <g key={label}>
            <path
              className="ap-box"
              d={`M${x + 8} ${y}h${w - 16}l8 8v28l-8 8h-${w - 16}l-8-8v-28Z`}
            />
            <text className="ap-label" x={x + 12} y={y + 19}>
              {label}
            </text>
            <text className="ap-mono" x={x + 12} y={y + 34}>
              {detail}
            </text>
          </g>
        );
      })}
      <path className="ap-box" d="M538 270h80l8 8v28l-8 8h-80l-8-8v-28Z" />
      <text className="ap-label" x="542" y="289">
        Data
      </text>
      <text className="ap-mono" x="542" y="304">
        other tenant
      </text>
      <path
        className="ap-path"
        d="M60 74V124Q60 132 68 132H112M164 154V204Q164 212 172 212H208M256 234V284Q256 292 264 292H300M452 292H491"
      />
      <path className="ap-beyond" d="M491 292H530" />
      <path
        className="ap-retest"
        d="M68 74V116Q68 124 76 124H112M172 154V196Q172 204 180 204H208M264 234V276Q264 284 272 284H300M452 284H475"
      />
      <Stop x={469} y={271} />
      <text className="ap-status ap-open" x="500" y="258">
        Boundary crossed
      </text>
      <text className="ap-status ap-closed" x="478" y="350" textAnchor="end">
        Retest: the path stops at the control
      </text>
    </svg>
  );
}

function Mobile() {
  const boxes = [
    [16, 10, 190],
    [56, 86, 190],
    [96, 162, 200],
    [136, 238, 208],
  ];
  return (
    <svg className="ap-mobile" viewBox="0 0 360 452" role="img" aria-labelledby="ap-t ap-d">
      <line className="ap-boundary" x1="8" y1="330" x2="352" y2="330" />
      <text className="ap-boundary-label" x="16" y="322">
        Trust boundary
      </text>
      {NODES.map(([label, detail], i) => {
        const [x, y, w] = boxes[i];
        return (
          <g key={label}>
            <path
              className="ap-box"
              d={`M${x + 9} ${y}h${w - 18}l9 9v30l-9 9h-${w - 18}l-9-9v-30Z`}
            />
            <text className="ap-label" x={x + 14} y={y + 20}>
              {label}
            </text>
            <text className="ap-mono" x={x + 14} y={y + 37}>
              {detail}
            </text>
          </g>
        );
      })}
      <path className="ap-box" d="M145 362h190l9 9v30l-9 9h-190l-9-9v-30Z" />
      <text className="ap-label" x="150" y="382">
        Data
      </text>
      <text className="ap-mono" x="150" y="399">
        other tenant
      </text>
      <path
        className="ap-path"
        d="M36 58V102Q36 110 44 110H56M76 134V178Q76 186 84 186H96M116 210V254Q116 262 124 262H136M240 286V330"
      />
      <path className="ap-beyond" d="M240 330V362" />
      <path
        className="ap-retest"
        d="M44 58V94Q44 102 52 102H56M84 134V170Q84 178 92 178H96M124 210V246Q124 254 132 254H136M252 286V312"
      />
      <Stop x={224} y={309} />
      <text className="ap-status ap-open" x="16" y="352">
        Boundary crossed
      </text>
      <text className="ap-status ap-closed" x="16" y="440">
        Retest: the path stops at the control
      </text>
    </svg>
  );
}

export function AttackPath({ id = 'attack-path' }: { id?: string }) {
  const last = STAGES.length - 1;
  return (
    <figure className="ap" id={id}>
      <Desktop />
      <Mobile />
      <ol className="ap-stepper" aria-label="Attack path stages">
        {STAGES.map((stage, i) => (
          <li key={stage}>
            <button type="button" data-go={i} aria-pressed={i === last}>
              <span aria-hidden="true">{i + 1}</span>
              {stage}
            </button>
          </li>
        ))}
      </ol>
      <p className="ap-note" data-note aria-live="polite">
        {STAGE_NOTES[last]}
      </p>
      <figcaption>Illustrative example. Not live data.</figcaption>
      <AttackPathController id={id} notes={STAGE_NOTES} />
    </figure>
  );
}
