import type { CSSProperties } from "react";
import Link from "next/link";
import Arrow from "@/components/Arrow";
import Photo from "@/components/Photo";
import { minutesLabel, totalMinutes, yieldLabel } from "@/lib/format";
import type { Recipe } from "@/lib/types";

const BANNER_PHOTO = "https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd";

/** Stagger position for the page-load rise. */
const step = (index: number) => ({ "--step": index }) as CSSProperties;

type Props = {
  /** The newest recipe, shown as this week's pick. */
  pick?: Recipe;
  recipeCount: number;
  categoryCount: number;
};

export default function Banner({ pick, recipeCount, categoryCount }: Props) {
  const servings = pick ? yieldLabel(pick.serves) : null;

  return (
    <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-ink text-white lg:items-center">
      <div className="settle absolute inset-0 -z-20">
        <Photo src={BANNER_PHOTO} alt="" sizes="100vw" preload className="object-[60%_50%]" />
      </div>
      {/* Darkens the left for the text on wide screens, the bottom on narrow ones, and the top for the header. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 hidden bg-[linear-gradient(90deg,rgba(18,13,10,0.9)_0%,rgba(18,13,10,0.68)_42%,rgba(18,13,10,0.2)_76%,rgba(18,13,10,0.05)_100%)] lg:block"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgba(18,13,10,0.92)_0%,rgba(18,13,10,0.6)_55%,rgba(18,13,10,0.25)_100%)] lg:hidden"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-black/60 to-transparent"
      />

      <div className="w-full px-[var(--gutter)] pb-14 pt-[calc(var(--header-h)+3rem)] lg:pb-16">
        <div className="max-w-[54rem]">
          <p className="rise label flex flex-wrap items-center gap-x-2.5 gap-y-1 text-white/85" style={step(0)}>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 fill-sun">
              <path d="m12 2 2.9 6.6 7.1.7-5.4 4.8 1.6 7L12 17.4 5.8 21l1.6-7L2 9.3l7.1-.7z" />
            </svg>
            <span>{recipeCount} kitchen-tested recipes</span>
            <span aria-hidden="true" className="text-sun">
              /
            </span>
            <span>{categoryCount} categories</span>
          </p>

          <h1 className="rise display mt-6 text-balance text-[clamp(2.75rem,7.2vw,7rem)]" style={step(1)}>
            Cook something worth a <span className="text-sun">second helping.</span>
          </h1>

          {pick && servings ? (
            <Link
              href={`/recipes/${pick.slug}`}
              className="rise group mt-8 inline-flex items-center gap-4"
              style={step(2)}
            >
              <span className="relative size-16 shrink-0 overflow-hidden rounded-full ring-2 ring-white/70">
                <Photo src={pick.image} alt="" sizes="64px" />
              </span>
              <span>
                <span className="label block text-white/70">{"This week's pick"}</span>
                <span className="mt-1.5 block text-lg font-semibold transition-colors duration-300 group-hover:text-sun">
                  {pick.title}
                </span>
                <span className="mt-0.5 block text-sm text-white/75">
                  {minutesLabel(totalMinutes(pick))} · {servings.label} {servings.value}
                </span>
              </span>
            </Link>
          ) : null}

          <div className="rise mt-9 flex flex-wrap gap-3" style={step(3)}>
            <Link href="/recipes" className="pill bg-accent text-white hover:bg-white hover:text-ink">
              Browse recipes
              <Arrow />
            </Link>
            <Link href="/#categories" className="pill bg-cream text-ink hover:bg-white">
              Pick a category
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
