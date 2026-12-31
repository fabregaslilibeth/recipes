import Link from "next/link";
import { minutesLabel, totalMinutes } from "@/lib/format";
import type { Recipe } from "@/lib/types";
import Photo from "./Photo";

type Props = {
  recipe: Recipe;
  categoryName?: string;
  sizes?: string;
  /** Load the photo straight away (for cards in the first row). */
  eager?: boolean;
};

export default function RecipeCard({
  recipe,
  categoryName,
  sizes = "(min-width: 56rem) 30vw, (min-width: 40rem) 46vw, 92vw",
  eager = false,
}: Props) {
  return (
    <Link href={`/recipes/${recipe.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[10px] bg-cream">
        <Photo
          src={recipe.image}
          alt={recipe.imageAlt}
          sizes={sizes}
          eager={eager}
          className="transition-transform duration-700 ease-out group-hover:scale-105"
        />
        {categoryName ? (
          <span className="label absolute left-3 top-3 rounded-full bg-paper px-3 py-2 text-[0.68rem]">
            {categoryName}
          </span>
        ) : null}
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-4 border-t-[3px] border-dotted border-ink pt-3">
        <h3 className="font-display text-[1.5rem] font-bold leading-[1.05] tracking-tight transition-colors duration-300 group-hover:text-accent">
          {recipe.title}
        </h3>
        <span className="shrink-0 text-sm text-muted">{minutesLabel(totalMinutes(recipe))}</span>
      </div>
    </Link>
  );
}
