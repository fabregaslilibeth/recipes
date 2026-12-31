import { collection, getDocs } from "firebase/firestore/lite";
import { cacheLife } from "next/cache";
import { categories as seedCategories, recipes as seedRecipes } from "@/content/seed";
import { COLLECTIONS, db } from "./firebase";
import { toCategory, toRecipe } from "./normalize";
import { withStarters } from "./select";
import { withTimeout } from "./timeout";
import type { Category, Recipe } from "./types";

type Raw = Record<string, unknown>;

const READ_TIMEOUT_MS = 6000;

/**
 * Read a whole collection. Any failure (rules deny the read, no network, no
 * config) returns an empty list so the caller can fall back to the seed.
 */
async function readAll<T>(name: string, convert: (slug: string, raw: Raw) => T | null): Promise<T[]> {
  if (!db) return [];

  try {
    const snapshot = await withTimeout(getDocs(collection(db, name)), READ_TIMEOUT_MS);
    return snapshot.docs
      .map((doc) => convert(doc.id, doc.data() as Raw))
      .filter((item): item is T => item !== null);
  } catch (error) {
    const reason = (error as { code?: string }).code ?? (error as Error).message;
    console.warn(`[recipes] Firestore read of "${name}" failed (${reason}); using the local seed.`);
    return [];
  }
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("minutes");

  const stored = await readAll(COLLECTIONS.categories, toCategory);
  const categories = stored.length > 0 ? stored : seedCategories;
  return [...categories].sort((a, b) => a.order - b.order);
}

/** Stored recipes and the starters together, newest first. */
export async function getRecipes(): Promise<Recipe[]> {
  "use cache";
  cacheLife("minutes");

  const stored = await readAll(COLLECTIONS.recipes, toRecipe);
  return withStarters(stored, seedRecipes).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export async function getRecipe(slug: string): Promise<Recipe | null> {
  const recipes = await getRecipes();
  return recipes.find((recipe) => recipe.slug === slug) ?? null;
}
