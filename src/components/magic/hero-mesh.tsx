"use client";

/**
 * Animated mesh-gradient background in the logo colours.
 * Uses Paper Shaders (https://shaders.paper.design, Apache-2.0), a WebGL gradient generator.
 * A dark veil keeps the headline readable; under reduced motion the gradient is still.
 *
 * Phones (under 768px) and data-saver connections get a plain CSS gradient in the same colours instead.
 * The WebGL shader costs battery and frame time on a phone, and its code is only downloaded
 * when the screen is wide enough to show it.
 */
import dynamic from "next/dynamic";
import { useSyncExternalStore } from "react";

const LOGO_COLOURS = ["#3a82c0", "#6b4e9e", "#a23b8c", "#de2f4b", "#f08a2a", "#f5c518", "#5baa47", "#7fc8a9"];

const Shader = dynamic(() => import("./hero-shader"), { ssr: false });

type Connection = { saveData?: boolean };

function subscribe(callback: () => void) {
  const queries = [window.matchMedia("(prefers-reduced-motion: reduce)"), window.matchMedia("(min-width: 768px)")];
  queries.forEach((media) => media.addEventListener("change", callback));
  return () => queries.forEach((media) => media.removeEventListener("change", callback));
}

/** "reduced" and "shader" are separate flags, packed into one string so the snapshot compares by value. */
function snapshot() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wide = window.matchMedia("(min-width: 768px)").matches;
  const saving = (navigator as Navigator & { connection?: Connection }).connection?.saveData === true;
  return `${wide && !saving ? "shader" : "css"}|${reduced ? "reduced" : "motion"}`;
}

export function HeroMesh() {
  const state = useSyncExternalStore(subscribe, snapshot, () => "css|motion");
  const [mode, motion] = state.split("|");

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {mode === "shader" ? (
        <Shader colours={LOGO_COLOURS} reduced={motion === "reduced"} />
      ) : (
        <div
          className="absolute inset-0 opacity-60"
          style={{
            background:
              "radial-gradient(70% 45% at 85% 12%, rgba(222,47,75,0.75), transparent 70%), radial-gradient(60% 40% at 8% 30%, rgba(58,130,192,0.8), transparent 70%), radial-gradient(70% 40% at 70% 62%, rgba(162,59,140,0.7), transparent 70%), radial-gradient(60% 35% at 20% 90%, rgba(240,138,42,0.55), transparent 70%)",
          }}
        />
      )}
      {/* Veil: keeps the left (text) side calm and fades into the page below. */}
      <div className="absolute inset-0 bg-[linear-gradient(90deg,color-mix(in_srgb,var(--paper)_78%,transparent)_0%,color-mix(in_srgb,var(--paper)_45%,transparent)_45%,transparent_85%)] max-md:bg-[linear-gradient(180deg,color-mix(in_srgb,var(--paper)_35%,transparent),color-mix(in_srgb,var(--paper)_20%,transparent))]" />
      <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[var(--paper)] to-transparent" />
    </div>
  );
}
