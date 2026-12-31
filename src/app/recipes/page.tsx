import type { Metadata } from "next";
import { Suspense } from "react";
import DipTitle from "@/components/DipTitle";
import RecipeBrowser, { RecipeBrowserView } from "@/components/RecipeBrowser";
import SiteHeader from "@/components/SiteHeader";
import { getCategories, getRecipes } from "@/lib/recipes";

export const metadata: Metadata = {
  title: "All recipes",
  description: "Every seconds pls recipe in one place. Filter by category.",
};

export default async function RecipesPage() {
  const [categories, recipes] = await Promise.all([getCategories(), getRecipes()]);

  return (
    <>
      <SiteHeader />
      <main className="pt-[var(--header-h)]">
        <header className="bg-sun px-[var(--gutter)] pb-10 pt-14 text-center lg:pt-20">
          <p className="label mb-6">The whole collection</p>
          <DipTitle lines={["All recipes"]} />
          <p className="mx-auto mt-2 max-w-xl text-lg">
            Everything we have cooked, tested and written down so far. Pick a category or scroll the lot.
          </p>
        </header>

        {/* The filter reads the URL in the browser; until then the full list shows. */}
        <Suspense fallback={<RecipeBrowserView categories={categories} recipes={recipes} active={null} />}>
          <RecipeBrowser categories={categories} recipes={recipes} />
        </Suspense>
      </main>
    </>
  );
}
