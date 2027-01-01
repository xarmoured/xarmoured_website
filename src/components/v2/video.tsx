'use client';
// v2 Video: a YouTube video that loads only once it is played. Until then the visitor's browser
// asks YouTube for nothing: the still is fetched and served by this site (next/image). The player
// comes from youtube-nocookie.com, the one video host the CSP allows (src/proxy.ts).
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';

export function Video({ id, title }: { id: string; title: string }) {
  const [playing, setPlaying] = useState(false);
  // YouTube has the large still only for HD uploads; the smaller one always exists.
  const [still, setStill] = useState('maxresdefault');
  return (
    <>
      <div className="v2-video">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
            title={title}
            allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            ref={(frame) => frame?.focus()}
          />
        ) : (
          <button
            type="button"
            aria-label={`Play video: ${title}`}
            aria-describedby={`video-note-${id}`}
            onClick={() => setPlaying(true)}
          >
            <Image
              src={`https://i.ytimg.com/vi/${id}/${still}.jpg`}
              alt={`Preview of the video: ${title}`}
              fill
              sizes="(max-width: 1039px) 92vw, 1240px"
              onError={() => setStill('hqdefault')}
            />
            <span className="v2-video-play" aria-hidden="true">
              Play video
            </span>
          </button>
        )}
      </div>
      {!playing && (
        <p className="v2-video-note" id={`video-note-${id}`}>
          Pressing play loads the video from YouTube, run by Google, which may store data on your
          device. <Link href="/cookies#videos">About videos and cookies</Link>
        </p>
      )}
    </>
  );
}
