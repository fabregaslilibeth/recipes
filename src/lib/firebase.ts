import { getApp, getApps, initializeApp } from "firebase/app";
import { getFirestore, setLogLevel, type Firestore } from "firebase/firestore/lite";

/**
 * Firestore Lite talks plain HTTPS with no open stream, which suits server
 * rendering and the one write the browser makes (the newsletter form).
 */
const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

const configured = Boolean(config.apiKey && config.projectId);

// The SDK logs every refused request in full, API key included. Callers
// already report failures in one line, so keep the SDK to real errors.
setLogLevel("error");

/** Null when `.env.local` is missing, so the site still runs from the seed. */
export const db: Firestore | null = configured
  ? getFirestore(getApps().length > 0 ? getApp() : initializeApp(config))
  : null;

export const COLLECTIONS = {
  recipes: "recipes",
  categories: "recipeCategories",
  subscribers: "recipeSubscribers",
} as const;
