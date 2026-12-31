import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="flex min-h-[80vh] flex-col items-center justify-center bg-sun px-[var(--gutter)] pt-[var(--header-h)] text-center">
        <p className="label">Page not found</p>
        <h1 className="display mt-5 text-[clamp(2.75rem,8vw,7rem)]">Nothing on this plate.</h1>
        <p className="mt-5 max-w-md text-lg">
          That page does not exist, or the recipe has been taken off the menu.
        </p>
        <Link href="/recipes" className="pill mt-8 bg-ink text-paper hover:bg-accent">
          Browse all recipes
        </Link>
      </main>
    </>
  );
}
