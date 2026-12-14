import Link from "next/link";
import { LuArrowRight } from "react-icons/lu";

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
      className="relative overflow-hidden bg-slate-950 min-h-[100svh] flex items-end md:items-center pt-20 pb-20 sm:pt-28 sm:pb-24 md:pb-14"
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

      {/* Directional Scrim: Bottom-Up on Mobile, Left-to-Right on Desktop (Keeps Video Clear) */}
      <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent md:bg-gradient-to-r md:from-slate-950/80 md:via-slate-950/35 md:to-transparent" />

      <div className="relative z-20 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-xl text-left">
          <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.08] drop-shadow-[0_2px_12px_rgba(2,6,23,0.6)]">
            {title}
          </h1>

          <p className="mt-3 sm:mt-4 max-w-md text-xs sm:text-base md:text-lg text-slate-100/95 leading-relaxed drop-shadow-[0_1px_8px_rgba(2,6,23,0.55)]">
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
    </section>
  );
}
