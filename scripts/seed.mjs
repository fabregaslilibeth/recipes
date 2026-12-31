// Uploads src/content/seed.ts to Firestore.
// Run with `npm run seed` after the Firestore rules allow writes to
// `recipes` and `recipeCategories` (see README, "Firestore rules").

import { initializeApp } from "firebase/app";
import { doc, getFirestore, setDoc } from "firebase/firestore/lite";

process.loadEnvFile(".env.local");

const { categories, recipes } = await import("../src/content/seed.ts");

const app = initializeApp({
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
});
const db = getFirestore(app);

async function upload(collectionName, items) {
  for (const { slug, ...data } of items) {
    await setDoc(doc(db, collectionName, slug), data);
    console.log(`  ${collectionName}/${slug}`);
  }
}

try {
  console.log(`Seeding ${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID}`);
  await upload("recipeCategories", categories);
  await upload("recipes", recipes);
  console.log(`Done: ${categories.length} categories, ${recipes.length} recipes.`);
} catch (error) {
  if (error?.code === "permission-denied") {
    console.error(
      "\nFirestore refused the write. Open the rules for `recipes` and `recipeCategories` first (README, \"Firestore rules\"), run this again, then close them.",
    );
  } else {
    console.error(error);
  }
  process.exitCode = 1;
}
