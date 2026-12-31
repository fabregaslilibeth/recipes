import { getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, type User } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore/lite";
import { app, COLLECTIONS, db } from "./firebase";
import { withTimeout } from "./timeout";
import type { Recipe } from "./types";

/**
 * Browser-side Firebase calls for /admin. The Firestore rules (README) decide
 * who may save; nothing here grants access.
 */

const TIMEOUT_MS = 10000;

export type { User };

/** Calls back with the signed-in user, or null. Returns the unsubscribe function. */
export function watchUser(onChange: (user: User | null) => void): () => void {
  if (!app) {
    onChange(null);
    return () => {};
  }
  return onAuthStateChanged(getAuth(app), onChange);
}

export async function signIn(): Promise<void> {
  if (!app) throw new Error("Firebase is not configured");
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  await signInWithPopup(getAuth(app), provider);
}

export async function signOutUser(): Promise<void> {
  if (app) await signOut(getAuth(app));
}

export const errorCode = (error: unknown): string => (error as { code?: string } | null)?.code ?? "";

/**
 * Whether the rules let this account add recipes. Only the admin may read
 * `recipeAdmin/access`; the document does not need to exist.
 */
export async function canAddRecipes(): Promise<boolean> {
  if (!db) return false;
  try {
    await withTimeout(getDoc(doc(db, COLLECTIONS.admin, "access")), TIMEOUT_MS);
    return true;
  } catch (error) {
    if (errorCode(error) === "permission-denied") return false;
    throw error;
  }
}

/** Saves a new recipe, or returns "taken" when one with this slug is already stored. */
export async function addRecipe({ slug, ...data }: Recipe): Promise<"saved" | "taken"> {
  if (!db) throw new Error("Firebase is not configured");
  const ref = doc(db, COLLECTIONS.recipes, slug);
  const existing = await withTimeout(getDoc(ref), TIMEOUT_MS);
  if (existing.exists()) return "taken";
  // The rules allow create but not update, so this cannot overwrite a recipe.
  await withTimeout(setDoc(ref, data), TIMEOUT_MS);
  return "saved";
}
