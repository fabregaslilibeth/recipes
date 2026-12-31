"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import Logo from "./Logo";

function subscribe(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

const isScrolled = () => window.scrollY > 24;
const notScrolled = () => false;

const navLink = "rounded-full px-3.5 py-2 transition-colors hover:bg-current/10";

/**
 * Fixed site header. With `overlay` it starts clear with white text (for the
 * landing banner) and fills in once the page scrolls. Colours are in
 * globals.css under "Site header".
 */
export default function SiteHeader({ overlay = false }: { overlay?: boolean }) {
  const scrolled = useSyncExternalStore(subscribe, isScrolled, notScrolled);
  const solid = !overlay || scrolled;

  return (
    <header
      data-solid={solid}
      className="site-header fixed inset-x-0 top-0 z-50 flex h-[var(--header-h)] items-center justify-between px-[var(--gutter)]"
    >
      <Link
        href="/"
        className="flex items-center gap-2.5 font-display text-[1.3rem] font-extrabold tracking-tight"
      >
        <Logo className="size-9" />
        seconds pls
      </Link>

      <nav aria-label="Main" className="flex items-center gap-1 text-[0.95rem] font-medium">
        <Link href="/recipes" className={navLink}>
          Recipes
        </Link>
        <Link href="/#categories" className={`${navLink} hidden sm:block`}>
          Categories
        </Link>
        <Link
          href="/#newsletter"
          className="ml-2 hidden rounded-full border border-current px-4 py-2 transition-colors hover:bg-current/10 sm:block"
        >
          Newsletter
        </Link>
      </nav>
    </header>
  );
}
