/**
 * The site's colours, and the colour maths behind the scroll morph.
 * `globals.css` repeats the colours as `--color-*` tokens for Tailwind;
 * `tests/palette.test.mjs` fails if the two drift apart.
 */

import type { CSSProperties } from "react";

export const INK = "#1e1512";
export const LIGHT = "#fffdf8";

/** To try another palette, change the values here and in the `@theme` block of globals.css. */
export const COLORS = {
  paper: "#ffffff",
  cream: "#f6eee1",
  sun: "#e9a23b",
  accent: "#b23a25",
  rose: "#f2b8a8",
  plum: "#3b1d33",
  leaf: "#c5d4a0",
} as const;

/** Background of each category panel on the landing page, in order, then repeating. */
export const CATEGORY_BANDS: string[] = [COLORS.sun, COLORS.accent, COLORS.rose, COLORS.plum, COLORS.leaf];

/* ---------- Reading and comparing colours ---------- */

type Triple = [number, number, number];

/** `#rrggbb` to linear-light red, green and blue (0 to 1), or null if it is not a hex colour. */
function toLinearRgb(hex: string): Triple | null {
  const match = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex.trim());
  if (!match) return null;

  return match.slice(1).map((pair) => {
    const channel = parseInt(pair, 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  }) as Triple;
}

/** WCAG contrast ratio between two `#rrggbb` colours, from 1 (same) to 21. */
export function contrastRatio(a: string, b: string): number {
  const luminance = (hex: string) => {
    const rgb = toLinearRgb(hex);
    return rgb ? 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2] : 1;
  };
  const first = luminance(a);
  const second = luminance(b);
  const [lighter, darker] = first >= second ? [first, second] : [second, first];
  return (lighter + 0.05) / (darker + 0.05);
}

/** The text colour that reads best on `background`: dark, or light on deep colours. */
export function readableInk(background: string): string {
  if (!toLinearRgb(background)) return INK;
  return contrastRatio(background, LIGHT) > contrastRatio(background, INK) ? LIGHT : INK;
}

/** How close to the dark/light crossover the text starts to dissolve. Larger makes the dissolve last longer. */
const DISSOLVE_WIDTH = 0.6;

/** The faintest the text gets, so it never vanishes completely if the scroll stops mid-blend. */
const DISSOLVE_FLOOR = 0.1;

/** The widest the text's soft halo gets, in pixels. */
const DISSOLVE_BLUR = 14;

/**
 * Text colour for the scroll morph. On a section's own colour this is plain
 * dark or light text. While the background blends from a light colour to a
 * deep one (or back), there is a point where dark and light text read equally
 * badly. Rather than flipping there, the text dissolves: it thins out and
 * spreads into a soft halo as that point approaches, then gathers again in the
 * other colour on the far side.
 *
 * `color` goes on `color`, `blur` (pixels) on a `text-shadow` in the same colour.
 */
export function dissolveInk(background: string): { color: string; blur: number } {
  const dark = "30 21 18";
  const light = "255 253 248";
  if (!toLinearRgb(background)) return { color: `rgb(${dark} / 1)`, blur: 0 };

  // Above zero light text reads better, below zero dark text does; zero is the crossover.
  const lean = Math.log(contrastRatio(background, LIGHT) / contrastRatio(background, INK));
  const distance = Math.min(1, Math.abs(lean) / DISSOLVE_WIDTH);
  const solid = distance * distance * (3 - 2 * distance);

  const alpha = Math.round((DISSOLVE_FLOOR + (1 - DISSOLVE_FLOOR) * solid) * 1000) / 1000;
  const blur = Math.round((1 - solid) * DISSOLVE_BLUR * 10) / 10;
  return { color: `rgb(${lean > 0 ? light : dark} / ${alpha})`, blur };
}

/* ---------- Blending ----------
 * Colours are blended in OKLab, a space built so that the midpoint of two
 * colours looks like a midpoint. Blending the raw red, green and blue numbers
 * instead gives dull, greyish in-between colours.
 */

export type Oklab = Triple;

export function toOklab(hex: string): Oklab | null {
  const rgb = toLinearRgb(hex);
  if (!rgb) return null;
  const [r, g, b] = rgb;

  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

export function fromOklab([lightness, a, b]: Oklab): string {
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;

  const linear: Triple = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];

  return (
    "#" +
    linear
      .map((value) => {
        const channel = Math.min(1, Math.max(0, value));
        const encoded = channel <= 0.0031308 ? channel * 12.92 : 1.055 * channel ** (1 / 2.4) - 0.055;
        return Math.round(encoded * 255)
          .toString(16)
          .padStart(2, "0");
      })
      .join("")
  );
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export function mixOklab(from: Oklab, to: Oklab, amount: number): Oklab {
  return [
    from[0] + (to[0] - from[0]) * amount,
    from[1] + (to[1] - from[1]) * amount,
    from[2] + (to[2] - from[2]) * amount,
  ];
}

/** Blend two `#rrggbb` colours. `amount` 0 gives `a`, 1 gives `b`. */
export function mixColors(a: string, b: string, amount: number): string {
  const from = toOklab(a);
  const to = toOklab(b);
  if (!from) return to ? b : a;
  if (!to) return a;

  const t = clamp01(amount);
  if (t === 0) return a;
  if (t === 1) return b;
  return fromOklab(mixOklab(from, to, t));
}

/* ---------- Scroll morph ---------- */

/** How much scrolling one blend takes, as a share of the screen height. Larger is slower. */
export const MORPH_ZONE = 1;

export type MorphStop = {
  /** Where the section's top edge is in the viewport, in pixels (negative once scrolled past). */
  top: number;
  color: string;
};

/**
 * The page colour for the current scroll position. A section's colour blends
 * in while its top edge travels through the blend zone, which is centred on
 * the middle of the screen: with the default zone that is from the moment the
 * section appears at the bottom of the screen until its top reaches the top.
 */
export function morphColor(stops: MorphStop[], viewportHeight: number, zone = MORPH_ZONE): string {
  if (stops.length === 0) return "";

  const span = Math.max(1, viewportHeight * zone);
  let settled = stops[0].color;
  let blend = toOklab(settled);
  let blended = false;

  for (const stop of stops.slice(1)) {
    const next = toOklab(stop.color);
    if (!next) continue;

    const travelled = clamp01((viewportHeight / 2 - stop.top + span / 2) / span);
    if (travelled === 0) continue;
    if (travelled === 1 || !blend) {
      settled = stop.color;
      blend = next;
      blended = false;
      continue;
    }

    // Ease in and out, so the colour does not start or stop changing abruptly.
    const eased = travelled * travelled * (3 - 2 * travelled);
    blend = mixOklab(blend, next, eased);
    blended = true;
  }

  return blended && blend ? fromOklab(blend) : settled;
}

/**
 * Props for a section that takes part in the scroll colour morph (see
 * `ColorMorph`). Without scripts the section simply shows its own colour.
 */
export function morphSection(background: string) {
  const ink = readableInk(background);
  return {
    "data-morph-bg": background,
    "data-morph-ink": ink,
    style: { "--band": background, "--band-ink": ink } as CSSProperties,
  };
}
