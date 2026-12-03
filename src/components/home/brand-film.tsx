'use client';

import { useEffect, useRef } from 'react';
import { filmGlowAt } from './film-glow';

/**
 * The 15-second AuraRush film, cut twice from the same animation: 4:5 for phones, where a 16:9 picture would
 * be a thin strip, and 16:9 from the sm breakpoint up. CSS shows one and hides the other. Neither loads anything
 * until the visitor presses play (preload="none"), and neither autoplays.
 *
 * While it plays, the glow and border around the video take the film's colour and pulse with its music
 * (see film-glow.ts). Both cuts share one timeline, so one effect drives whichever is showing. The effect is
 * skipped for visitors who prefer reduced motion.
 */
export function BrandFilm() {
  const stage = useRef<HTMLDivElement>(null);
  const tall = useRef<HTMLVideoElement>(null);
  const wide = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const stageEl = stage.current;
    const cuts = [tall.current, wide.current].filter((v): v is HTMLVideoElement => v !== null);
    if (!stageEl || cuts.length === 0) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const wideLayout = window.matchMedia('(min-width: 40rem)'); // Tailwind's sm: where the 16:9 cut takes over
    const isShown = (v: HTMLVideoElement) => v.offsetParent !== null; // display: none has no offsetParent
    const inFullscreen = (v: HTMLVideoElement) =>
      document.fullscreenElement === v ||
      (v as HTMLVideoElement & { webkitDisplayingFullscreen?: boolean }).webkitDisplayingFullscreen === true;

    let watched: HTMLVideoElement | null = cuts.find(isShown) ?? null; // the cut the glow follows
    let frame = 0;
    let last = '';

    const paint = (withBeat: boolean) => {
      if (!watched) return;
      const glow = filmGlowAt(watched.currentTime, withBeat);
      const power = glow.power.toFixed(3);
      const lift = glow.lift.toFixed(3);
      const key = `${glow.rgb}|${power}|${lift}`;
      if (key === last) return;
      last = key;
      stageEl.style.setProperty('--film-rgb', glow.rgb);
      stageEl.style.setProperty('--film-power', power);
      stageEl.style.setProperty('--film-lift', lift);
    };
    const loop = () => {
      paint(true);
      frame = requestAnimationFrame(loop);
    };
    const onPlay = (e: Event) => {
      watched = e.currentTarget as HTMLVideoElement;
      cancelAnimationFrame(frame);
      if (!reduced.matches) frame = requestAnimationFrame(loop);
    };
    const onRest = (e: Event) => {
      if (e.currentTarget !== watched) return; // the cut that was just hidden and paused
      cancelAnimationFrame(frame);
      if (!reduced.matches) paint(false);
    };
    const onSeeked = (e: Event) => {
      if ((e.currentTarget as HTMLVideoElement).paused) onRest(e);
    };
    // Turning a phone, or resizing the window, swaps which cut is showing. Stop the one that just went out of
    // sight, so it is not left playing unseen, and let the glow follow the one now showing. Not while a cut
    // is fullscreen: rotating inside the fullscreen player must not stop the film.
    const onLayoutChange = () => {
      if (cuts.some(inFullscreen)) return;
      cuts.forEach((v) => v.pause());
      watched = cuts.find(isShown) ?? null;
      cancelAnimationFrame(frame);
      if (!reduced.matches) paint(false);
    };

    for (const v of cuts) {
      v.addEventListener('play', onPlay);
      v.addEventListener('pause', onRest);
      v.addEventListener('ended', onRest);
      v.addEventListener('seeked', onSeeked);
    }
    wideLayout.addEventListener('change', onLayoutChange);
    return () => {
      cancelAnimationFrame(frame);
      for (const v of cuts) {
        v.removeEventListener('play', onPlay);
        v.removeEventListener('pause', onRest);
        v.removeEventListener('ended', onRest);
        v.removeEventListener('seeked', onSeeked);
      }
      wideLayout.removeEventListener('change', onLayoutChange);
    };
  }, []);

  const label = 'AuraRush film: get found, get chosen, get paid';
  const fallback = 'Your browser cannot play this video. The film says: get found, get chosen, get paid, with AuraRush.';

  return (
    <figure className="mx-auto w-full max-w-4xl">
      <div ref={stage} className="film-stage">
        <div className="film-glow" aria-hidden="true" />
        <div className="film-glow-edge" aria-hidden="true" />
        <div className="film-border relative overflow-hidden rounded-2xl border bg-black">
          {/* Phones: 4:5, tall enough to use the screen. Kept under 85% of the screen height so it never overflows it. */}
          <video
            ref={tall}
            className="aspect-[4/5] max-h-[85svh] w-full sm:hidden"
            controls
            playsInline
            preload="none"
            poster="/film/aurarush-film-mobile-poster.jpg"
            aria-label={label}
          >
            <source src="/film/aurarush-film-mobile.mp4" type="video/mp4" />
            {fallback}
          </video>
          {/* Tablets and up: 16:9 */}
          <video
            ref={wide}
            className="hidden aspect-video w-full sm:block"
            controls
            playsInline
            preload="none"
            poster="/film/aurarush-film-poster.jpg"
            aria-label={label}
          >
            <source src="/film/aurarush-film.mp4" type="video/mp4" />
            {fallback}
          </video>
        </div>
      </div>
      <figcaption className="mt-4 text-center text-muted">
        Get found. Get chosen. Get paid. 15 seconds, with sound.
      </figcaption>
    </figure>
  );
}
