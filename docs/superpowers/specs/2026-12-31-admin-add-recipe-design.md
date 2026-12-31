# Admin page: add a recipe

**Why:** add recipes without touching code or the Firebase console.

**Approaches:** photos by pasted link (picked: matches the current Unsplash photos, no set-up) or by upload (needs Firebase Storage, its own rules and possibly a paid plan).

**Design**
- `/admin`: not linked from the site, `noindex`. Google sign-in; Firestore rules allow one verified email to create recipes. Bella Pizza's `isAdmin` flag is not used, because its browser code sets it.
- One form: title, category, intro, photo link with preview, photo description, prep and cook minutes, servings, ingredients (one per line), steps (add, remove, reorder; optional note and photo).
- The document id comes from the title. A title in use is refused, in the form and by the rules (create only, no update).
- Failures say why and keep what was typed. Success links to the recipe, which appears within a few minutes (page cache).
- Stored recipes and the starter recipes show together. A stored recipe replaces the starter with the same slug.

**Non-goals:** editing, deleting and uploading.

**Builder's calls:** a photo is required (the newest recipe is the landing page pick); `unsplash.com` page links are refused with a hint; access is checked right after sign-in so nobody fills in a form they cannot save; the admin email stays out of this public repo.
