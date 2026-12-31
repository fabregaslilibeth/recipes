# seconds pls (z-recipes)

A recipes site: landing page, recipes index and single recipe page. Content lives in Firestore, with a local seed as the fallback. Built with Next.js 16 (App Router, Cache Components), Tailwind 4 and Firebase.

## Run it

```bash
npm run dev        # http://localhost:3090
npm test           # data and helper tests (Node test runner)
npm run lint
npm run typecheck
npm run build
```

Node 24 is expected (the tests and the seed script import `.ts` files directly).

## Where things are

| Path | What it holds |
|---|---|
| `src/app/page.tsx` | Landing page: banner, category panels, newsletter |
| `src/app/recipes/page.tsx` | All recipes, with a `?category=` filter |
| `src/app/recipes/[slug]/page.tsx` | Single recipe page |
| `src/components/home/` | The three landing sections and the sign-up form |
| `src/components/DipTitle.tsx` | The big title whose letters sink in the middle |
| `src/lib/recipes.ts` | Cached Firestore reads, with the seed fallback |
| `src/app/admin/page.tsx` | Add a recipe (sign-in needed); the form is in `src/components/admin/` |
| `src/lib/recipe-draft.ts` | Checks the admin form and turns it into a recipe |
| `src/lib/admin.ts` | Google sign-in and saving, used by `/admin` only |
| `src/content/batch.ts` | Prepared recipes; `/admin` lists the ones not on the site yet and saves them in one click |
| `src/lib/normalize.ts` | Cleans up Firestore documents before they reach a page |
| `src/content/seed.ts` | Five categories and ten recipes |
| `src/app/globals.css` | Colour tokens, fonts and the layout rules for the panels, mosaic and recipe grid |

## Firebase

Config is read from `.env.local` (`NEXT_PUBLIC_FIREBASE_*`). The project is `catch-e803b`, which Bella Pizza also uses, so this site only touches collections of its own:

| Collection | Document id | Fields |
|---|---|---|
| `recipeCategories` | slug | `name`, `titleLines` (1 or 2 short strings), `blurb`, `image`, `imageAlt`, `accentImage`, `accentAlt`, `order` |
| `recipes` | slug | `title`, `category` (a category slug), `intro`, `image`, `imageAlt`, `prepMinutes`, `cookMinutes`, `serves`, optional `imageCredit` and `source` (`name`, `url`), `ingredients` (strings), `steps` (`text`, optional `note`, `image`, `imageAlt`), `publishedAt` (ISO date) |
| `recipeSubscribers` | auto | `email`, `source`, `createdAt` |

Pages read `recipes` and `recipeCategories` on the server and cache the result for about a minute. Stored recipes show together with the starters in `src/content/seed.ts`; a stored recipe replaces the starter with the same slug. If a read is refused or fails, the page uses the starters alone, so the site never shows an error because of Firestore. Categories come from Firestore once any are stored, otherwise from the seed. A document without a title, ingredients or steps is skipped.

### Firestore rules

Reads of these collections are refused until rules allow them. Add this inside `match /databases/{database}/documents { ... }` in the Firebase console (Firestore, Rules), next to the existing rules:

```
function isRecipeAdmin() {
  return request.auth != null
    && request.auth.token.email == 'YOUR_GOOGLE_EMAIL'
    && request.auth.token.email_verified == true;
}
match /recipeAdmin/{id} {
  allow read: if isRecipeAdmin();
  allow write: if false;
}
match /recipes/{slug} {
  allow read: if true;
  allow create: if isRecipeAdmin();
  allow update, delete: if false;
}
match /recipeCategories/{slug} {
  allow read: if true;
  allow write: if false;
}
match /recipeSubscribers/{id} {
  allow create: if request.resource.data.keys().hasOnly(['email', 'source', 'createdAt'])
    && request.resource.data.email is string
    && request.resource.data.email.size() <= 200
    && request.resource.data.email.matches('^[^@\\s]+@[^@\\s]+\\.[^@\\s]{2,}$')
    && request.resource.data.source == 'landing'
    && request.resource.data.createdAt == request.time;
  allow read, update, delete: if false;
}
```

Replace `YOUR_GOOGLE_EMAIL` with the admin's address, in lower case. Do not commit it: this repo is public.

### Add recipes at `/admin`

`/admin` is not linked from the site. To make it work, once:

1. Publish the rules above.
2. In Firebase, Authentication, Sign-in method: Google is enabled.
3. In Firebase, Authentication, Settings, Authorized domains: the site's Vercel domain is listed.

The page can only add recipes. The web address comes from the title, and a title already in use is refused. Edit or delete recipes in the Firebase console. The starter recipes are in the code, so they do not need uploading.

### Upload the seed (optional)

Only needed to edit the starter recipes or the categories in the console.

The seed script writes from this machine without signing in, so the rules have to allow writes while it runs. While they do, anyone who knows the project id can write to these two collections, so keep the window short and let it close on its own:

1. In `recipes`, replace `allow create` and `allow update, delete` with one `allow write` line, and in `recipeCategories` change the `allow write` line. Give both a date check that expires tomorrow, for example `request.time < timestamp.date(2026, 11, 22)`, and publish.
2. Run `npm run seed`.
3. Put the original rules back and publish. If you forget, the date check closes them anyway.

Run the seed once. It replaces each document whole, so running it again overwrites any edits made in the console since.

After that, edit recipes in the Firebase console. Changes show on the site within a few minutes.

For a stricter setup, seed with the Firebase Admin SDK and a service-account key instead, which needs no rule change. Sign-ups are open to anyone by design; turn on App Check if spam becomes a problem.

## Plate cut-outs

The landing page categories use round cut-outs (`public/plates/*.webp`, transparent backgrounds) so plates can sit on the morphing colour and cross into the next section. They were made locally from free Unsplash photos shot from above:

1. `scripts/plates/cut_plates.py` finds the plate's circle with OpenCV, masks it with a smooth edge and saves a 760 px PNG (masters kept in `~/zr-assets/plates`, outside the repo).
2. `scripts/plates/webp_plates.py` saves 640 px transparent WebP copies into `public/plates` (about 35 to 95 KB each; the PNGs are 0.5 to 1 MB).

Both need Python 3 with Pillow, NumPy and OpenCV. A category's plates are listed in its `plates` field; a category with none falls back to its photo, cropped round. Each category's layout (spill, stage, pair, tabletop, float) and its scroll drift and turn are set in `src/components/home/CategoryPanels.tsx`; positions are in `globals.css` under "Category panels".

## Notes

- Photos are served straight from `images.unsplash.com`; `src/lib/image-loader.ts` asks it for the right width. Other https hosts work but are not resized.
- An unknown recipe URL shows the not-found page. Because the page shell streams first, the HTTP status is 200 and Next.js adds a `noindex` tag. That is the framework's documented behaviour with Cache Components.
- If styles look stale after editing files from Windows, stop the dev server, delete `.next`, and start it again.
- Design and plan: `docs/superpowers/specs/` and `docs/superpowers/plans/`.
