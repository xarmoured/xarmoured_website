// v2 Button (docs/v2/02-components.md): the one primary action style. The orange octagon is
// painted on ::before so the element itself is never clipped and its focus outline stays visible.
// No secondary variant: a second action is a TextLink. No trailing arrow icon.
// Server component: analytics ride on `data-event`, read by the tracker's click listener.
import Link from 'next/link';
import type { ReactNode } from 'react';

/** Events the database allowlist accepts from buttons (supabase/migrations/007). */
export type ButtonEvent = 'booking_click';

type Common = { children: ReactNode; event?: ButtonEvent; className?: string };

export function Button(
  props:
    | (Common & { href: string })
    | (Common & { href?: undefined; type?: 'button' | 'submit'; disabled?: boolean })
) {
  const className = props.className ? `v2-button ${props.className}` : 'v2-button';
  if (props.href !== undefined)
    return (
      <Link href={props.href} className={className} data-event={props.event}>
        {props.children}
      </Link>
    );
  return (
    <button
      type={props.type ?? 'button'}
      disabled={props.disabled}
      className={className}
      data-event={props.event}
    >
      {props.children}
    </button>
  );
}
