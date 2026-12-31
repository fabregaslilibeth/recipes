import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const { COLORS, INK, LIGHT, CATEGORY_BANDS, contrastRatio, readableInk, mixColors, morphColor } = await import(
  "../src/lib/palette.ts"
);

test("contrastRatio: black on white is 21, and order does not matter", () => {
  assert.equal(Math.round(contrastRatio("#000000", "#ffffff")), 21);
  assert.equal(contrastRatio(COLORS.accent, "#ffffff"), contrastRatio("#ffffff", COLORS.accent));
  assert.equal(contrastRatio("#abcdef", "#abcdef"), 1);
});

test("readableInk: dark text on the light colours, light text on the deep ones", () => {
  for (const name of ["paper", "cream", "sun", "rose", "leaf"]) {
    assert.equal(readableInk(COLORS[name]), INK, name);
  }
  for (const name of ["accent", "plum"]) {
    assert.equal(readableInk(COLORS[name]), LIGHT, name);
  }
});

test("readableInk: a colour it cannot read falls back to dark text", () => {
  assert.equal(readableInk(""), INK);
  assert.equal(readableInk("tomato"), INK);
});

test("every section colour is readable with the text colour chosen for it", () => {
  for (const band of [...CATEGORY_BANDS, COLORS.cream, COLORS.paper]) {
    assert.ok(contrastRatio(band, readableInk(band)) >= 4.5, band);
  }
});

test("there is one band colour per seeded category, all different", () => {
  assert.equal(CATEGORY_BANDS.length, 5);
  assert.equal(new Set(CATEGORY_BANDS).size, 5);
});

test("the CSS colour tokens match the palette", () => {
  const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
  for (const [name, value] of Object.entries({ ...COLORS, ink: INK })) {
    assert.match(css, new RegExp(`--color-${name}:\\s*${value};`, "i"), `--color-${name}`);
  }
});

test("mixColors: the ends are the two colours themselves", () => {
  assert.equal(mixColors(COLORS.sun, COLORS.accent, 0), COLORS.sun);
  assert.equal(mixColors(COLORS.sun, COLORS.accent, 1), COLORS.accent);
  assert.equal(mixColors(COLORS.plum, COLORS.plum, 0.5), COLORS.plum);
});

test("mixColors: in between is a new colour, the same from either direction", () => {
  const quarter = mixColors(COLORS.sun, COLORS.plum, 0.25);
  assert.match(quarter, /^#[0-9a-f]{6}$/);
  assert.notEqual(quarter, COLORS.sun);
  assert.notEqual(quarter, COLORS.plum);
  assert.equal(quarter, mixColors(COLORS.plum, COLORS.sun, 0.75));
});

test("mixColors: an amount outside 0 to 1 is clamped, and an unreadable colour gives the other one", () => {
  assert.equal(mixColors(COLORS.sun, COLORS.accent, -2), COLORS.sun);
  assert.equal(mixColors(COLORS.sun, COLORS.accent, 9), COLORS.accent);
  assert.equal(mixColors("nope", COLORS.accent, 0.5), COLORS.accent);
  assert.equal(mixColors(COLORS.sun, "", 0.5), COLORS.sun);
});

const { dissolveInk } = await import("../src/lib/palette.ts");

test("dissolveInk: on every section colour the text is fully solid and sharp", () => {
  assert.deepEqual(dissolveInk(COLORS.cream), { color: "rgb(30 21 18 / 1)", blur: 0 });
  assert.deepEqual(dissolveInk(COLORS.plum), { color: "rgb(255 253 248 / 1)", blur: 0 });
  for (const band of [...CATEGORY_BANDS, COLORS.paper]) {
    assert.match(dissolveInk(band).color, / \/ 1\)$/, band);
    assert.equal(dissolveInk(band).blur, 0, band);
  }
});

test("dissolveInk: part-way between a light and a deep colour the text thins out and blurs, then returns in the other colour", () => {
  const steps = Array.from({ length: 101 }, (_, i) => dissolveInk(mixColors(COLORS.sun, COLORS.plum, i / 100)));
  const alpha = (step) => Number(/\/ ([\d.]+)\)$/.exec(step.color)[1]);

  const faintest = steps.reduce((low, step) => (alpha(step) < alpha(low) ? step : low));
  assert.ok(alpha(faintest) < 0.3, `faintest alpha ${alpha(faintest)}`);
  assert.ok(alpha(faintest) > 0, "never fully invisible");
  assert.ok(faintest.blur > 8, `blur ${faintest.blur}`);

  assert.ok(steps[0].color.startsWith("rgb(30 21 18"), "starts dark");
  assert.ok(steps[100].color.startsWith("rgb(255 253 248"), "ends light");
});

test("dissolveInk: a colour it cannot read gives solid dark text", () => {
  assert.deepEqual(dissolveInk("nope"), { color: "rgb(30 21 18 / 1)", blur: 0 });
});

// morphColor: `top` is where a section's top edge sits in the viewport, in
// pixels. The blend for a section runs while its top edge travels up the screen.
const VIEWPORT = 1000;
const stops = (tops) => [
  { top: tops[0], color: COLORS.cream },
  { top: tops[1], color: COLORS.sun },
  { top: tops[2], color: COLORS.accent },
];

test("morphColor: before the next section reaches the screen, the first colour shows", () => {
  assert.equal(morphColor(stops([0, 1400, 3000]), VIEWPORT), COLORS.cream);
});

test("morphColor: with a section's top edge at the middle of the screen, the blend is halfway", () => {
  assert.equal(morphColor(stops([-900, 500, 2100]), VIEWPORT), mixColors(COLORS.cream, COLORS.sun, 0.5));
});

test("morphColor: once a section's top edge has left the top of the screen, its colour shows in full", () => {
  assert.equal(morphColor(stops([-1500, -100, 1500]), VIEWPORT), COLORS.sun);
  assert.equal(morphColor(stops([-4000, -2600, -1000]), VIEWPORT), COLORS.accent);
});

test("morphColor: the blend moves steadily in one direction as the page scrolls", () => {
  const amounts = [900, 700, 500, 300, 100].map((top) =>
    contrastRatio(morphColor(stops([-900, top, 5000]), VIEWPORT), COLORS.cream),
  );
  for (let i = 1; i < amounts.length; i++) assert.ok(amounts[i] > amounts[i - 1], `step ${i}`);
});

test("morphColor: nothing to blend gives an empty answer, and one section gives its colour", () => {
  assert.equal(morphColor([], VIEWPORT), "");
  assert.equal(morphColor([{ top: 300, color: COLORS.rose }], VIEWPORT), COLORS.rose);
});
