# z-recipes ("Second Helping") design

Date: 2026-11-15. Approved in chat by the owner ("Yes, build it").

## Intent

A recipes site for the portfolio series (`~/z-*`). It has to look designed, not templated, and it has to read its content from Firebase.

## Goals

- Landing page: banner, category section, newsletter sign-up.
- Recipes index with a category filter.
- Single recipe page.
- Recipes, categories and newsletter sign-ups live in Firestore (project `catch-e803b`).

## Non-goals

- Admin screen for adding or editing recipes.
- Accounts, comments, ratings, search.

## Anti-goals

- Reusing the section kit from the sibling sites (marquee, count-up stats, word-scrub reveal, giant footer wordmark).
- Hairline serif display type, script or italic eyebrows (rejected on earlier sites).
- A page that breaks when Firestore refuses a read.

## References (owner's)

| Part | Reference | Taken from it |
|---|---|---|
| Single recipe page | und-ny.com/recipes/egg-sandwitch | Giant centred uppercase title whose letters dip in the middle; left two-thirds tall photo then large numbered steps with photos and notes; right third pinned ingredients with dotted rule and prep / cook / serves row |
| Colour | sweetsalty.info | Coral `#FF9975`, blush `#FFD6D6`, periwinkle `#7875FF`, white, ink `#1A1A1A`, cream `#F8F4EE`, butter `#FDF3DC` |
| Banner | wokculture.com.au | Full-bleed photo, dark overlay, left text: small line, headline, pick row, two buttons |
| Category section | marquet.nyc (menu) | One tall panel per category: "01." number, huge two-line title, blurb and pill button pinned while a portrait photo scrolls past |
| Newsletter | owner's image | Photo mosaic around a cream card with one underlined email field and an arrow button |

## Constraints

- Firestore project `catch-e803b` is shared with Bella Pizza. Collection names must not collide: `recipes`, `recipeCategories`, `recipeSubscribers`.
- Rules currently deny reads of `recipes` and cannot be changed from this machine. The owner pastes the rules block from the README into the console.
- No connected apps. Photos come from images.unsplash.com.
- Next.js 16.4 with Cache Components on (scaffold default). Dev port 3090.

## Approaches

1. **Client-side Firestore reads.** Simple, but pages ship empty and flash, and nothing renders while rules deny reads.
2. **Server reads through Firestore Lite, cached, with a local seed fallback (picked).** Pages are prerendered, a denied or empty read falls back to `src/content/seed.ts`, and the same seed is what the seed script uploads.
3. **Local content only.** Fast, but ignores the Firebase requirement.

## Revision, 2026-11-21 (owner feedback after the first build)

The owner kept the layout and the fonts, and asked for three changes:

- **Colours replaced.** The sweetsalty palette is gone. New palette (my pick, in `src/lib/palette.ts`): cream `#FFF4E2`, sun `#FFC94A`, tomato `#D8321F`, rose `#F9B4C6`, leaf `#BFE3B4`, sky `#BFE1F6`, ink `#1E1512`.
- **Letter-by-letter title animation removed.** The title keeps its dipped shape and now rises in as one block.
- **Scroll colour morph added** (owner's request, seen on Awwwards sites). Below the banner the landing page has one background that fades from each section's colour to the next as that section crosses the middle of the screen. Text colour is picked per section for contrast. See `src/components/ColorMorph.tsx`.

### Second pass, same day

The owner confirmed the morph was the effect they meant, asked for it to be "cooler" and longer, and asked for another palette.

- **Morph is now tied to the scroll.** As the next section rises up the screen the page blends from the current colour into the next, and back again when scrolling up. One blend takes one screen height of scrolling (`MORPH_ZONE` in `src/lib/palette.ts`), and the colour glides after the scroll (`GLIDE_MS` in `ColorMorph.tsx`). Colours are blended in OKLab so the in-between colours stay clean.
- **The header joins in.** Once filled, the site header takes the page colour and its text colour.
- **Second palette** (my pick again): cream `#F6EEE1`, turmeric `#E9A23B`, paprika `#C4472F`, peach rose `#F2B8A8`, aubergine `#3B1D33`, pistachio `#C5D4A0`, ink `#1E1512`. The first-pass palette above is superseded.

## My calls (not decided by the owner)

- Brand name "Second Helping".
- Type: Gabarito for headlines, Instrument Sans for text.
- Five categories and ten original recipes, each matched to a photo that was checked by eye.
- Category bands cycle butter, coral, white, blush, periwinkle.
- Ingredients block is the pinned part of the recipe sidebar; intro and category chip scroll with the page.
- Tests cover the pure logic (seed integrity, title splitting, Firestore document clean-up). Pages are checked in the browser.
