import assert from "node:assert/strict";
import { test } from "node:test";

const { minutesLabel, yieldLabel, totalMinutes, isoDuration } = await import("../src/lib/format.ts");
const { knownCategory, relatedRecipes } = await import("../src/lib/select.ts");
const { isValidEmail } = await import("../src/lib/email.ts");
const { withTimeout } = await import("../src/lib/timeout.ts");

test("withTimeout: passes a result through when it arrives in time", async () => {
  assert.equal(await withTimeout(Promise.resolve(7), 50), 7);
});

test("withTimeout: passes the original failure through", async () => {
  await assert.rejects(withTimeout(Promise.reject(new Error("boom")), 50), /boom/);
});

test("withTimeout: gives up on a request that never answers", async () => {
  const never = new Promise(() => {});
  await assert.rejects(withTimeout(never, 10), /timed out/);
});

test("minutesLabel: minutes, whole hours, hours with minutes, and nothing to cook", () => {
  assert.equal(minutesLabel(45), "45 min");
  assert.equal(minutesLabel(60), "1 hr");
  assert.equal(minutesLabel(75), "1 hr 15 min");
  assert.equal(minutesLabel(0), "None");
});

test("yieldLabel: a bare number serves people, anything else is what the recipe makes", () => {
  assert.deepEqual(yieldLabel("4"), { label: "Serves", value: "4" });
  assert.deepEqual(yieldLabel("18 cookies"), { label: "Makes", value: "18 cookies" });
  assert.deepEqual(yieldLabel("  "), { label: "Serves", value: "-" });
});

test("totalMinutes adds prep and cook time", () => {
  assert.equal(totalMinutes({ prepMinutes: 10, cookMinutes: 15 }), 25);
});

test("isoDuration writes minutes as an ISO 8601 duration", () => {
  assert.equal(isoDuration(25), "PT25M");
  assert.equal(isoDuration(0), "PT0M");
});

test("knownCategory: only slugs that exist count, everything else means all recipes", () => {
  const categories = [{ slug: "mains" }, { slug: "drinks" }];
  assert.equal(knownCategory(categories, "drinks"), "drinks");
  assert.equal(knownCategory(categories, "desserts"), null);
  assert.equal(knownCategory(categories, ""), null);
  assert.equal(knownCategory(categories, null), null);
});

test("relatedRecipes: same category first, never the current recipe, capped at the limit", () => {
  const recipe = (slug, category) => ({ slug, category });
  const all = [
    recipe("a", "mains"),
    recipe("b", "drinks"),
    recipe("c", "mains"),
    recipe("d", "bakes"),
    recipe("e", "mains"),
  ];
  assert.deepEqual(
    relatedRecipes(all, all[0], 3).map((item) => item.slug),
    ["c", "e", "b"],
  );
  assert.deepEqual(relatedRecipes([all[0]], all[0]), []);
});

test("isValidEmail: accepts ordinary addresses, with surrounding spaces", () => {
  assert.equal(isValidEmail("cook@example.com"), true);
  assert.equal(isValidEmail("  first.last+tag@mail.example.co  "), true);
});

test("isValidEmail: rejects empty, malformed and oversized input", () => {
  for (const value of ["", "   ", "cook", "cook@", "@example.com", "cook@example", "co ok@example.com", "cook@@example.com"]) {
    assert.equal(isValidEmail(value), false, `"${value}"`);
  }
  assert.equal(isValidEmail(`${"a".repeat(200)}@example.com`), false);
});
