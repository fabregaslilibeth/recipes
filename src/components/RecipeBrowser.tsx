"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { knownCategory } from "@/lib/select";
import type { Category, Recipe } from "@/lib/types";
import RecipeCard from "./RecipeCard";

type Props = { categories: Category[]; recipes: Recipe[] };

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "page" : undefined}
      className={`rounded-full px-4 py-2.5 text-[0.9rem] font-semibold leading-none transition-colors ${
        active ? "bg-ink text-paper" : "bg-cream hover:bg-rose"
      }`}
    >
      {children}
    </Link>
  );
}

/** The filter chips and grid. `active` is a category slug, or null for all recipes. */
export function RecipeBrowserView({ categories, recipes, active }: Props & { active: string | null }) {
  const shown = active ? recipes.filter((recipe) => recipe.category === active) : recipes;
  const names = new Map(categories.map((category) => [category.slug, category.name]));

  return (
    <section aria-label="Recipes" className="px-[var(--gutter)] pb-24 pt-10">
      <nav aria-label="Filter by category" className="flex flex-wrap gap-2">
        <Chip href="/recipes" active={active === null}>
          All
        </Chip>
        {categories.map((category) => (
          <Chip key={category.slug} href={`/recipes?category=${category.slug}`} active={active === category.slug}>
            {category.name}
          </Chip>
        ))}
      </nav>

      <p role="status" className="mt-6 text-sm text-muted">
        {shown.length} {shown.length === 1 ? "recipe" : "recipes"}
        {active ? ` in ${names.get(active)}` : ""}
      </p>

      {shown.length === 0 ? (
        <p className="mt-10 text-lg">Nothing here yet. Try another category.</p>
      ) : (
        <ul className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((recipe, index) => (
            <li key={recipe.slug}>
              <RecipeCard recipe={recipe} categoryName={names.get(recipe.category)} eager={index < 3} />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** Reads `?category=` from the URL; an unknown value shows all recipes. */
export default function RecipeBrowser({ categories, recipes }: Props) {
  const searchParams = useSearchParams();
  const active = knownCategory(categories, searchParams.get("category"));

  return <RecipeBrowserView categories={categories} recipes={recipes} active={active} />;
}
