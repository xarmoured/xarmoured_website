import { describe, expect, it } from 'vitest';
import { modules } from '../src/lib/modules';
import {
  dataToSave,
  daysUntil,
  editorData,
  guideField,
  internalSlug,
  tidyUrl,
  viewPath,
} from '../src/lib/admin-ui';
const field = (module: string, key: string) => modules[module].fields.find((f) => f.key === key)!;
const shown = (module: string, slug?: string, v2 = true) =>
  modules[module].fields.filter((f) => guideField(module, f, slug, v2)).map((f) => f.key);

describe('Saving from the admin', () => {
  it('changes nothing when a record is opened and saved', () => {
    for (const module of Object.keys(modules)) {
      const original = { custom: 'kept' };
      const opened = editorData(module, modules[module].fields, original);
      expect(dataToSave(module, opened, original), module).toEqual(original);
    }
  });
  it('shows an unset switch as the website treats it, and saves turning it off', () => {
    const opened = editorData('settings', modules.settings.fields, {});
    expect(opened.careers_enabled).toBe(true);
    expect(opened.labs_enabled).toBe(false);
    expect(opened.disclosure_policy_enabled).toBe(false);
    expect(dataToSave('settings', { ...opened, careers_enabled: false }, {})).toEqual({
      careers_enabled: false,
    });
    expect(dataToSave('settings', { ...opened, labs_enabled: true }, {})).toEqual({
      labs_enabled: true,
    });
  });
  it('can empty a value that was set before', () => {
    expect(dataToSave('settings', { facebook: '' }, { facebook: 'https://x.test' })).toEqual({
      facebook: '',
    });
  });
});
describe('What the admin shows', () => {
  it('offers homepage controls only on the homepage', () => {
    expect(shown('pages', 'home')).toContain('primary_label');
    expect(shown('pages', 'home')).not.toContain('show_careers');
    expect(shown('pages', 'about')).toEqual([
      'headline',
      'summary',
      'content',
      'seo_title',
      'seo_description',
      'og_image',
    ]);
  });
  it('hides fields only in the design that ignores them', () => {
    expect(shown('settings')).not.toContain('sales_cta');
    expect(shown('settings', undefined, false)).toContain('sales_cta');
  });
  it('never hides a field that is needed to publish', () => {
    expect(shown('services')).toEqual(
      expect.arrayContaining(['summary', 'description', 'testing_areas'])
    );
    expect(shown('research')).toContain('disclosure');
    expect(shown('case_studies')).toEqual(
      expect.arrayContaining(['visibility', 'scope', 'business_outcome'])
    );
  });
  it('uses plain labels', () => {
    expect(guideField('settings', field('settings', 'security_expires'))!.label).toBe(
      'security.txt expires on'
    );
  });
});
describe('Admin helpers', () => {
  it('completes pasted links and leaves everything else alone', () => {
    expect(tidyUrl(' facebook.com/xarmoured ')).toBe('https://facebook.com/xarmoured');
    for (const v of ['/services', 'https://a.test/x', 'javascript:alert(1)', 'hello', ''])
      expect(tidyUrl(v)).toBe(v);
  });
  it('builds valid internal names for any title', () => {
    for (const title of ['What is a pentest?', '日本語', 'a'.repeat(180)])
      expect(internalSlug(title, 'k3x9')).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  });
  it('links to where visitors see the record', () => {
    expect(viewPath('pages', 'home')).toBe('/');
    expect(viewPath('case_studies', 'x')).toBe('/case-studies/x');
    expect(viewPath('settings', 'site')).toBeUndefined();
  });
  it('counts the days until a date', () => {
    const now = Date.parse('2026-12-23T10:00:00Z');
    expect(daysUntil('2026-12-31', now)).toBe(8);
    expect(daysUntil('2026-12-22', now)).toBe(-1);
    expect(daysUntil('', now)).toBeUndefined();
  });
});
