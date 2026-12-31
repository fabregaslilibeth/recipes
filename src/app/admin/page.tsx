import type { Metadata } from "next";
import AdminGate from "@/components/admin/AdminGate";
import DipTitle from "@/components/DipTitle";
import SiteHeader from "@/components/SiteHeader";
import { batch } from "@/content/batch";
import { recipes as starters } from "@/content/seed";
import { getCategories, getRecipes } from "@/lib/recipes";

export const metadata: Metadata = {
  title: "Add a recipe",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const [categories, recipes] = await Promise.all([getCategories(), getRecipes()]);
  const live = new Set(recipes.map((recipe) => recipe.slug));

  return (
    <>
      <SiteHeader />
      <main className="pt-[var(--header-h)]">
        <header className="bg-sun px-[var(--gutter)] pb-8 pt-12 text-center lg:pt-16">
          <DipTitle lines={["Add a recipe"]} />
        </header>
        <AdminGate
          categories={categories.map(({ slug, name }) => ({ slug, name }))}
          batch={batch.filter((recipe) => !live.has(recipe.slug))}
          starterSlugs={starters.map((recipe) => recipe.slug)}
        />
      </main>
    </>
  );
}
