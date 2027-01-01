import 'server-only';
import { KEEP_MONTHS } from './consent';
import { isDemo, privileged } from './server';

/** Erases submissions past their retention period (migration 009). Runs after a form is sent and when
 * the admin dashboard opens, so it needs no scheduler. Never fails the request that started it. */
export async function purgeExpired() {
  if (isDemo) return;
  try {
    const db = privileged();
    const { data, error } = await db.rpc('purge_expired_submissions', { p_months: KEEP_MONTHS });
    if (error) throw error;
    const files = (data as string[] | null) ?? [];
    if (files.length) {
      const removed = await db.storage.from('private-applications').remove(files);
      if (removed.error) throw removed.error;
    }
  } catch (e) {
    console.error('Retention clean-up failed', e);
  }
}
