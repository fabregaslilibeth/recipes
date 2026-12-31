import assert from "node:assert/strict";
import { test } from "node:test";

const { withStarters } = await import("../src/lib/select.ts");
const { slugify, checkPhotoUrl, draftToRecipe, emptyDraft } = await import("../src/lib/recipe-draft.ts");
const { toRecipe } = await import("../src/lib/normalize.ts");

const PHOTO = "https://images.unsplash.com/photo-1";
const NOW = "2026-12-31T00:00:00.000Z";

const step = (values = {}) => ({ text: "", note: "", image: "", imageAlt: "", ...values });
const draft = (values = {}) => ({
  title: "Egg Toast",
  category: "breakfast",
  intro: "Eggs on toast.",
  image: PHOTO,
  imageAlt: "Eggs on toast",
  prepMinutes: "5",
  cookMinutes: "0",
  serves: "2",
  ingredients: "2 eggs\n2 slices bread",
  steps: [step({ text: "Fry the eggs." })],
  ...values,
});

test("withStarters: keeps the starters, and a stored recipe replaces its starter", () => {
  const starters = [{ slug: "a", from: "seed" }, { slug: "b", from: "seed" }];
  assert.deepEqual(withStarters([], starters), starters);
  assert.deepEqual(withStarters([{ slug: "b", from: "db" }, { slug: "c", from: "db" }], starters), [
    { slug: "b", from: "db" },
    { slug: "c", from: "db" },
    { slug: "a", from: "seed" },
  ]);
});

test("slugify: url-safe, with accents, apostrophes and symbols handled", () => {
  assert.equal(slugify("  Garlic Shrimp Spaghetti "), "garlic-shrimp-spaghetti");
  assert.equal(slugify("Grandma's Crème Brûlée & Piña!"), "grandmas-creme-brulee-pina");
  assert.equal(slugify("ラーメン"), "");
  assert.match(slugify("word ".repeat(60)), /^(word-)*word$/);
  assert.ok(slugify("word ".repeat(60)).length <= 80);
});

test("checkPhotoUrl: accepts https image links and explains the rest", () => {
  assert.equal(checkPhotoUrl(PHOTO), "");
  assert.equal(checkPhotoUrl("https://example.com/a.jpg"), "");
  assert.match(checkPhotoUrl("https://unsplash.com/photos/abc"), /Copy image address/);
  assert.match(checkPhotoUrl("https://www.unsplash.com/photos/abc"), /Copy image address/);
  assert.match(checkPhotoUrl("http://example.com/a.jpg"), /https/);
  assert.match(checkPhotoUrl("eggs.jpg"), /https/);
});

test("draftToRecipe: a full draft becomes a recipe the site accepts unchanged", () => {
  const { recipe, errors } = draftToRecipe(
    draft({
      ingredients: " - 2 eggs \n\n• salt\nsalt\n",
      steps: [step({ text: " Fry. ", note: "Low heat.", image: PHOTO, imageAlt: "Pan" }), step(), step({ text: "Serve." })],
    }),
    NOW,
  );
  assert.deepEqual(errors, {});
  assert.deepEqual(recipe, {
    slug: "egg-toast",
    title: "Egg Toast",
    category: "breakfast",
    intro: "Eggs on toast.",
    image: PHOTO,
    imageAlt: "Eggs on toast",
    prepMinutes: 5,
    cookMinutes: 0,
    serves: "2",
    ingredients: ["2 eggs", "salt", "salt"],
    steps: [{ text: "Fry.", note: "Low heat.", image: PHOTO, imageAlt: "Pan" }, { text: "Serve." }],
    publishedAt: NOW,
  });
  const { slug, ...data } = recipe;
  assert.deepEqual(toRecipe(slug, data), recipe);
});

test("draftToRecipe: an empty photo description uses the title", () => {
  assert.equal(draftToRecipe(draft({ imageAlt: " " }), NOW).recipe.imageAlt, "Egg Toast");
});

test("draftToRecipe: an empty form reports every required field", () => {
  const { recipe, errors } = draftToRecipe(emptyDraft(), NOW);
  assert.equal(recipe, null);
  assert.deepEqual(Object.keys(errors), [
    "title", "category", "intro", "image", "prepMinutes", "cookMinutes", "serves", "ingredients", "steps.0.text",
  ]);
});

test("draftToRecipe: points at the exact problem", () => {
  const keys = (values) => Object.keys(draftToRecipe(draft(values), NOW).errors);
  assert.deepEqual(keys({ title: "ラーメン" }), ["title"]);
  assert.deepEqual(keys({ prepMinutes: "-5" }), ["prepMinutes"]);
  assert.deepEqual(keys({ cookMinutes: "1.5" }), ["cookMinutes"]);
  assert.deepEqual(keys({ steps: [step({ text: "Fry." }), step({ note: "Only a note" })] }), ["steps.1.text"]);
  assert.deepEqual(keys({ steps: [step({ text: "Fry.", image: "eggs.jpg" })] }), ["steps.0.image"]);
});
