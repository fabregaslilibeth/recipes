import type { Recipe, RecipeStep } from "./types";

/** What the admin form holds: every field as the text that was typed. */
export type StepDraft = { text: string; note: string; image: string; imageAlt: string };

export type RecipeDraft = {
  title: string;
  category: string;
  intro: string;
  image: string;
  imageAlt: string;
  prepMinutes: string;
  cookMinutes: string;
  serves: string;
  /** One ingredient per line. */
  ingredients: string;
  steps: StepDraft[];
};

/** Messages by field name; a step's fields are "steps.0.text" and so on. */
export type DraftErrors = Record<string, string>;

const MAX_SLUG = 80;

export const emptyStep = (): StepDraft => ({ text: "", note: "", image: "", imageAlt: "" });

export const emptyDraft = (): RecipeDraft => ({
  title: "",
  category: "",
  intro: "",
  image: "",
  imageAlt: "",
  prepMinutes: "",
  cookMinutes: "",
  serves: "",
  ingredients: "",
  steps: [emptyStep()],
});

/** The recipe's web address and Firestore id. Empty when no letter or digit survives. */
export function slugify(title: string): string {
  return title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f'’]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, MAX_SLUG)
    .replace(/^-+|-+$/g, "");
}

/** What is wrong with a photo link, or "" when it can be used. */
export function checkPhotoUrl(value: string): string {
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    return "Paste a full link that starts with https://";
  }
  if (url.protocol !== "https:") return "The link has to start with https://";
  if (/^(www\.)?unsplash\.com$/.test(url.hostname)) {
    return "That is the photo's page. On Unsplash, right-click the photo, choose Copy image address and paste that.";
  }
  return "";
}

/** A whole number of minutes, or null. */
function minutes(value: string): number | null {
  return /^\d{1,5}$/.test(value.trim()) ? Number(value) : null;
}

/** Checks the form. `recipe` is null while there is anything in `errors`. */
export function draftToRecipe(
  draft: RecipeDraft,
  publishedAt: string,
): { recipe: Recipe | null; errors: DraftErrors } {
  const errors: DraftErrors = {};
  const title = draft.title.trim().replace(/\s+/g, " ");
  const slug = slugify(title);
  const image = draft.image.trim();
  const prepMinutes = minutes(draft.prepMinutes);
  const cookMinutes = minutes(draft.cookMinutes);
  const ingredients = draft.ingredients
    .split("\n")
    .map((line) => line.replace(/^\s*[-*•]\s+/, "").trim())
    .filter(Boolean);

  if (!title) errors.title = "Give the recipe a title.";
  else if (!slug) errors.title = "Use at least one letter from A to Z or a number, for the web address.";
  if (!draft.category) errors.category = "Pick a category.";
  if (!draft.intro.trim()) errors.intro = "Write a sentence or two about it.";
  const imageError = image ? checkPhotoUrl(image) : "Paste a photo link.";
  if (imageError) errors.image = imageError;
  if (prepMinutes === null) errors.prepMinutes = "Enter whole minutes, or 0.";
  if (cookMinutes === null) errors.cookMinutes = "Enter whole minutes, or 0.";
  if (!draft.serves.trim()) errors.serves = "How many does it serve?";
  if (ingredients.length === 0) errors.ingredients = "List at least one ingredient.";

  const steps: RecipeStep[] = [];
  draft.steps.forEach((raw, index) => {
    const text = raw.text.trim();
    const note = raw.note.trim();
    const photo = raw.image.trim();
    // A step left completely blank is skipped.
    if (!text && !note && !photo) return;
    if (!text) errors[`steps.${index}.text`] = "Say what to do in this step.";
    const photoError = photo ? checkPhotoUrl(photo) : "";
    if (photoError) errors[`steps.${index}.image`] = photoError;

    const step: RecipeStep = { text };
    if (note) step.note = note;
    if (photo) {
      step.image = photo;
      step.imageAlt = raw.imageAlt.trim();
    }
    steps.push(step);
  });
  if (steps.length === 0) errors["steps.0.text"] = "Write at least one step.";

  if (Object.keys(errors).length > 0 || prepMinutes === null || cookMinutes === null) {
    return { recipe: null, errors };
  }

  return {
    errors,
    recipe: {
      slug,
      title,
      category: draft.category,
      intro: draft.intro.trim(),
      image,
      imageAlt: draft.imageAlt.trim() || title,
      prepMinutes,
      cookMinutes,
      serves: draft.serves.trim(),
      ingredients,
      steps,
      publishedAt,
    },
  };
}
