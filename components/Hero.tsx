"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  LuSparkles,
  LuArrowRight,
  LuGem,
  LuShirt,
  LuWandSparkles,
} from "react-icons/lu";

interface HeroProps {
  tag?: string;
  title?: string;
  description?: string;
}

const HIGHLIGHTS = [
  {
    label: "Women's Dresses",
    href: "/products?category=Dresses",
    icon: LuShirt,
    pillClass: "bg-white/90 text-sky-900 border-sky-200 hover:bg-sky-50",
    dotClass: "bg-sky-600",
  },
  {
    label: "Artificial Jewellery",
    href: "/products?category=Jewellery",
    icon: LuGem,
    pillClass: "bg-white/90 text-indigo-900 border-indigo-200 hover:bg-indigo-50",
    dotClass: "bg-indigo-600",
  },
  {
    label: "Chinese Finds",
    href: "/products?category=Utilities",
    icon: LuWandSparkles,
    pillClass: "bg-white/90 text-cyan-900 border-cyan-200 hover:bg-cyan-50",
    dotClass: "bg-cyan-600",
  },
];

export default function Hero({
  tag = "Curated Elegance • Modern Living",
  title = "Dresses, Dazzling Jewellery & Clever Chinese Finds",
  description = "Step into a curated boutique of graceful women's dresses, statement artificial jewellery, and smart Chinese lifestyle products—handpicked to elevate your wardrobe and home.",
}: HeroProps) {
  return (
    <section className="relative overflow-hidden pt-5 pb-6 sm:pt-14 sm:pb-16 lg:pt-20 lg:pb-20 border-b border-blue-100/80">
      {/* Contextual Hero Background Image */}
      <div className="pointer-events-none absolute inset-0 -z-20">
        <Image
          src="/assets/images/bg-hero.jpg"
          alt="Curated boutique backdrop featuring silk fabric, imitation jewellery, and lifestyle decor"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-55"
        />
      </div>

      {/* Professional Blue & Cool Ivory Frosted Overlay */}
      <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-white/85 via-blue-50/78 to-slate-50/95 backdrop-blur-[2px]" />

      <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="mx-auto max-w-4xl text-center flex flex-col items-center"
        >
          {/* Accent Eyebrow Badge */}
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 sm:px-4 sm:py-1.5 text-[10px] sm:text-xs font-semibold text-blue-700 border border-blue-200/80 shadow-xs backdrop-blur-sm">
            <LuSparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-blue-600" />
            <span>{tag}</span>
          </div>

          {/* Editorial Headline */}
          <h1 className="mt-3 sm:mt-5 font-display text-2xl sm:text-5xl lg:text-[64px] font-bold tracking-tight text-slate-900 leading-[1.12] sm:leading-[1.06]">
            {title.split("&")[0]}
            <span className="italic font-semibold bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-600 bg-clip-text text-transparent">
              &amp;{title.split("&")[1] ?? ""}
            </span>
          </h1>

          {/* Subtitle */}
          <p className="mt-2.5 sm:mt-5 max-w-2xl text-xs sm:text-lg text-slate-600 leading-relaxed">
            {description}
          </p>

          {/* Primary & Secondary CTAs */}
          <div className="mt-4 sm:mt-7 flex flex-wrap items-center justify-center gap-2 sm:gap-3.5">
            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 sm:gap-2 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 sm:px-7 sm:py-3.5 text-xs sm:text-sm font-bold text-white shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40 hover:scale-[1.02] active:scale-95 transition-all"
            >
              <span>Shop All Collections</span>
              <LuArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Link>
            <Link
              href="/products?category=Dresses"
              className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/95 hover:bg-blue-50 px-4 py-2.5 sm:px-6 sm:py-3.5 text-xs sm:text-sm font-semibold text-slate-900 shadow-xs transition-all"
            >
              <span>Explore Dresses</span>
            </Link>
          </div>

          {/* Quick Category Pills */}
          <div className="mt-4 sm:mt-7 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2.5">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 sm:px-3.5 sm:py-1.5 text-[10px] sm:text-xs font-semibold transition-all shadow-2xs backdrop-blur-sm ${item.pillClass}`}
                >
                  <span className={`h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-full ${item.dotClass}`} />
                  <Icon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
