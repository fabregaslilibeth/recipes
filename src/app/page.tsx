import ColorMorph from "@/components/ColorMorph";
import Banner from "@/components/home/Banner";
import CategoryPanels from "@/components/home/CategoryPanels";
import Newsletter from "@/components/home/Newsletter";
import SiteHeader from "@/components/SiteHeader";
import { getCategories, getRecipes } from "@/lib/recipes";

export default async function HomePage() {
  const [categories, recipes] = await Promise.all([getCategories(), getRecipes()]);

  return (
    <>
      <SiteHeader overlay />
      <main>
        <Banner pick={recipes[0]} recipeCount={recipes.length} categoryCount={categories.length} />
        {/* Everything below the banner shares one background that morphs between section colours. */}
        <ColorMorph>
          <CategoryPanels categories={categories} recipes={recipes} />
          <Newsletter />
        </ColorMorph>
      </main>
    </>
  );
}
