import { describe, expect, it } from 'vitest';
import { guideField } from '../src/lib/admin-ui';
import { modules } from '../src/lib/modules';
import { youtubeId } from '../src/lib/youtube';

describe('YouTube links', () => {
  it('reads the id from every kind of video link', () => {
    for (const link of [
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10s',
      'https://m.youtube.com/watch?v=dQw4w9WgXcQ',
      'https://youtu.be/dQw4w9WgXcQ?si=abc',
      'https://www.youtube.com/shorts/dQw4w9WgXcQ',
      'https://www.youtube.com/live/dQw4w9WgXcQ',
      'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ',
    ])
      expect(youtubeId(link), link).toBe('dQw4w9WgXcQ');
  });
  it('refuses anything else', () => {
    for (const link of [
      '',
      null,
      'dQw4w9WgXcQ',
      'javascript:alert(1)',
      'https://www.youtube.com/@xarmoured',
      'https://youtube.com.example.com/watch?v=dQw4w9WgXcQ',
      'https://youtu.be/dQw4w9WgXcQ"onload',
    ])
      expect(youtubeId(link), String(link)).toBeNull();
  });
  it('is offered in the admin on the Protocol page only', () => {
    const field = modules.pages.fields.find((f) => f.key === 'video_url')!;
    expect(guideField('pages', field, 'protocol', true)).not.toBeNull();
    expect(guideField('pages', field, 'about', true)).toBeNull();
    expect(guideField('pages', field, 'home', true)).toBeNull();
  });
});
