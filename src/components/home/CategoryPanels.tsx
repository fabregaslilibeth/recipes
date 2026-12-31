import Image from "next/image";
import Link from "next/link";
import Arrow from "@/components/Arrow";
import Photo from "@/components/Photo";
import Reveal from "@/components/Reveal";
import { CATEGORY_BANDS, COLORS, morphSection } from "@/lib/palette";
import type { Category, Plate, Recipe } from "@/lib/types";
import PlateMotion from "./PlateMotion";

type Props = { categories: Category[]; recipes: Recipe[] };

/**
 * Each category gets its own composition, cycling through five:
 *
 *  spill     text left, a big plate on the right hanging into the next section
 *  stage     the title split either side of a plate in the middle
 *  pair      two bowls: one hanging off the left into the next section, one small top right
 *  tabletop  a giant title with the plate sitting on top of its last letters
 *  float     two glasses on the left, text on the right
 *
 * Plates are round cut-outs with transparent backgrounds (see `Category.plates`),
 * so they sit straight on the morphing page colour and can cross section edges.
 * `PlateMotion` drifts and turns them as the page scrolls.
 */
const LAYOUTS = ["spill", "stage", "pair", "tabletop", "float"] as const;
type Layout = (typeof LAYOUTS)[number];

/** Scroll motion for the large (a) and small (b) plate: vertical drift in px, turn in degrees. */
const MOTION: Record<Layout, { a: [number, number]; b: [number, number] }> = {
  spill: { a: [140, 28], b: [0, 0] },
  stage: { a: [60, -40], b: [0, 0] },
  pair: { a: [160, 22], b: [-120, -34] },
  tabletop: { a: [110, -26], b: [0, 0] },
  float: { a: [130, 18], b: [-150, -30] },
};

/** Rendered widths of the plates per layout, for choosing the image size. */
const SIZES = {
  a: "(min-width: 56rem) 46vw, 78vw",
  b: "(min-width: 56rem) 22vw, 40vw",
};

function PlateArt({ plate, fallback, sizes }: { plate?: Plate; fallback: Category; sizes: string }) {
  if (plate) {
    return <Image src={plate.src} alt={plate.alt} width={640} height={640} sizes={sizes} className="plate-img" />;
  }
  // No cut-out for this category yet: crop its photo round instead.
  return (
    <div className="plate-fallback">
      <Photo src={fallback.image} alt={fallback.imageAlt} sizes={sizes} />
    </div>
  );
}

function PlateBox({
  which,
  layout,
  category,
  plate,
}: {
  which: "a" | "b";
  layout: Layout;
  category: Category;
  plate?: Plate;
}) {
  const [depth, spin] = MOTION[layout][which];
  return (
    <div className={`plate plate--${which}`}>
      <div className="plate-move" data-plate-depth={depth}>
        <div className="plate-spin" data-plate-spin={spin}>
          <PlateArt plate={plate} fallback={category} sizes={SIZES[which]} />
        </div>
      </div>
    </div>
  );
}

function Copy({ category, count }: { category: Category; count: number }) {
  return (
    <div className="cat-copy fade">
      <p className="label">
        {category.name} · {count} {count === 1 ? "recipe" : "recipes"}
      </p>
      <p className="mt-3 text-[1.05rem] leading-relaxed">{category.blurb}</p>
      <Link
        href={`/recipes?category=${category.slug}`}
        className="pill mt-6 border border-current hover:border-ink hover:bg-ink hover:text-paper"
      >
        See {category.name.toLowerCase()} recipes
        <Arrow />
      </Link>
    </div>
  );
}

function Title({ category, lines }: { category: Category; lines: string[] }) {
  return (
    <h3 aria-label={`${category.name}: ${category.titleLines.join(" ")}`} className="cat-title">
      {lines.map((line, index) => (
        <span key={`${index}-${line}`} aria-hidden="true" className="line">
          <span>{line}</span>
        </span>
      ))}
    </h3>
  );
}

function Panel({ category, index, count }: { category: Category; index: number; count: number }) {
  const layout = LAYOUTS[index % LAYOUTS.length];
  const band = CATEGORY_BANDS[index % CATEGORY_BANDS.length];
  const [first, second] = category.plates;
  const number = (
    <p aria-hidden="true" className="cat-num">
      {String(index + 1).padStart(2, "0")}.
    </p>
  );

  // The two-image layouts show the small plate only when there is a second cut-out.
  const plates = (
    <div className="cat-plates">
      <PlateBox which="a" layout={layout} category={category} plate={first} />
      {second && (layout === "pair" || layout === "float") ? (
        <PlateBox which="b" layout={layout} category={category} plate={second} />
      ) : null}
    </div>
  );

  return (
    <article {...morphSection(band)} className={`morph-section cat-panel cat--${layout}`}>
      <Reveal className="cat-inner">
        {layout === "stage" ? (
          <>
            <div className="cat-text cat-text--stage">
              {number}
              <h3 className="sr-only">{`${category.name}: ${category.titleLines.join(" ")}`}</h3>
              <div className="stage-row">
                <span aria-hidden="true" className="cat-title line">
                  <span>{category.titleLines[0]}</span>
                </span>
                <PlateBox which="a" layout={layout} category={category} plate={first} />
                {category.titleLines[1] ? (
                  <span aria-hidden="true" className="cat-title line">
                    <span>{category.titleLines[1]}</span>
                  </span>
                ) : null}
              </div>
              <Copy category={category} count={count} />
            </div>
          </>
        ) : (
          <>
            {plates}
            <div className="cat-text">
              {number}
              <Title category={category} lines={category.titleLines} />
              <Copy category={category} count={count} />
            </div>
          </>
        )}
      </Reveal>
    </article>
  );
}

export default function CategoryPanels({ categories, recipes }: Props) {
  return (
    <section id="categories" aria-labelledby="categories-heading" className="cat-section">
      <header
        {...morphSection(COLORS.cream)}
        className="morph-section grid gap-6 px-[var(--gutter)] pb-12 pt-20 lg:grid-cols-12 lg:items-end lg:pb-16 lg:pt-28"
      >
        <p className="label lg:col-span-2">Categories</p>
        <h2 id="categories-heading" className="display text-[clamp(2.5rem,5.4vw,5rem)] lg:col-span-6">
          Start with a craving.
        </h2>
        <p className="text-lg opacity-75 lg:col-span-4">
          Five ways into the kitchen. Scroll through, pick a mood and take the recipe that goes with it.
        </p>
      </header>

      <PlateMotion>
        {categories.map((category, index) => (
          <Panel
            key={category.slug}
            category={category}
            index={index}
            count={recipes.filter((recipe) => recipe.category === category.slug).length}
          />
        ))}
      </PlateMotion>
    </section>
  );
}
