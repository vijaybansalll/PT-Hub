import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";
import Logo from "@/components/Logo";

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="min-h-dvh bg-[var(--c-bg)] text-[var(--c-fg)] flex flex-col justify-between px-[var(--gutter)] py-8 sm:py-12"
    >
      <header className="flex items-center justify-between border-b border-[var(--c-line)] pb-5">
        <Logo />
        <Link
          href="/products"
          className="nav-draw text-sm font-medium text-[var(--c-fg)]"
        >
          Browse Catalog
        </Link>
      </header>

      <section className="mx-auto w-full max-w-5xl py-16 sm:py-24 grid grid-cols-1 md:grid-cols-12 gap-8 items-end">
        <div className="md:col-span-5">
          <p className="font-display text-[clamp(5.5rem,18vw,13rem)] leading-[0.82] tracking-[-0.04em] text-[var(--c-accent)] tabular-nums select-none">
            404
          </p>
        </div>

        <div className="md:col-span-7 space-y-5 pb-2">
          <h1 className="font-display text-[clamp(2rem,4.5vw,3.5rem)] leading-[1.02] tracking-[-0.03em] text-[var(--c-fg)]">
            This shelf is empty.
          </h1>
          <p className="text-base sm:text-lg text-[var(--c-muted)] max-w-md leading-relaxed">
            The piece or page you looked for is not on the counter right now.
            Return to the showroom or open the full catalog.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/"
              className="btn-flood inline-flex items-center gap-2.5 rounded-sm bg-[var(--c-fg)] text-[var(--c-bg)] px-6 py-3 text-sm font-medium [--flood-bg:#2563eb] [--flood-fg:#ffffff]"
            >
              <span>Return Home</span>
              <LuArrowRight className="btn-arrow h-4 w-4" />
            </Link>
            <Link
              href="/products"
              className="inline-link text-sm font-medium text-[var(--c-fg)] ml-2"
            >
              Open full catalog
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-[var(--c-line)] pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[var(--c-muted)]">
        <span>PT Hub, Barnala</span>
        <span>Dresses, artificial jewellery, and smart Chinese finds.</span>
      </footer>
    </main>
  );
}
