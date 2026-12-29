"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { LuArrowUpRight } from "react-icons/lu";
import StaggerTitle from "@/components/StaggerTitle";
import { cn } from "@/app/utils/cn";

interface WorldPanel {
  key: "Dresses" | "Jewellery" | "Utilities";
  title: string;
  subtitle: string;
  href: string;
  image: string;
  alt: string;
}

const WORLDS: WorldPanel[] = [
  {
    key: "Dresses",
    title: "Dresses",
    subtitle: "",
    href: "/products?category=Dresses",
    image: "/assets/images/bg-dresses.jpg",
    alt: "Sunlit showroom racks of pastel blue, ivory, and blush dresses",
  },
  {
    key: "Jewellery",
    title: "Jewellery",
    subtitle: "",
    href: "/products?category=Jewellery",
    image: "/assets/images/bg-jewellery.jpg",
    alt: "Layered kundan and pearl necklace set laid on blue and ivory silk",
  },
  {
    key: "Utilities",
    title: "Chinese Finds",
    subtitle: "",
    href: "/products?category=Utilities",
    image: "/assets/images/bg-chinese-finds.jpg",
    alt: "Minimalist frosted canisters and slate organizers on a sunlit table",
  },
];

export default function CategoryShowcase() {
  const [activeKey, setActiveKey] = useState<WorldPanel["key"]>("Dresses");

  return (
    <section
      id="three-worlds"
      aria-label="Three curated collections"
      className="mx-auto w-full max-w-[1440px] px-[var(--gutter)] pt-16 sm:pt-24 lg:pt-28 pb-8 sm:pb-12"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 sm:pb-10 border-b border-[var(--c-line)]">
        <StaggerTitle
          text="Three rooms, one counter."
          className="font-display text-[clamp(2rem,4vw,3.5rem)] leading-[1.0] tracking-[-0.03em] text-[#11161e]"
        />
        <p className="max-w-md text-sm sm:text-base text-[var(--c-muted)] leading-relaxed">
          Move through each collection and open any piece to inspect its real
          video preview before ordering.
        </p>
      </div>

      {/* Single DOM list: stacked/grid on mobile & tablet, expanding triptych on desktop */}
      <div
        className="mt-6 lg:mt-8 grid grid-cols-1 sm:grid-cols-3 lg:flex lg:h-[540px] gap-4"
        onMouseLeave={() => setActiveKey("Dresses")}
      >
        {WORLDS.map((world) => {
          const isActive = activeKey === world.key;
          return (
            <Link
              key={world.key}
              href={world.href}
              data-cursor="Open"
              onMouseEnter={() => setActiveKey(world.key)}
              onFocus={() => setActiveKey(world.key)}
              className={cn(
                "group relative aspect-[4/3] sm:aspect-[3/4] lg:aspect-auto lg:h-full overflow-hidden rounded-md bg-[#11161e] flex flex-col justify-end transition-[flex-grow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-offset-4",
                isActive ? "lg:flex-[1.8]" : "lg:flex-[0.95]",
              )}
            >
              <Image
                src={world.image}
                alt={world.alt}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 50vw"
                className={cn(
                  "object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  isActive ? "lg:scale-[1.03]" : "lg:scale-100",
                )}
              />
              <div
                className={cn(
                  "pointer-events-none absolute inset-0 bg-gradient-to-t from-[#11161e]/84 via-[#11161e]/22 to-transparent transition-opacity duration-500",
                  isActive ? "opacity-100" : "opacity-85",
                )}
              />

              <div className="relative z-10 p-5 lg:p-7 xl:p-9 text-[#f6f5f1]">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-display text-2xl lg:text-3xl xl:text-4xl leading-[1.03] tracking-[-0.025em]">
                    {world.title}
                  </h3>
                  <span
                    className={cn(
                      "inline-flex h-9 w-9 lg:h-11 lg:w-11 shrink-0 items-center justify-center rounded-sm border border-white/30 bg-white/10 text-white backdrop-blur-xs transition-all duration-300",
                      isActive
                        ? "lg:bg-[#f6f5f1] lg:text-[#11161e] lg:border-transparent"
                        : "group-hover:bg-[#f6f5f1] group-hover:text-[#11161e]",
                    )}
                    aria-hidden="true"
                  >
                    <LuArrowUpRight className="h-4 w-4 lg:h-5 lg:w-5" />
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
