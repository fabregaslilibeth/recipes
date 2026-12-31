import type { Category, Credit, Plate, Recipe, RecipeStep } from "./types";

/**
 * Firestore documents are edited by hand in the console, so nothing about
 * their shape is guaranteed. These turn a raw document into a value the pages
 * can render, or null when there is not enough to show.
 */

type Raw = Record<string, unknown>;

function text(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value.trim() : fallback;
}

function count(value: unknown, fallback = 0): number {
  const number = typeof value === "string" ? Number(value) : value;
  return typeof number === "number" && Number.isFinite(number) && number >= 0 ? number : fallback;
}

function list(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function isoDate(value: unknown): string {
  if (typeof value === "string") return value;
  const timestamp = value as { toDate?: () => Date } | null;
  if (timestamp && typeof timestamp.toDate === "function") return timestamp.toDate().toISOString();
  return "";
}

function toStep(value: unknown): RecipeStep | null {
  if (typeof value === "string") return value.trim() ? { text: value.trim() } : null;
  if (!value || typeof value !== "object") return null;

  const raw = value as Raw;
  const body = text(raw.text);
  if (!body) return null;

  const step: RecipeStep = { text: body };
  const note = text(raw.note);
  const image = text(raw.image);
  if (note) step.note = note;
  if (image) {
    step.image = image;
    step.imageAlt = text(raw.imageAlt);
  }
  return step;
}

function toPlate(value: unknown, fallbackAlt: string): Plate | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Raw;
  const src = text(raw.src);
  if (!src) return null;
  return { src, alt: text(raw.alt) || fallbackAlt };
}

function toCredit(value: unknown): Credit | null {
  if (!value || typeof value !== "object") return null;
  const raw = value as Raw;
  const name = text(raw.name);
  const url = text(raw.url);
  return name && url.startsWith("https://") ? { name, url } : null;
}

export function toCategory(slug: string, raw: Raw): Category | null {
  const name = text(raw.name);
  if (!slug || !name) return null;

  const titleLines = list(raw.titleLines)
    .map((line) => text(line))
    .filter(Boolean)
    .slice(0, 2);

  return {
    slug,
    name,
    titleLines: titleLines.length > 0 ? titleLines : [name],
    blurb: text(raw.blurb),
    image: text(raw.image),
    imageAlt: text(raw.imageAlt, name),
    accentImage: text(raw.accentImage),
    accentAlt: text(raw.accentAlt, name),
    plates: list(raw.plates)
      .map((value) => toPlate(value, name))
      .filter((plate): plate is Plate => plate !== null)
      .slice(0, 2),
    order: count(raw.order, 999),
  };
}

export function toRecipe(slug: string, raw: Raw): Recipe | null {
  const title = text(raw.title);
  const ingredients = list(raw.ingredients)
    .map((item) => text(item))
    .filter(Boolean);
  const steps = list(raw.steps)
    .map(toStep)
    .filter((step): step is RecipeStep => step !== null);

  if (!slug || !title || ingredients.length === 0 || steps.length === 0) return null;

  const imageCredit = toCredit(raw.imageCredit);
  const source = toCredit(raw.source);

  return {
    slug,
    title,
    category: text(raw.category),
    intro: text(raw.intro),
    image: text(raw.image),
    imageAlt: text(raw.imageAlt, title),
    ...(imageCredit && { imageCredit }),
    ...(source && { source }),
    prepMinutes: count(raw.prepMinutes),
    cookMinutes: count(raw.cookMinutes),
    serves: typeof raw.serves === "number" ? String(raw.serves) : text(raw.serves),
    ingredients,
    steps,
    publishedAt: isoDate(raw.publishedAt),
  };
}
