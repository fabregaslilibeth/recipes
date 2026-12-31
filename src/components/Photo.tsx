import Image from "next/image";

type Props = {
  src: string;
  alt: string;
  /** Rendered width hints, e.g. "(min-width: 56rem) 30vw, 92vw". */
  sizes: string;
  /** For the one large photo at the top of a page. */
  preload?: boolean;
  /** For other photos that are on screen as the page opens. */
  eager?: boolean;
  className?: string;
};

/**
 * A photo that fills its parent, which must be positioned and have a size.
 * A missing or non-https source (possible in hand-edited Firestore documents)
 * shows a plain colour block instead of a broken image.
 */
export default function Photo({ src, alt, sizes, preload = false, eager = false, className = "" }: Props) {
  if (!src.startsWith("https://")) {
    return <div aria-hidden="true" className={`absolute inset-0 bg-cream ${className}`} />;
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      preload={preload}
      loading={eager && !preload ? "eager" : undefined}
      className={`object-cover ${className}`}
    />
  );
}
