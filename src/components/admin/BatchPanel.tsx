"use client";

import { useState } from "react";
import type { BatchRecipe } from "@/content/batch";
import { addRecipe, errorCode } from "@/lib/admin";

type Outcome = "saving" | "saved" | "taken" | "failed";

const OUTCOMES: Record<Outcome, string> = {
  saving: "Saving…",
  saved: "Added",
  taken: "Already in the database",
  failed: "Not saved",
};

/** One-click saving of the prepared recipes in src/content/batch.ts. */
export default function BatchPanel({ recipes }: { recipes: BatchRecipe[] }) {
  const [outcomes, setOutcomes] = useState<Record<string, Outcome>>({});
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");

  if (recipes.length === 0) return null;

  const left = recipes.filter(({ slug }) => outcomes[slug] !== "saved" && outcomes[slug] !== "taken");

  async function addAll() {
    if (busy) return;
    setBusy(true);
    setFailure("");
    const start = Date.now();

    for (const [index, recipe] of left.entries()) {
      const note = (outcome: Outcome) => setOutcomes((current) => ({ ...current, [recipe.slug]: outcome }));
      note("saving");
      try {
        // A second apart, so the site lists them in the order they have here.
        const publishedAt = new Date(start - index * 1000).toISOString();
        note(await addRecipe({ ...recipe, publishedAt }));
      } catch (error) {
        console.warn(`[admin] "${recipe.slug}" was not saved:`, error);
        note("failed");
        setFailure(
          errorCode(error) === "permission-denied"
            ? "Firebase refused to save. Check that you are signed in with the admin account."
            : "We could not reach Firebase. Check your connection and try again.",
        );
        // The rest would most likely fail the same way.
        break;
      }
    }
    setBusy(false);
  }

  return (
    <section className="border-b border-line bg-leaf px-[var(--gutter)] py-12">
      <div className="mx-auto max-w-3xl">
        <h2 className="display text-[clamp(1.9rem,3.5vw,2.75rem)]">Ready to add</h2>
        <p className="mt-3">Prepared recipes that are not on the site yet.</p>
        <ul className="mt-5 divide-y divide-line rounded-[10px] bg-paper px-5">
          {recipes.map(({ slug, title }) => (
            <li key={slug} className="flex justify-between gap-4 py-3">
              <span className="font-semibold">{title}</span>
              <span className="shrink-0 text-sm text-muted">{outcomes[slug] ? OUTCOMES[outcomes[slug]] : ""}</span>
            </li>
          ))}
        </ul>
        {left.length > 0 ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => void addAll()}
            className="pill mt-5 bg-ink text-paper hover:bg-accent disabled:opacity-60"
          >
            {busy ? "Adding…" : left.length === 1 ? "Add this recipe" : `Add these ${left.length} recipes`}
          </button>
        ) : null}
        <p role="status" className="mt-4 font-semibold">
          {failure || (left.length === 0 ? "All done. They show on the site within a few minutes." : "")}
        </p>
      </div>
    </section>
  );
}
