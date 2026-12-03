"use client";

import { useEffect, useRef } from "react";

/** A slide stays on screen this long after its clip ends: the 0.8 s fade-out, plus a little. */
const FADE_OUT = 0.9;

type Connection = { saveData?: boolean; effectiveType?: string };

/**
 * A recorded scroll through a client's live site, laid over the still in one hero-phone slide.
 *
 * The slide's own CSS animation stays in charge of timing; this only follows it. The clip starts as the slide
 * fades in, catches up if it arrives late, and goes back to its first frame once the slide is out of sight.
 * Clips download one turn ahead of when they are needed, and not at all on reduced motion or a data saver,
 * so whenever a clip can't play, the still underneath is what people see.
 *
 * `startsAt` is when this slide's first turn begins, in seconds after the page loads; `seconds` is how long
 * each slide stays on screen (the clip is cut to that length).
 */
export function PhoneVideo({ src, startsAt, seconds }: { src: string; startsAt: number; seconds: number }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    const slide = video?.closest<HTMLElement>(".phone-slide");
    if (!video || !slide || typeof slide.getAnimations !== "function") return;

    const connection = (navigator as Navigator & { connection?: Connection }).connection;
    const saving = connection?.saveData || /(^|-)2g$/.test(connection?.effectiveType ?? "");
    if (saving || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let requested = false;
    let seeked = false;
    let onScreen = true;
    let timer: number | undefined;
    let loader: number | undefined;

    /** Seconds into this slide's turn (0 as it starts), and the length of the whole cycle. */
    const clock = () => {
      const animation = slide.getAnimations().find((item) => (item as CSSAnimation).animationName === "phone-fade");
      const timing = animation?.effect?.getComputedTiming();
      if (!animation || !timing || animation.currentTime === null) return null;
      const cycle = Number(timing.duration) / 1000;
      if (!(cycle > 0)) return null;
      const sinceStart = (Number(animation.currentTime) - Number(timing.delay ?? 0)) / 1000; // negative while it waits for its first turn
      return { cycle, turn: ((sinceStart % cycle) + cycle) % cycle };
    };

    const sync = () => {
      window.clearTimeout(timer);
      const time = requested ? clock() : null;
      if (!time) return;
      const { cycle, turn } = time;
      const turnEnds = seconds + FADE_OUT;
      let wake: number;

      if (turn >= turnEnds) {
        // Not this slide's turn: wait on the first frame, which is also the still.
        video.pause();
        if (video.currentTime > 0.05) video.currentTime = 0;
        seeked = false;
        wake = cycle - turn;
      } else {
        const length = Math.min(Number.isFinite(video.duration) ? video.duration : seconds, seconds);
        if (!onScreen || document.hidden || turn >= length) {
          video.pause(); // nobody is looking, or the clip is over and holds its last frame while the slide fades
        } else {
          // Seeking stalls phones, so only correct a big drift, and once per turn.
          if (Math.abs(video.currentTime - turn) > 0.6 && !seeked) {
            seeked = true;
            video.currentTime = turn;
          }
          if (video.paused) video.play().catch(() => {});
        }
        wake = turnEnds - turn;
      }
      timer = window.setTimeout(sync, wake * 1000 + 30);
    };

    const load = () => {
      requested = true;
      video.defaultMuted = true;
      video.muted = true;
      video.preload = "auto";
      // Phones get a smaller clip with a keyframe every half second.
      video.src = matchMedia("(max-width: 639px)").matches ? src.replace(/\.mp4$/, "-m.mp4") : src;
      video.load();
    };
    const ready = () => {
      video.dataset.ready = "true";
      sync();
    };
    const failed = () => {
      window.clearTimeout(timer);
      delete video.dataset.ready;
    };
    const begin = () => {
      loader = window.setTimeout(load, Math.max(0, startsAt - seconds * 1.5) * 1000 + 400);
    };

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    }, { rootMargin: "80px" });
    observer.observe(video);

    video.addEventListener("canplaythrough", ready);
    video.addEventListener("playing", sync);
    video.addEventListener("error", failed);
    document.addEventListener("visibilitychange", sync);
    if (document.readyState === "complete") begin();
    else window.addEventListener("load", begin, { once: true });

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(loader);
      window.removeEventListener("load", begin);
      document.removeEventListener("visibilitychange", sync);
      video.removeEventListener("canplaythrough", ready);
      video.removeEventListener("playing", sync);
      video.removeEventListener("error", failed);
      observer.disconnect();
      if (requested) {
        video.pause();
        video.removeAttribute("src");
        video.load();
      }
      delete video.dataset.ready;
    };
  }, [src, startsAt, seconds]);

  return (
    <video
      ref={ref}
      className="absolute inset-0 size-full object-cover object-top opacity-0 transition-opacity duration-300 data-[ready]:opacity-100 motion-reduce:hidden"
      muted
      playsInline
      preload="none"
      aria-hidden="true"
      tabIndex={-1}
      disablePictureInPicture
      disableRemotePlayback
    />
  );
}
