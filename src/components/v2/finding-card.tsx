// v2 FindingCard (docs/v2/02-components.md): one complete illustrative finding in the sample
// report's format, labelled as such. It shows the deliverable instead of claiming rigour. The
// scenario is a well-documented class (cross-tenant object access), not a real client finding.
import { Panel } from './panel';
import { Tag } from './tag';

export function FindingCard({ id = 'finding' }: { id?: string }) {
  return (
    <Panel as="article" className="v2-finding" labelledBy={`${id}-title`}>
      <div className="v2-finding-top">
        <span>Illustrative finding, sample report format</span>
        <Tag severity="medium" />
      </div>
      <h3 id={`${id}-title`}>Invoice records readable across tenants by changing the ID</h3>
      <dl>
        <dt>Affected</dt>
        <dd>
          <code>GET /api/v1/invoices/{'{id}'}</code>
        </dd>
        <dt>Conditions</dt>
        <dd>Any authenticated user in any tenant.</dd>
        <dt>Reproduce</dt>
        <dd>
          <ol>
            <li>Sign in as a user in tenant A.</li>
            <li>Request an invoice ID that belongs to tenant B.</li>
            <li>The full record is returned.</li>
          </ol>
        </dd>
        <dt>Fix</dt>
        <dd>
          Check the invoice’s tenant against the session on the server, for every related operation.
        </dd>
        <dt>Retest</dt>
        <dd className="v2-finding-result">
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.25" />
          </svg>
          Original request now returns 404. Closed.
        </dd>
      </dl>
    </Panel>
  );
}
