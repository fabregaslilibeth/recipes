"use client";

import { useCallback, useEffect, useState } from "react";
import { canAddRecipes, errorCode, signIn, signOutUser, watchUser, type User } from "@/lib/admin";
import type { BatchRecipe } from "@/content/batch";
import BatchPanel from "./BatchPanel";
import RecipeForm from "./RecipeForm";

type Access = "checking" | "signed-out" | "allowed" | "refused" | "failed";

type Props = { categories: { slug: string; name: string }[]; starterSlugs: string[]; batch: BatchRecipe[] };

const SIGN_IN_ERRORS: Record<string, string> = {
  "auth/popup-closed-by-user": "",
  "auth/cancelled-popup-request": "",
  "auth/popup-blocked": "Your browser blocked the sign-in window. Allow pop-ups for this site and try again.",
  "auth/unauthorized-domain":
    "Firebase does not know this web address yet. Add it under Authentication, Settings, Authorized domains.",
  "auth/operation-not-allowed": "Google sign-in is switched off in Firebase, under Authentication, Sign-in method.",
};

/** Shows the form only to an account the Firestore rules let save. */
export default function AdminGate({ categories, starterSlugs, batch }: Props) {
  const [user, setUser] = useState<User | null>(null);
  const [access, setAccess] = useState<Access>("checking");
  const [error, setError] = useState("");

  const check = useCallback(async () => {
    setAccess("checking");
    try {
      setAccess((await canAddRecipes()) ? "allowed" : "refused");
    } catch (reason) {
      console.warn("[admin] access check failed:", reason);
      setAccess("failed");
    }
  }, []);

  useEffect(
    () =>
      watchUser((next) => {
        setUser(next);
        if (next) void check();
        else setAccess("signed-out");
      }),
    [check],
  );

  async function openSignIn() {
    setError("");
    try {
      await signIn();
    } catch (reason) {
      console.warn("[admin] sign-in failed:", reason);
      setError(SIGN_IN_ERRORS[errorCode(reason)] ?? "Sign-in did not work. Please try again.");
    }
  }

  const dark = "pill bg-ink text-paper hover:bg-accent";
  const outline = "pill border border-ink hover:bg-ink hover:text-paper";

  if (access === "allowed" && user) {
    return (
      <>
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-b border-line px-[var(--gutter)] py-3 text-sm">
          <span>Signed in as {user.email}</span>
          <button type="button" onClick={() => void signOutUser()} className="font-semibold underline underline-offset-4">
            Sign out
          </button>
        </div>
        <BatchPanel recipes={batch} />
        <RecipeForm categories={categories} starterSlugs={starterSlugs} />
      </>
    );
  }

  return (
    <section className="mx-auto min-h-[45vh] max-w-lg px-[var(--gutter)] py-16 text-center">
      <div role="status">
        {access === "checking" ? <p className="text-muted">Checking your sign-in…</p> : null}
        {access === "signed-out" ? <p className="text-lg">Sign in with the admin Google account to add a recipe.</p> : null}
        {access === "refused" ? (
          <>
            <p className="text-lg">{user?.email} cannot add recipes.</p>
            <p className="mt-3 text-muted">
              Use the admin account. If this is the admin account, the Firestore rules in the README still need publishing.
            </p>
          </>
        ) : null}
        {access === "failed" ? <p className="text-lg">We could not reach Firebase to check your account.</p> : null}
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {access === "signed-out" || access === "refused" ? (
          <button type="button" onClick={() => void openSignIn()} className={dark}>
            {access === "refused" ? "Use another account" : "Sign in with Google"}
          </button>
        ) : null}
        {access === "refused" || access === "failed" ? (
          <button type="button" onClick={() => void check()} className={outline}>
            Check again
          </button>
        ) : null}
      </div>
      <p role="alert" className="mt-5 text-sm font-medium text-accent">
        {error}
      </p>
    </section>
  );
}
