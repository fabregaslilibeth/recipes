/**
 * Settle with `promise`, or reject with "timed out" if it has not settled
 * within `ms`. Firestore Lite requests have no timeout of their own, so a
 * stalled connection would otherwise wait indefinitely.
 */
export function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("timed out")), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}
