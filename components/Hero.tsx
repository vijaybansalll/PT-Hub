import Link from "next/link";
import { LuArrowRight, LuChevronDown } from "react-icons/lu";

interface HeroProps {
  title?: string;
  description?: string;
}

export default function Hero({
  title = "Modern Style & Everyday Essentials",
  description = "Explore curated women's dresses, artificial jewellery, and smart Chinese lifestyle products.",
}: HeroProps) {
  return (
    <section
      id="hero-section"
      className="relative overflow-hidden bg-slate-950 min-h-[100svh] flex items-center pt-20 pb-20 sm:pt-28 sm:pb-24 md:pb-14"
    >
      {/* Full-Bleed Sharp Background Video */}
      <video
        src="/hero-section.mp4"
        poster="/assets/images/bg-hero.jpg"
        autoPlay
        loop
        muted
        playsInline
        preload="metadata"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-center"
      />

      {/* Subtle Top Edge Scrim for Transparent Navbar Legibility */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-28 bg-gradient-to-b from-slate-950/65 to-transparent" />

      {/* Even, subtle tint keeps the centered copy readable without a visible hotspot */}
      <div className="pointer-events-none absolute inset-0 z-10 bg-slate-950/35" />

      <div className="relative z-20 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-xl text-center">
          <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.08] drop-shadow-[0_2px_12px_rgba(2,6,23,0.6)]">
            {title}
          </h1>

          <p className="mx-auto mt-3 sm:mt-4 max-w-md text-xs sm:text-base md:text-lg text-slate-100/95 leading-relaxed drop-shadow-[0_1px_8px_rgba(2,6,23,0.55)]">
            {description}
          </p>

          <div className="mt-5 sm:mt-7">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-full bg-blue-600 hover:bg-blue-500 px-6 py-2.5 sm:px-8 sm:py-3.5 text-xs sm:text-sm font-bold text-white shadow-lg shadow-slate-950/40 ring-1 ring-white/20 hover:scale-[1.02] active:scale-95 transition-all"
            >
              <span>Shop Collection</span>
              <LuArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Subtle Scroll Cue */}
      <a
        href="#storefront-main"
        aria-label="Scroll to collections"
        className="absolute bottom-5 sm:bottom-7 left-1/2 -translate-x-1/2 z-20 inline-flex flex-col items-center gap-1 text-white/80 hover:text-white transition-colors"
      >
        <span className="text-[10px] font-semibold uppercase tracking-[0.2em] drop-shadow">
          Explore
        </span>
        <LuChevronDown className="h-4 w-4 animate-bounce" />
      </a>
    </section>
  );
}
