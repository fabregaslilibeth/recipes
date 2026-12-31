import assert from "node:assert/strict";
import { test } from "node:test";

const { categories, recipes } = await import("../src/content/seed.ts");
const { splitTitle, dipOffsets } = await import("../src/lib/title.ts");
const { toRecipe, toCategory } = await import("../src/lib/normalize.ts");

const UNSPLASH = "https://images.unsplash.com/";

test("seed: slugs are unique and url-safe", () => {
  for (const list of [categories, recipes]) {
    const slugs = list.map((item) => item.slug);
    assert.equal(new Set(slugs).size, slugs.length);
    for (const slug of slugs) assert.match(slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
  }
});

test("seed: five categories, each with one or two title lines of at most 8 characters", () => {
  assert.equal(categories.length, 5);
  for (const category of categories) {
    assert.ok(category.titleLines.length >= 1 && category.titleLines.length <= 2, category.slug);
    for (const line of category.titleLines) assert.ok(line.length <= 8, `${category.slug}: "${line}"`);
    assert.ok(category.image.startsWith(UNSPLASH), category.slug);
    assert.ok(category.accentImage.startsWith(UNSPLASH), category.slug);
  }
});

test("seed: every category has one or two plate cut-outs that exist in public/", async () => {
  const { existsSync } = await import("node:fs");
  for (const category of categories) {
    assert.ok(category.plates.length >= 1 && category.plates.length <= 2, category.slug);
    for (const plate of category.plates) {
      assert.match(plate.src, /^\/plates\/[a-z-]+\.webp$/, `${category.slug}: ${plate.src}`);
      assert.ok(existsSync(new URL(`../public${plate.src}`, import.meta.url)), `${category.slug}: missing ${plate.src}`);
      assert.ok(plate.alt.length > 5, `${category.slug}: alt`);
    }
  }
});

test("toCategory: keeps usable plates, drops broken ones, and allows none", () => {
  const category = toCategory("soups", {
    name: "Soups",
    plates: [
      { src: " /plates/soup.webp ", alt: "A bowl of soup" },
      { src: "", alt: "No source" },
      "not an object",
      { src: "/plates/bread.webp" },
      { src: "/plates/third.webp", alt: "Too many" },
    ],
  });
  assert.deepEqual(category.plates, [
    { src: "/plates/soup.webp", alt: "A bowl of soup" },
    { src: "/plates/bread.webp", alt: "Soups" },
  ]);
  assert.deepEqual(toCategory("plain", { name: "Plain" }).plates, []);
});

test("seed: every recipe is complete and points at a real category", () => {
  const known = new Set(categories.map((category) => category.slug));
  assert.equal(recipes.length, 10);
  for (const recipe of recipes) {
    assert.ok(known.has(recipe.category), `${recipe.slug}: category ${recipe.category}`);
    assert.ok(recipe.ingredients.length >= 5, `${recipe.slug}: ingredients`);
    assert.ok(recipe.steps.length >= 4, `${recipe.slug}: steps`);
    assert.ok(recipe.image.startsWith(UNSPLASH), `${recipe.slug}: image`);
    assert.ok(recipe.intro.length > 40, `${recipe.slug}: intro`);
    assert.ok(!Number.isNaN(Date.parse(recipe.publishedAt)), `${recipe.slug}: publishedAt`);
    for (const step of recipe.steps) {
      if (step.image) assert.ok(step.image.startsWith(UNSPLASH) && step.imageAlt, `${recipe.slug}: step image`);
    }
  }
});

test("seed: every category has at least one recipe", () => {
  for (const category of categories) {
    assert.ok(recipes.some((recipe) => recipe.category === category.slug), category.slug);
  }
});

test("seed: every document survives the Firestore clean-up unchanged", () => {
  for (const recipe of recipes) {
    const { slug, ...data } = recipe;
    assert.deepEqual(toRecipe(slug, data), recipe);
  }
  for (const category of categories) {
    const { slug, ...data } = category;
    assert.deepEqual(toCategory(slug, data), category);
  }
});

test("splitTitle: short titles stay on one line", () => {
  assert.deepEqual(splitTitle("Soy Egg Ramen"), ["Soy Egg Ramen"]);
  assert.deepEqual(splitTitle("  Egg   Toast "), ["Egg Toast"]);
});

test("splitTitle: long titles break into two balanced lines, longer line first on a tie", () => {
  assert.deepEqual(splitTitle("Skillet Roast Chicken"), ["Skillet Roast", "Chicken"]);
  assert.deepEqual(splitTitle("Berry French Toast"), ["Berry French", "Toast"]);
  assert.deepEqual(splitTitle("Strawberry Lime Cooler"), ["Strawberry", "Lime Cooler"]);
});

test("splitTitle: a single long word and an empty title do not break", () => {
  assert.deepEqual(splitTitle("Supercalifragilistic"), ["Supercalifragilistic"]);
  assert.deepEqual(splitTitle(""), [""]);
});

test("dipOffsets: flat at the ends, deepest in the middle", () => {
  assert.deepEqual(dipOffsets(0), []);
  assert.deepEqual(dipOffsets(1), [0]);
  const offsets = dipOffsets(5);
  assert.equal(offsets.length, 5);
  assert.equal(offsets[0], 0);
  assert.equal(offsets[4], 0);
  assert.equal(offsets[2], 1);
  assert.ok(offsets[1] > 0 && offsets[1] < 1);
});

test("toRecipe: rejects documents that cannot be shown", () => {
  assert.equal(toRecipe("x", {}), null);
  assert.equal(toRecipe("x", { title: "No steps", ingredients: ["salt"] }), null);
  assert.equal(toRecipe("x", { title: "No ingredients", steps: ["Stir."] }), null);
  assert.equal(toRecipe("", { title: "No slug", ingredients: ["salt"], steps: ["Stir."] }), null);
});

test("toRecipe: repairs loose documents instead of crashing", () => {
  const recipe = toRecipe("loose", {
    title: "  Loose  ",
    ingredients: ["salt", 7, "", "  pepper "],
    steps: ["Stir.", { text: "Serve.", note: 3, image: "https://example.com/a.jpg" }, { note: "no text" }, null],
    prepMinutes: "12",
    cookMinutes: -4,
    serves: 4,
    publishedAt: { toDate: () => new Date("2026-10-01T00:00:00.000Z") },
  });
  assert.deepEqual(recipe, {
    slug: "loose",
    title: "Loose",
    category: "",
    intro: "",
    image: "",
    imageAlt: "Loose",
    prepMinutes: 12,
    cookMinutes: 0,
    serves: "4",
    ingredients: ["salt", "pepper"],
    steps: [{ text: "Stir." }, { text: "Serve.", image: "https://example.com/a.jpg", imageAlt: "" }],
    publishedAt: "2026-10-01T00:00:00.000Z",
  });
});

test("toCategory: needs a name, falls back to the name for the title", () => {
  assert.equal(toCategory("x", {}), null);
  const category = toCategory("soups", { name: "Soups", order: "3" });
  assert.deepEqual(category.titleLines, ["Soups"]);
  assert.equal(category.order, 3);
  assert.equal(toCategory("late", { name: "Late" }).order, 999);
});
