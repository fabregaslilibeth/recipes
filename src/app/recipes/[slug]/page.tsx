import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import DipTitle from "@/components/DipTitle";
import Photo from "@/components/Photo";
import RecipeCard from "@/components/RecipeCard";
import SiteHeader from "@/components/SiteHeader";
import { isoDuration, minutesLabel, totalMinutes, yieldLabel } from "@/lib/format";
import { getCategories, getRecipe, getRecipes } from "@/lib/recipes";
import { relatedRecipes } from "@/lib/select";
import { splitTitle } from "@/lib/title";
import type { Recipe } from "@/lib/types";

type Props = PageProps<"/recipes/[slug]">;

export async function generateStaticParams() {
  const recipes = await getRecipes();
  return recipes.map((recipe) => ({ slug: recipe.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const recipe = await getRecipe(slug);
  if (!recipe) return { title: "Recipe not found" };
  return { title: recipe.title, description: recipe.intro };
}

export default function RecipePage({ params }: Props) {
  return (
    <>
      <SiteHeader />
      <main className="pt-[var(--header-h)]">
        {/* `params` is read inside the boundary so recipes added later still get a prerendered shell. */}
        <Suspense fallback={<div aria-busy="true" className="min-h-[90vh]" />}>
          <RecipeContent params={params} />
        </Suspense>
      </main>
    </>
  );
}

/** schema.org Recipe data for search engines. */
function structuredData(recipe: Recipe, categoryName: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: recipe.title,
    description: recipe.intro,
    image: recipe.image ? [recipe.image] : undefined,
    recipeCategory: categoryName || undefined,
    prepTime: isoDuration(recipe.prepMinutes),
    cookTime: isoDuration(recipe.cookMinutes),
    totalTime: isoDuration(totalMinutes(recipe)),
    recipeYield: recipe.serves || undefined,
    recipeIngredient: recipe.ingredients,
    recipeInstructions: recipe.steps.map((step) => ({ "@type": "HowToStep", text: step.text })),
    datePublished: recipe.publishedAt || undefined,
  };
}

async function RecipeContent({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  const [recipe, recipes, categories] = await Promise.all([getRecipe(slug), getRecipes(), getCategories()]);
  if (!recipe) notFound();

  const categoryNames = new Map(categories.map((category) => [category.slug, category.name]));
  const categoryName = categoryNames.get(recipe.category) ?? "";
  const servings = yieldLabel(recipe.serves);
  const related = relatedRecipes(recipes, recipe);
  const facts = [
    { label: "Prep time", value: minutesLabel(recipe.prepMinutes) },
    { label: "Cook time", value: minutesLabel(recipe.cookMinutes) },
    { label: servings.label, value: servings.value },
  ];

  return (
    <article>
      <header className="px-[var(--gutter)] pb-8 pt-10 lg:pb-14 lg:pt-14">
        <p className="label mb-6 text-center text-muted">
          <Link href="/recipes" className="transition-colors duration-300 hover:text-accent">
            Recipes
          </Link>
          {categoryName ? (
            <>
              <span aria-hidden="true"> / </span>
              <Link
                href={`/recipes?category=${recipe.category}`}
                className="transition-colors duration-300 hover:text-accent"
              >
                {categoryName}
              </Link>
            </>
          ) : null}
        </p>
        <DipTitle lines={splitTitle(recipe.title)} />
      </header>

      <div className="recipe-grid mx-auto max-w-[96rem] px-[var(--gutter)]">
        <div className="[grid-area:hero]">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[10px] bg-cream">
            <Photo src={recipe.image} alt={recipe.imageAlt} sizes="(min-width: 56rem) 62vw, 92vw" preload />
          </div>
          {recipe.imageCredit ? (
            <p className="mt-2 text-sm text-muted">
              Photo:{" "}
              <a href={recipe.imageCredit.url} className="underline underline-offset-4 hover:text-accent">
                {recipe.imageCredit.name}
              </a>
            </p>
          ) : null}
        </div>

        <aside className="[grid-area:side]">
          {recipe.intro ? <p className="text-[1.15rem] leading-relaxed">{recipe.intro}</p> : null}
          {recipe.source ? (
            <p className="mt-3 text-sm text-muted">
              Adapted from{" "}
              <a href={recipe.source.url} className="underline underline-offset-4 hover:text-accent">
                {recipe.source.name}
              </a>
            </p>
          ) : null}
          {categoryName ? (
            <Link
              href={`/recipes?category=${recipe.category}`}
              className="mt-5 inline-block rounded-full bg-rose px-3.5 py-2 text-sm font-semibold leading-none transition-colors hover:bg-sun"
            >
              {categoryName}
            </Link>
          ) : null}

          <div className="recipe-ingredients mt-8">
            <h2 className="display border-t-[3px] border-dotted border-ink pt-6 text-[clamp(2.25rem,3.9vw,3.5rem)]">
              Ingredients
            </h2>

            <dl className="mt-6 grid grid-cols-3 divide-x divide-ink border-t border-ink text-center">
              {facts.map((fact) => (
                <div key={fact.label} className="px-2 py-3">
                  <dt className="text-[0.8rem]">{fact.label}</dt>
                  <dd className="mt-1 font-display text-[1.15rem] font-bold leading-tight">{fact.value}</dd>
                </div>
              ))}
            </dl>

            <ul className="mt-6 space-y-2.5 text-[0.95rem]">
              {recipe.ingredients.map((ingredient, index) => (
                <li key={index} className="flex gap-3">
                  <span aria-hidden="true" className="mt-[0.55em] size-1.5 shrink-0 rounded-full bg-accent" />
                  {ingredient}
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <section aria-labelledby="method-heading" className="mt-6 [grid-area:steps] lg:mt-20">
          <h2 id="method-heading" className="label border-t-[3px] border-dotted border-ink pt-6">
            Method
          </h2>
          <ol className="mt-10 space-y-14 lg:space-y-20">
            {recipe.steps.map((step, index) => (
              <li key={index}>
                <p className="label flex items-center gap-2.5">
                  <span aria-hidden="true" className="size-2 rounded-full bg-accent" />
                  Step {index + 1} of {recipe.steps.length}
                </p>
                <p className="mt-4 font-display text-[clamp(1.5rem,2.5vw,2.125rem)] font-semibold leading-[1.18] tracking-[-0.01em]">
                  {step.text}
                </p>
                {step.note ? (
                  <p className="mt-4 max-w-[38rem] leading-relaxed text-muted">{step.note}</p>
                ) : null}
                {step.image ? (
                  <div className="relative mt-7 aspect-[4/3] overflow-hidden rounded-[10px] bg-cream">
                    <Photo src={step.image} alt={step.imageAlt ?? ""} sizes="(min-width: 56rem) 62vw, 92vw" />
                  </div>
                ) : null}
              </li>
            ))}
          </ol>
        </section>
      </div>

      {related.length > 0 ? (
        <section aria-labelledby="more-heading" className="mt-24 bg-rose px-[var(--gutter)] py-16 lg:py-24">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="more-heading" className="display text-[clamp(2.25rem,5vw,4.5rem)]">
              Keep cooking.
            </h2>
            <Link href="/recipes" className="pill border border-ink hover:bg-ink hover:text-paper">
              All recipes
            </Link>
          </div>
          <ul className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <li key={item.slug}>
                <RecipeCard recipe={item} categoryName={categoryNames.get(item.category)} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData(recipe, categoryName)).replace(/</g, "\\u003c"),
        }}
      />
    </article>
  );
}
