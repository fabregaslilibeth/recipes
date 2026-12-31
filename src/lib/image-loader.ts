"use client";

type LoaderInput = { src: string; width: number; quality?: number };

/** The only widths Wikimedia serves. */
const WIKIMEDIA_WIDTHS = [250, 330, 500, 960, 1280, 1920];
const WIKIMEDIA_THUMB = /^(https:\/\/(?:thumb|upload)\.wikimedia\.org\/.+\/thumb\/.+\/)(\d+)(px-[^/?]+)/;

/**
 * Unsplash resizes on its own CDN, so ask it for the exact width.
 * Wikimedia thumbnails come in fixed widths, never wider than the stored link.
 * Any other host is used as it is.
 */
export default function imageLoader({ src, width, quality }: LoaderInput): string {
  // Files in /public are served as they are; the width only keeps each size's URL distinct.
  if (src.startsWith("/")) return `${src}?w=${width}`;
  const wikimedia = WIKIMEDIA_THUMB.exec(src);
  if (wikimedia) {
    const [, path, stored, file] = wikimedia;
    const fitting = WIKIMEDIA_WIDTHS.find((step) => step >= width) ?? Infinity;
    return `${path}${Math.min(fitting, Number(stored))}${file}`;
  }
  if (!src.startsWith("https://images.unsplash.com/")) return src;

  const url = new URL(src);
  url.searchParams.set("auto", "format");
  url.searchParams.set("fit", "crop");
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", String(quality ?? 70));
  return url.toString();
}
