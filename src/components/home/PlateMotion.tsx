"use client";

import { useEffect, useRef } from "react";

/**
 * Scroll motion for the category plates. Each `[data-plate-depth]` element
 * drifts vertically by up to its depth (px) and each `[data-plate-spin]`
 * element turns by up to its angle (degrees) while its panel travels through
 * the screen: at one extreme when the panel enters at the bottom, at the other
 * when it leaves at the top, and level when the panel is centred.
 *
 * The drift and the turn are on separate elements so the plate's shadow (on
 * the drifting element) stays put while the plate turns. Nothing moves with
 * reduced motion.
 */
export default function PlateMotion({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const panels = Array.from(root.querySelectorAll<HTMLElement>(".cat-panel")).map((panel) => ({
      panel,
      movers: Array.from(panel.querySelectorAll<HTMLElement>("[data-plate-depth]")),
      spinners: Array.from(panel.querySelectorAll<HTMLElement>("[data-plate-spin]")),
    }));

    let frame = 0;
    const update = () => {
      frame = 0;
      const viewport = window.innerHeight;
      for (const { panel, movers, spinners } of panels) {
        const rect = panel.getBoundingClientRect();
        if (rect.bottom < -viewport || rect.top > viewport * 2) continue;

        // -0.5 as the panel enters at the bottom, 0 when centred, 0.5 as it leaves at the top.
        const progress = (viewport - rect.top) / (viewport + rect.height) - 0.5;
        const clamped = Math.max(-0.6, Math.min(0.6, progress));

        for (const mover of movers) {
          const depth = Number(mover.dataset.plateDepth) || 0;
          mover.style.setProperty("--py", `${(-clamped * depth).toFixed(1)}px`);
        }
        for (const spinner of spinners) {
          const spin = Number(spinner.dataset.plateSpin) || 0;
          spinner.style.setProperty("--spin", `${(clamped * spin).toFixed(2)}deg`);
        }
      }
    };

    const wake = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    return () => {
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
      cancelAnimationFrame(frame);
    };
  }, []);

  return <div ref={ref}>{children}</div>;
}
