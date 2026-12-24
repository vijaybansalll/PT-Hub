"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LuArrowRight } from "react-icons/lu";
import { usePage } from "@/lib/engine/next";
import StaggerTitle from "@/components/StaggerTitle";
import { cn } from "@/app/utils/cn";

gsap.registerPlugin(ScrollTrigger);

interface StoryChapter {
  id: string;
  title: string;
  summary: string;
  detail: string;
  href: string;
  linkLabel: string;
  image: string;
  alt: string;
}

const CHAPTERS: StoryChapter[] = [
  {
    id: "dresses",
    title: "Fabric that moves before you buy it.",
    summary:
      "Flat catalog photos hide weight, sheen, and fall. Every dress here is filmed handheld in ordinary daylight so you see how the cloth actually drapes.",
    detail: "Everyday sets, pastel suits, and festive silhouettes.",
    href: "/products?category=Dresses",
    linkLabel: "Browse dresses",
    image: "/assets/images/bg-dresses.jpg",
    alt: "Showroom display of pastel and ivory dresses on brass racks",
  },
  {
    id: "jewellery",
    title: "Shine judged without studio filters.",
    summary:
      "Artificial jewellery should look convincing at close range. We tilt each kundan choker, pearl drop, and bangle under real light so stone setting and finish stay honest.",
    detail: "Lightweight wearability for weddings, festivals, and gifting.",
    href: "/products?category=Jewellery",
    linkLabel: "Browse jewellery",
    image: "/assets/images/bg-jewellery.jpg",
    alt: "Kundan and pearl statement necklace set resting on silk cloth",
  },
  {
    id: "utilities",
    title: "Practical objects worth shelf space.",
    summary:
      "From airtight kitchen canisters to compact desk trays and beauty helpers, every Chinese find is tested at our counter before we list a single clip.",
    detail: "Clever storage and daily helpers picked for build quality.",
    href: "/products?category=Utilities",
    linkLabel: "Browse Chinese finds",
    image: "/assets/images/bg-chinese-finds.jpg",
    alt: "Airtight kitchen canisters, desk trays, and phone stand on a stone counter",
  },
];

export default function ShowroomStory() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  usePage(() => {
    const root = containerRef.current;
    if (!root) return;

    const nodes = root.querySelectorAll<HTMLElement>("[data-story-chapter]");
    nodes.forEach((node, idx) => {
      ScrollTrigger.create({
        trigger: node,
        start: "top 58%",
        end: "bottom 42%",
        onToggle: (self) => {
          if (self.isActive) setActiveIndex(idx);
        },
      });
    });
  });

  return (
    <section
      ref={containerRef}
      aria-label="Inside the showroom"
      className="border-t border-[var(--c-line)] bg-[#efede6]"
    >
      <div className="mx-auto w-full max-w-[1440px] px-[var(--gutter)] py-16 sm:py-24 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Desktop sticky photographic stage */}
          <div className="hidden lg:block lg:col-span-6 sticky top-28">
            <div className="relative aspect-[4/5] max-h-[680px] w-full overflow-hidden rounded-md bg-[#11161e]">
              {CHAPTERS.map((chapter, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <div
                    key={chapter.id}
                    aria-hidden={!isActive}
                    className={cn(
                      "absolute inset-0 transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
                      isActive
                        ? "opacity-100 scale-100 z-10"
                        : "opacity-0 scale-[1.04] z-0 pointer-events-none",
                    )}
                  >
                    <Image
                      src={chapter.image}
                      alt={chapter.alt}
                      fill
                      sizes="(max-width: 1440px) 48vw, 680px"
                      className="object-cover object-center"
                    />
                  </div>
                );
              })}

              {/* Minimal chapter progress indicator */}
              <div className="absolute bottom-5 left-5 right-5 z-20 flex items-center gap-2">
                {CHAPTERS.map((chapter, idx) => (
                  <button
                    key={chapter.id}
                    type="button"
                    aria-label={`Jump to ${chapter.linkLabel}`}
                    onClick={() => setActiveIndex(idx)}
                    className={cn(
                      "h-1 flex-1 rounded-full transition-all duration-500 cursor-pointer",
                      idx === activeIndex ? "bg-white" : "bg-white/35",
                    )}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Scrolling editorial chapters */}
          <div className="lg:col-span-6 divide-y divide-[var(--c-line)]">
            {CHAPTERS.map((chapter, idx) => {
              const isActive = idx === activeIndex;
              return (
                <article
                  key={chapter.id}
                  data-story-chapter
                  className={cn(
                    "py-10 sm:py-14 lg:py-28 first:pt-0 lg:first:pt-12 last:pb-0 transition-opacity duration-500",
                    isActive ? "lg:opacity-100" : "lg:opacity-45",
                  )}
                >
                  {/* Mobile inline image */}
                  <div className="lg:hidden relative aspect-[4/3] w-full overflow-hidden rounded-md mb-6 bg-[#11161e]">
                    <Image
                      src={chapter.image}
                      alt={chapter.alt}
                      fill
                      sizes="100vw"
                      className="object-cover object-center"
                    />
                  </div>

                  <StaggerTitle
                    text={chapter.title}
                    className="font-display text-[clamp(1.85rem,3.4vw,3.1rem)] leading-[1.05] tracking-[-0.028em] text-[#11161e]"
                  />

                  <p className="mt-4 sm:mt-5 text-base sm:text-lg text-[var(--c-muted)] leading-[1.6] max-w-lg">
                    {chapter.summary}
                  </p>

                  <p className="mt-3 text-sm font-medium text-[#11161e]/80">
                    {chapter.detail}
                  </p>

                  <div className="mt-6">
                    <Link
                      href={chapter.href}
                      className="inline-link inline-flex items-center gap-2 text-sm font-semibold text-[#11161e] group"
                    >
                      <span>{chapter.linkLabel}</span>
                      <LuArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
