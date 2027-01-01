import { describe, expect, it } from 'vitest';
import { choiceFrom } from '../src/lib/consent';
import { applicationSchema, leadSchema } from '../src/lib/forms';
import { businessDetails, POLICY_SLUGS, policyContent } from '../src/lib/policies';
import { classifyPath } from '../src/lib/route-index';

const settings = {
  company: 'Xarmoured',
  legal_name: 'Example Private Limited',
  address: '1 Test Road\nPune 411001',
  sales_email: 'hello@example.com',
};
const lead = { name: 'Asha', email: 'asha@example.com', services: 'API Security Testing' };

describe('privacy duties', () => {
  it('serves all four policies with the business details and no drafting notes', () => {
    for (const slug of POLICY_SLUGS) {
      expect(classifyPath(`/${slug}`, { pages: [], details: {}, redirects: [] })).toBe('ok');
      const text = policyContent(slug, settings);
      expect(text).toContain('Example Private Limited');
      expect(text).toContain('1 Test Road, Pune 411001');
      expect(text).not.toMatch(/undefined|must be reviewed|before (launch|publishing)|starter/i);
    }
  });
  it('leaves out business details nobody has entered', () => {
    expect(businessDetails({}).map(([label]) => label)).toEqual(['Business']);
  });
  it('refuses a form without consent, in the browser and on the server', () => {
    for (const consent of [undefined, '', false, 'no'])
      expect(leadSchema.safeParse({ ...lead, consent }).success).toBe(false);
    expect(leadSchema.safeParse({ ...lead, consent: 'yes' }).success).toBe(true);
    const application = {
      name: 'Asha',
      email: 'asha@example.com',
      job_id: 'general',
      introduction: 'I test web applications and write reports.',
    };
    expect(applicationSchema.safeParse(application).success).toBe(false);
    expect(applicationSchema.safeParse({ ...application, consent: 'yes' }).success).toBe(true);
  });
  it('does not keep answers the form no longer asks for', () => {
    const parsed = leadSchema.parse({ ...lead, consent: 'yes', phone: '1', role: 'CTO' });
    expect(Object.keys(parsed).sort()).not.toEqual(expect.arrayContaining(['phone']));
    expect(parsed).not.toHaveProperty('role');
  });
  it('counts only an exact yes as consent to statistics', () => {
    expect(choiceFrom('a=1; xa-consent=yes')).toBe('yes');
    expect(choiceFrom('xa-consent=no')).toBe('no');
    for (const c of ['', 'xa-consent=maybe', 'not-xa-consent=yes', 'xa-consent=yesterday'])
      expect(choiceFrom(c)).toBe('');
  });
});
