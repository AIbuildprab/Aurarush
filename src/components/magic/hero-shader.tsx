"use client";

import { MeshGradient } from "@paper-design/shaders-react";

/** The WebGL gradient behind the home hero. Loaded on its own so phones never download it. */
export default function HeroShader({ colours, reduced }: { colours: string[]; reduced: boolean }) {
  return (
    <MeshGradient
      colors={colours}
      distortion={0.9}
      swirl={0.25}
      grainMixer={0.1}
      grainOverlay={0.06}
      speed={reduced ? 0 : 0.35}
      className="absolute inset-0 size-full opacity-90"
      style={{ width: "100%", height: "100%" }}
    />
  );
}
