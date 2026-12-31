# Admin add-recipe Implementation Plan

**Goal:** a signed-in admin can add a recipe at `/admin`.
**Architecture:** a pure draft checker (`recipe-draft.ts`), a thin Firebase layer (`admin.ts`) and a client form. Rules do the enforcing.
**Spec:** `docs/superpowers/specs/2026-12-31-admin-add-recipe-design.md`

**Constraints:** no new dependencies, no local server, no admin email in the repo.

**Review focus:** Unsplash page links, titles with accents or no Latin letters, repeated ingredients, a step with a note but no text, a title already used by a starter recipe.

- [x] `src/lib/select.ts`: `withStarters(stored, starters)`; use it in `getRecipes()`. Test in `tests/admin.test.mjs`.
- [x] `src/lib/recipe-draft.ts`: `slugify(title)`, `checkPhotoUrl(url)`, `draftToRecipe(draft, publishedAt)`. Tests first.
- [x] `src/lib/admin.ts`: `watchUser`, `signIn`, `signOutUser`, `canAddRecipes`, `addRecipe`.
- [x] `src/app/admin/page.tsx`, `src/components/admin/AdminGate.tsx`, `RecipeForm.tsx`.
- [x] README: rules and set-up. Then test, lint, typecheck, build, push.
