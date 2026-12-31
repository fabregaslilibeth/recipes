export function totalMinutes(recipe: { prepMinutes: number; cookMinutes: number }): number {
  return recipe.prepMinutes + recipe.cookMinutes;
}

/** "45 min", "1 hr", "1 hr 15 min", or "None" for a no-cook recipe. */
export function minutesLabel(minutes: number): string {
  if (minutes <= 0) return "None";
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours} hr` : `${hours} hr ${rest} min`;
}

/** A bare number is portions ("Serves 4"); anything else is a yield ("Makes 18 cookies"). */
export function yieldLabel(serves: string): { label: "Serves" | "Makes"; value: string } {
  const value = serves.trim();
  if (!value) return { label: "Serves", value: "-" };
  return /^\d+$/.test(value) ? { label: "Serves", value } : { label: "Makes", value };
}

/** Minutes as an ISO 8601 duration, for recipe structured data. */
export function isoDuration(minutes: number): string {
  return `PT${Math.max(0, Math.round(minutes))}M`;
}
