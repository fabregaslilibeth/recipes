import type { CSSProperties } from "react";
import { dipOffsets } from "@/lib/title";

type Props = {
  /** One or two lines; see `splitTitle`. */
  lines: string[];
  as?: "h1" | "h2";
  className?: string;
};

/**
 * The site's signature heading: big uppercase letters that sink towards the
 * middle of each line. Screen readers get the plain title.
 */
export default function DipTitle({ lines, as: Tag = "h1", className = "" }: Props) {
  const longest = Math.max(6, ...lines.map((line) => line.length));

  return (
    <Tag
      aria-label={lines.join(" ")}
      className={`dip-title rise ${className}`}
      style={{ "--n": longest } as CSSProperties}
    >
      {lines.map((line, lineIndex) => {
        const characters = Array.from(line);
        const offsets = dipOffsets(characters.length);

        return (
          <span key={lineIndex} aria-hidden="true" className="dip-line">
            {characters.map((character, index) =>
              character === " " ? (
                <span key={index} className="dip-space" />
              ) : (
                <span
                  key={index}
                  className="dip-char"
                  style={{ "--d": offsets[index] } as CSSProperties}
                >
                  {character}
                </span>
              ),
            )}
          </span>
        );
      })}
    </Tag>
  );
}
