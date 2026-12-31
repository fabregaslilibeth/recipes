/**
 * Break a title into one or two display lines. Titles up to `maxLine`
 * characters stay whole; longer ones split at the word gap that keeps the
 * longer line shortest, with the longer line first on a tie.
 */
export function splitTitle(title: string, maxLine = 14): string[] {
  const clean = title.trim().replace(/\s+/g, " ");
  const words = clean.split(" ");
  if (clean.length <= maxLine || words.length < 2) return [clean];

  let best = [clean];
  let bestLength = Infinity;
  for (let i = 1; i < words.length; i++) {
    const first = words.slice(0, i).join(" ");
    const second = words.slice(i).join(" ");
    const longest = Math.max(first.length, second.length);
    if (longest < bestLength || (longest === bestLength && first.length >= second.length)) {
      best = [first, second];
      bestLength = longest;
    }
  }
  return best;
}

/**
 * How far each letter of a line sinks, from 0 at both ends to 1 in the
 * middle, so a line of text sags like the inside of a bowl.
 */
export function dipOffsets(count: number): number[] {
  if (count <= 0) return [];
  if (count === 1) return [0];
  return Array.from({ length: count }, (_, i) =>
    Number(Math.sin((Math.PI * i) / (count - 1)).toFixed(3)),
  );
}
