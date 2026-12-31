"use client";

type LoaderInput = { src: string; width: number; quality?: number };

/**
 * Unsplash resizes on its own CDN, so ask it for the exact width.
 * Any other host is used as it is.
 */
export default function imageLoader({ src, width, quality }: LoaderInput): string {
  // Files in /public are served as they are; the width only keeps each size's URL distinct.
  if (src.startsWith("/")) return `${src}?w=${width}`;
  if (!src.startsWith("https://images.unsplash.com/")) return src;

  const url = new URL(src);
  url.searchParams.set("auto", "format");
  url.searchParams.set("fit", "crop");
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", String(quality ?? 70));
  return url.toString();
}
