"use client";

import { useEffect, useRef } from "react";
import { dissolveInk, fromOklab, mixOklab, morphColor, toOklab, type Oklab } from "@/lib/palette";

/** How quickly the colour on screen catches up with where the scroll says it should be. Larger is lazier. */
const GLIDE_MS = 320;

/** Colours closer than this (in OKLab units) look identical, so the animation can stop. */
const SETTLED = 0.0015;

/**
 * Scroll colour morph. Wrap a run of sections that carry `morphSection()`
 * props. Once this mounts, the sections give up their own backgrounds and one
 * colour is painted behind all of them (and behind the site header).
 *
 * That colour follows the scroll: as the next section rises up the screen, the
 * page blends from the current section's colour into the next one's, and it
 * blends back if you scroll up. On top of that the colour glides rather than
 * jumps, so a quick flick of the wheel still gives a smooth change.
 *
 * Text is dark or light, whichever reads better on the current blend. Where a
 * blend crosses from one to the other the text dissolves and re-forms instead
 * of flipping (see `dissolveInk`).
 * Without scripts, or with reduced motion, each section keeps its own colour.
 */
export default function ColorMorph({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const sections = Array.from(root.querySelectorAll<HTMLElement>("[data-morph-bg]"));
    if (sections.length === 0) return;

    // Set on <html> so the fixed site header can use the same colours.
    const page = document.documentElement.style;
    let shown: Oklab | null = null;
    let frame = 0;
    let previous = 0;

    const paint = (color: Oklab) => {
      const hex = fromOklab(color);
      const ink = dissolveInk(hex);
      page.setProperty("--page-bg", hex);
      page.setProperty("--page-ink", ink.color);
      page.setProperty("--ink-blur", `${ink.blur}px`);
    };

    const tick = (now: number) => {
      frame = 0;

      const stops = sections.map((section) => ({
        top: section.getBoundingClientRect().top,
        color: section.dataset.morphBg ?? "",
      }));
      const target = toOklab(morphColor(stops, window.innerHeight));
      if (!target) return;

      // Move part of the way towards the target, by an amount that depends on
      // the time since the last frame, so the glide is the same at any frame rate.
      const elapsed = previous ? Math.min(now - previous, 100) : 16;
      previous = now;
      const next: Oklab = shown ? mixOklab(shown, target, 1 - Math.exp(-elapsed / GLIDE_MS)) : target;
      const distance = Math.hypot(next[0] - target[0], next[1] - target[1], next[2] - target[2]);

      if (distance < SETTLED) {
        shown = target;
        previous = 0;
        paint(target);
        return;
      }

      shown = next;
      paint(next);
      frame = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    root.dataset.morph = "on";
    wake();
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);

    return () => {
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
      cancelAnimationFrame(frame);
      delete root.dataset.morph;
      page.removeProperty("--page-bg");
      page.removeProperty("--page-ink");
      page.removeProperty("--ink-blur");
    };
  }, []);

  return (
    <div ref={ref} className="morph">
      {children}
    </div>
  );
}
