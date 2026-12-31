const MAX_LENGTH = 200;
const SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** A light shape check; the Firestore rule for `recipeSubscribers` repeats it. */
export function isValidEmail(value: string): boolean {
  const email = value.trim();
  return email.length > 0 && email.length <= MAX_LENGTH && SHAPE.test(email);
}
