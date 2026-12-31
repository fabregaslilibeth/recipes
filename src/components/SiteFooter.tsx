import Link from "next/link";
import { getCategories } from "@/lib/recipes";
import Logo from "./Logo";

const linkClass = "transition-colors duration-300 hover:text-sun";

export default async function SiteFooter() {
  const categories = await getCategories();

  return (
    <footer className="bg-ink text-paper">
      <div className="grid gap-10 px-[var(--gutter)] py-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="flex items-center gap-3 font-display text-3xl font-extrabold tracking-tight"><Logo className="size-11" />seconds pls</p>
          <p className="mt-3 max-w-sm text-paper/70">
            Recipes worth making twice, with clear steps and honest timings.
          </p>
        </div>

        <nav aria-label="Categories" className="lg:col-span-3">
          <p className="label text-sun">Categories</p>
          <ul className="mt-4 space-y-2">
            {categories.map((category) => (
              <li key={category.slug}>
                <Link href={`/recipes?category=${category.slug}`} className={linkClass}>
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Site" className="lg:col-span-2">
          <p className="label text-sun">Explore</p>
          <ul className="mt-4 space-y-2">
            <li>
              <Link href="/recipes" className={linkClass}>
                All recipes
              </Link>
            </li>
            <li>
              <Link href="/#categories" className={linkClass}>
                Categories
              </Link>
            </li>
            <li>
              <Link href="/#newsletter" className={linkClass}>
                Newsletter
              </Link>
            </li>
          </ul>
        </nav>

        <div className="lg:col-span-2">
          <p className="label text-sun">About</p>
          <p className="mt-4 text-paper/70">
            A portfolio concept. Adapted recipes and credited photos link to their source; other photos are from Unsplash.
          </p>
        </div>
      </div>

      <div className="mx-[var(--gutter)] flex flex-wrap justify-between gap-2 border-t-[3px] border-dotted border-paper/30 py-6 text-sm text-paper/60">
        <span>© 2026 seconds pls</span>
        <span>Made with butter.</span>
      </div>
    </footer>
  );
}
