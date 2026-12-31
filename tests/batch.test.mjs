import assert from "node:assert/strict";
import { test } from "node:test";

const { batch } = await import("../src/content/batch.ts");
const { categories, recipes: starters } = await import("../src/content/seed.ts");
const { toRecipe } = await import("../src/lib/normalize.ts");
const { checkPhotoUrl, slugify } = await import("../src/lib/recipe-draft.ts");
const { default: imageLoader } = await import("../src/lib/image-loader.ts");

test("batch: every recipe is complete, credited and survives the clean-up unchanged", () => {
  const known = new Set(categories.map((category) => category.slug));
  for (const recipe of batch) {
    const { slug, ...data } = { ...recipe, publishedAt: "2026-12-31T00:00:00.000Z" };
    assert.deepEqual(toRecipe(slug, data), { slug, ...data });
    assert.equal(slug, slugify(recipe.title));
    assert.ok(known.has(recipe.category), `${slug}: category`);
    assert.equal(checkPhotoUrl(recipe.image), "", `${slug}: photo`);
    assert.ok(recipe.source, `${slug}: source`);
    if (recipe.image.includes("wikimedia.org")) assert.ok(recipe.imageCredit, `${slug}: photo credit`);
  }
});

test("batch: no title is used twice or by a starter", () => {
  const slugs = [...batch, ...starters].map((recipe) => recipe.slug);
  assert.equal(new Set(slugs).size, slugs.length);
});

test("toRecipe: drops credits that are not a name with an https link", () => {
  const base = { title: "A", ingredients: ["salt"], steps: ["Stir."] };
  const recipe = toRecipe("a", { ...base, source: { name: "X", url: "javascript:alert(1)" }, imageCredit: "me" });
  assert.ok(!("source" in recipe) && !("imageCredit" in recipe));
});

test("imageLoader: Wikimedia photos use a width it serves, never above the stored one", () => {
  const at = (px) => `https://thumb.wikimedia.org/wikipedia/commons/thumb/8/82/A.jpg/${px}px-A.jpg`;
  assert.equal(imageLoader({ src: at(1920), width: 640 }), at(960));
  assert.equal(imageLoader({ src: at(1920), width: 3840 }), at(1920));
  assert.equal(imageLoader({ src: at(1280), width: 1920 }), at(1280));
});
