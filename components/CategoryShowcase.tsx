"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { LuArrowUpRight, LuGem, LuShirt, LuWandSparkles } from "react-icons/lu";
import { cn } from "@/app/utils/cn";

interface CategoryCardItem {
  key: string;
  eyebrow: string;
  title: string;
  description: string;
  cta: string;
  href: string;
  bgImage: string;
  bgAlt: string;
  icon: React.ComponentType<{ className?: string }>;
  borderClass: string;
  iconWrapClass: string;
  eyebrowClass: string;
  ctaClass: string;
}

const SHOWCASE_CATEGORIES: CategoryCardItem[] = [
  {
    key: "Dresses",
    eyebrow: "Signature Wardrobe",
    title: "Women's Dresses",
    description:
      "Flowy silhouettes, festive boutique suits, and chic everyday dresses in soft, breathable fabrics.",
    cta: "Shop Dresses",
    href: "/products?category=Dresses",
    bgImage: "/assets/images/bg-dresses.jpg",
    bgAlt: "Women's boutique dresses displayed in natural light",
    icon: LuShirt,
    borderClass: "border-sky-200/90 hover:border-blue-400",
    iconWrapClass: "bg-blue-600 text-white shadow-md shadow-blue-600/25",
    eyebrowClass: "text-blue-800 bg-white/95 border-blue-200/80",
    ctaClass: "text-blue-700 group-hover:text-blue-800",
  },
  {
    key: "Jewellery",
    eyebrow: "Statement Shine",
    title: "Artificial Jewellery",
    description:
      "Lightweight kundan sets, pearl drops, and modern imitation pieces that bring effortless radiance.",
    cta: "Shop Jewellery",
    href: "/products?category=Jewellery",
    bgImage: "/assets/images/bg-jewellery.jpg",
    bgAlt: "Handcrafted artificial kundan and pearl jewellery on silk",
    icon: LuGem,
    borderClass: "border-indigo-200/90 hover:border-indigo-400",
    iconWrapClass: "bg-indigo-600 text-white shadow-md shadow-indigo-600/25",
    eyebrowClass: "text-indigo-800 bg-white/95 border-indigo-200/80",
    ctaClass: "text-indigo-700 group-hover:text-indigo-800",
  },
  {
    key: "Utilities",
    eyebrow: "Viral Imports",
    title: "Chinese Products",
    description:
      "Clever aesthetic organizers, smart beauty & kitchen helpers, and daily space-saving innovations.",
    cta: "Shop Chinese Finds",
    href: "/products?category=Utilities",
    bgImage: "/assets/images/bg-chinese-finds.jpg",
    bgAlt: "Modern Chinese smart home and kitchen utility products",
    icon: LuWandSparkles,
    borderClass: "border-cyan-200/90 hover:border-cyan-400",
    iconWrapClass: "bg-cyan-700 text-white shadow-md shadow-cyan-700/25",
    eyebrowClass: "text-cyan-900 bg-white/95 border-cyan-200/80",
    ctaClass: "text-cyan-800 group-hover:text-cyan-900",
  },
];

export default function CategoryShowcase() {
  return (
    <section className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8 pt-5 sm:pt-10 md:pt-12 pb-4 sm:pb-8 md:pb-12">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-6">
        {SHOWCASE_CATEGORIES.map((item, idx) => {
          const Icon = item.icon;
          return (
            <motion.div
              key={item.key}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
            >
              <Link
                href={item.href}
                className={cn(
                  "group relative flex h-full min-h-0 sm:min-h-[240px] flex-col justify-between overflow-hidden rounded-2xl sm:rounded-3xl border p-4 sm:p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-950/10 bg-white",
                  item.borderClass,
                )}
              >
                {/* Contextual Category Background Photo */}
                <Image
                  src={item.bgImage}
                  alt={item.bgAlt}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover object-center transition-transform duration-700 group-hover:scale-105 opacity-45"
                />

                {/* Readable Blue-Tinted Frosted Scrim */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white/95 via-white/85 to-blue-50/75" />

                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-2.5">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full border px-2.5 py-0.5 sm:px-3 sm:py-1 text-[10px] sm:text-[11px] font-semibold tracking-wide shadow-2xs",
                        item.eyebrowClass,
                      )}
                    >
                      {item.eyebrow}
                    </span>
                    <div
                      className={cn(
                        "flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl sm:rounded-2xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3",
                        item.iconWrapClass,
                      )}
                    >
                      <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                  </div>

                  <h2 className="mt-3 sm:mt-5 font-display text-xl sm:text-[28px] font-bold text-slate-900 tracking-tight">
                    {item.title}
                  </h2>
                  <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed font-medium line-clamp-2 sm:line-clamp-none">
                    {item.description}
                  </p>
                </div>

                <div
                  className={cn(
                    "relative z-10 mt-3 sm:mt-6 inline-flex items-center gap-1 text-xs sm:text-sm font-bold",
                    item.ctaClass,
                  )}
                >
                  <span>{item.cta}</span>
                  <LuArrowUpRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
