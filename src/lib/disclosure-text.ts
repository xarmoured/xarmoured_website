/**
 * The fixed text around the disclosure policy on /security, shared by the v1 and v2 pages.
 *
 * What may be tested is decided by the reviewed policy (its scope, guidelines and safe harbour), so
 * once one is shown this text defers to it and never contradicts it. Until then nothing on the page
 * grants permission, and the text says so.
 */
export function disclosureText(hasPolicy: boolean) {
  return {
    boundary: hasPolicy
      ? 'Test only the Xarmoured systems listed as in scope in the policy below, and only within its guidelines. Nothing here authorizes testing of customer or third-party systems. Avoid accessing other people’s data, service disruption and social engineering. Do not include secrets in an initial message.'
      : 'This page does not authorize testing. Avoid accessing other people’s data, service disruption, social engineering or testing third-party systems. Do not include secrets in an initial message.',
    closing: hasPolicy
      ? 'Xarmoured does not currently operate a paid bug bounty program. This page does not offer rewards or guaranteed response or remediation deadlines, and does not authorize testing beyond the policy above.'
      : 'Xarmoured does not currently operate a paid bug bounty program. This page does not offer rewards, guaranteed response or remediation deadlines, or authorization to test systems.',
  };
}
