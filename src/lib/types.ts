export type Category = {
  /** Firestore document id in `recipeCategories`. */
  slug: string;
  name: string;
  /** One or two short lines for the big panel title on the landing page. */
  titleLines: string[];
  blurb: string;
  image: string;
  imageAlt: string;
  accentImage: string;
  accentAlt: string;
  /**
   * Round cut-outs (transparent images of a plate, bowl or glass seen from
   * above) for the landing page panel. Up to two; the first is the large one.
   * With none, the panel falls back to the photos above, cropped round.
   */
  plates: Plate[];
  order: number;
};

export type Plate = {
  /** A path under /public, e.g. "/plates/eggs.webp", or an https URL. */
  src: string;
  alt: string;
};

/** A name that links to a page. */
export type Credit = { name: string; url: string };

export type RecipeStep = {
  text: string;
  note?: string;
  image?: string;
  imageAlt?: string;
};

export type Recipe = {
  /** Firestore document id in `recipes`. */
  slug: string;
  title: string;
  /** Slug of a category. */
  category: string;
  intro: string;
  image: string;
  imageAlt: string;
  /** Photographer and licence, for photos that must be credited. */
  imageCredit?: Credit;
  /** Where the recipe was adapted from. */
  source?: Credit;
  prepMinutes: number;
  cookMinutes: number;
  /** "4" for portions, or a yield such as "18 cookies". */
  serves: string;
  ingredients: string[];
  steps: RecipeStep[];
  /** ISO date; the newest recipe is the landing page pick. */
  publishedAt: string;
};
