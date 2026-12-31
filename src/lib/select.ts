/** The slug if a category with it exists, otherwise null (meaning "all recipes"). */
export function knownCategory(
  categories: { slug: string }[],
  slug: string | null | undefined,
): string | null {
  if (!slug) return null;
  return categories.some((category) => category.slug === slug) ? slug : null;
}

/** Other recipes to suggest: the same category first, then the rest, in list order. */
export function relatedRecipes<T extends { slug: string; category: string }>(
  recipes: T[],
  current: { slug: string; category: string },
  limit = 3,
): T[] {
  const others = recipes.filter((recipe) => recipe.slug !== current.slug);
  const same = others.filter((recipe) => recipe.category === current.category);
  const rest = others.filter((recipe) => recipe.category !== current.category);
  return [...same, ...rest].slice(0, limit);
}

/** Stored recipes plus the starters; a stored recipe replaces the starter with its slug. */
export function withStarters<T extends { slug: string }>(stored: T[], starters: T[]): T[] {
  const taken = new Set(stored.map((item) => item.slug));
  return [...stored, ...starters.filter((item) => !taken.has(item.slug))];
}
