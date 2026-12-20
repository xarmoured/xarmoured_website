'use client';
// v2 Shot: a product screenshot that leans toward the pointer (interactions.tsx sets --tx / --ty)
// and opens full size in a native <dialog>. The button stays unclipped so its focus ring shows;
// the cut corner is on the frame inside it. The large image loads only once it is opened.
import Image from 'next/image';
import { useRef, useState } from 'react';
import type { ShotImage } from './protocol-shots';

export function Shot({
  image,
  caption,
  sizes = '(max-width: 1039px) 92vw, 1240px',
  eager = false,
  className,
}: {
  image: ShotImage;
  caption?: string;
  sizes?: string;
  /** For a shot in the first screen. */
  eager?: boolean;
  className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(false);
  return (
    <figure className={className ? `v2-shot ${className}` : 'v2-shot'} data-tilt>
      <button
        type="button"
        className="v2-shot-open"
        onClick={() => {
          setOpened(true);
          dialog.current?.showModal();
        }}
      >
        <span className="v2-shot-frame">
          <Image
            src={image.src}
            width={image.width}
            height={image.height}
            alt={image.alt}
            sizes={sizes}
            loading={eager ? 'eager' : 'lazy'}
          />
        </span>
        <span className="v2-shot-hint">Enlarge</span>
      </button>
      {caption && <figcaption>{caption}</figcaption>}
      <dialog
        ref={dialog}
        className="v2-shot-dialog"
        aria-label="Enlarged screenshot"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <form method="dialog">
          <button className="v2-shot-close">Close</button>
        </form>
        {/* Focusable so the keyboard can scroll it on small screens. */}
        <div className="v2-shot-full" tabIndex={0} role="group" aria-label="Screenshot">
          {opened && (
            <Image
              src={image.src}
              width={image.width}
              height={image.height}
              alt={image.alt}
              sizes="(max-width: 1100px) 1100px, 94vw"
            />
          )}
        </div>
      </dialog>
    </figure>
  );
}
