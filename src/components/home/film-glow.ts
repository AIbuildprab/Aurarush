/**
 * The colour and the beat of the AuraRush film, as a function of playback time.
 * brand-film.tsx reads this on every frame, so the glow and border around the video change colour with the
 * film and pulse with its music, like RGB lighting synced to a track.
 *
 * Both tables describe /public/film/aurarush-film.mp4. If the film or its soundtrack is replaced, regenerate them.
 *
 * Flashing: the big pulses follow only the film's 11 main hits, never more than three in any second, and the
 * smaller beats are a quiet ripple. brand-film.tsx turns the whole effect off for prefers-reduced-motion.
 */

type Rgb = readonly [number, number, number];

// The film's accent colour: card 1 magenta to purple, card 2 crimson to orange, card 3 yellow to green to blue.
// On the end card it flashes lilac, then travels round the logo's twelve petal colours.
const PETALS = [
  '#e0264c', '#ec4a3a', '#f27a2e', '#f5a21f', '#f6c71f', '#a9cc3c',
  '#52ae4d', '#3f9fb8', '#3a82c8', '#7e57ae', '#a63a8f', '#c0408a',
];
const END_FLASH = '#c777d6';
const COLOUR_KEYS: ReadonlyArray<readonly [number, string]> = [
  [0, '#c0408a'], [2.83, '#7e57ae'],
  [2.84, '#e0264c'], [5.49, '#f27a2e'],
  [5.5, '#f6c71f'], [6.76, '#52ae4d'], [8.03, '#3a82c8'],
  [9.12, '#3a82c8'], [9.13, END_FLASH], [9.9, END_FLASH],
  ...PETALS.map((c, i) => [10.1 + i * 0.4, c] as const),
];

// Onsets detected in the film's soundtrack: [seconds, strength 0 to 1].
const BEATS: ReadonlyArray<readonly [number, number]> = [
  [0.69, 0.45], [0.95, 0.29], [1.16, 0.37], [1.29, 0.38], [1.4, 0.38], [1.47, 0.31], [1.58, 0.46], [1.73, 1],
  [1.81, 0.78], [1.94, 0.51], [2.03, 0.28], [2.1, 0.48], [2.22, 0.57], [2.3, 0.26], [2.37, 0.62], [2.46, 0.35],
  [2.56, 0.38], [2.84, 1], [2.93, 0.43], [3.02, 0.67], [3.09, 0.42], [3.26, 0.63], [3.38, 0.47], [3.44, 0.55],
  [3.49, 0.79], [3.55, 0.5], [3.6, 0.56], [3.67, 0.8], [3.79, 0.32], [3.92, 1], [4.02, 0.58], [4.1, 1],
  [4.23, 1], [4.4, 0.81], [4.55, 0.53], [4.73, 1], [4.86, 1], [4.97, 0.67], [5.04, 0.67], [5.18, 1],
  [5.37, 0.83], [5.5, 1], [5.67, 0.36], [5.76, 0.42], [5.81, 0.73], [5.85, 0.48], [5.98, 0.94], [6.02, 0.64],
  [6.13, 0.89], [6.23, 0.47], [6.29, 0.27], [6.44, 1], [6.55, 0.36], [6.63, 0.89], [6.76, 1], [6.89, 0.49],
  [6.93, 0.53], [7.03, 0.75], [7.08, 0.27], [7.13, 0.72], [7.22, 0.69], [7.31, 0.41], [7.39, 0.66], [7.53, 0.73],
  [7.6, 0.39], [7.69, 0.27], [7.8, 0.57], [7.96, 0.27], [8.03, 1], [8.65, 0.74], [8.88, 0.41], [8.95, 0.42],
  [9.04, 0.59], [9.13, 1], [9.23, 0.91], [9.27, 0.75], [9.35, 0.5], [9.44, 1], [9.56, 0.72], [9.69, 0.51],
  [9.83, 0.35], [9.9, 1], [9.99, 0.68], [10.08, 0.34], [10.17, 0.3], [10.6, 0.29],
];

// The film's big hits: card changes and the logo landing. Each of these gets a full pulse.
const HITS = new Set([1.73, 2.84, 3.92, 4.23, 4.86, 5.5, 6.76, 8.03, 9.13, 9.44, 9.9]);
const RIPPLE = 0.4; // how strongly the smaller beats register, against a full hit

const rgbOf = (hex: string): Rgb => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];
const KEYS = COLOUR_KEYS.map(([t, hex]) => [t, rgbOf(hex)] as const);
const mix = (a: number, b: number, p: number) => Math.round(a + (b - a) * p);

function colourAt(t: number): Rgb {
  if (t <= KEYS[0][0]) return KEYS[0][1];
  for (let i = 0; i < KEYS.length - 1; i++) {
    const [ta, a] = KEYS[i];
    const [tb, b] = KEYS[i + 1];
    if (t <= tb) {
      const p = (t - ta) / (tb - ta);
      return [mix(a[0], b[0], p), mix(a[1], b[1], p), mix(a[2], b[2], p)];
    }
  }
  return KEYS[KEYS.length - 1][1];
}

/** 0 to 1: how hard the music is hitting right now. Jumps on a beat, then falls away. */
function beatAt(t: number): number {
  let strength = 0;
  for (const [time, s] of BEATS) {
    if (t < time) break; // BEATS is in time order
    const age = t - time;
    if (age > 1.2) continue;
    strength = Math.max(
      strength,
      HITS.has(time) ? s * Math.exp(-age / 0.2) : RIPPLE * s * Math.exp(-age / 0.12),
    );
  }
  return strength;
}

export type FilmGlow = {
  /** "r g b", for rgb(var(--film-rgb) / alpha) */
  rgb: string;
  /** 0 to 1 */
  power: number;
  /** 0 to 1: a small scale kick on each beat */
  lift: number;
};

/** Glow for a moment in the film. Pass withBeat=false for a paused video, which should rest rather than hold a flash. */
export function filmGlowAt(t: number, withBeat = true): FilmGlow {
  const [r, g, b] = colourAt(t);
  const beat = withBeat ? beatAt(t) : 0;
  const base = t >= 9.13 ? 0.46 : 0.3;
  return { rgb: `${r} ${g} ${b}`, power: Math.min(1, base + 0.55 * beat), lift: beat };
}
