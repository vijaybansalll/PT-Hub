"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useScroll,
  useMotionValueEvent,
  useTransform,
  useSpring,
  useReducedMotion,
} from "framer-motion";
import { LuArrowRight } from "react-icons/lu";
import StaggerTitle from "@/components/StaggerTitle";
import { cn } from "@/app/utils/cn";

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

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export default function ShowroomStory() {
  const containerRef = useRef<HTMLElement>(null);
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const reducedMotion = Boolean(useReducedMotion());

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    mass: 0.4,
  });

  const imageScale = useTransform(smoothProgress, [0, 1], [1.0, 1.08]);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const clamped = Math.max(0, Math.min(0.9999, latest));
    const nextIndex = Math.floor(clamped * CHAPTERS.length);
    setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));
  });

  const jumpToChapter = (idx: number) => {
    setActiveIndex(idx);
    chapterRefs.current[idx]?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "center",
    });
  };

  return (
    <section
      ref={containerRef}
      aria-label="Inside the showroom"
      className="border-t border-[var(--c-line)] bg-[#efede6]"
    >
      <div className="mx-auto w-full max-w-[1440px] px-[var(--gutter)] py-16 sm:py-24 lg:py-28">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-16">
          {/* Desktop sticky full-height photographic stage */}
          <div className="sticky top-20 hidden lg:col-span-6 lg:block">
            <div className="relative h-[calc(100svh-6rem)] min-h-[420px] w-full overflow-hidden rounded-md bg-[#11161e]">
              {CHAPTERS.map((chapter, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <motion.div
                    key={chapter.id}
                    aria-hidden={!isActive}
                    initial={false}
                    animate={{
                      opacity: isActive ? 1 : 0,
                      scale: isActive ? 1 : 1.06,
                      clipPath: isActive
                        ? "inset(0% 0% 0% 0%)"
                        : "inset(6% 0% 6% 0%)",
                    }}
                    transition={
                      reducedMotion
                        ? { duration: 0 }
                        : { duration: 0.72, ease: EASE_OUT }
                    }
                    className={cn(
                      "absolute inset-0 will-change-transform",
                      isActive ? "z-10" : "pointer-events-none z-0",
                    )}
                  >
                    <motion.div
                      style={reducedMotion ? undefined : { scale: imageScale }}
                      className="h-full w-full will-change-transform"
                    >
                      <Image
                        src={chapter.image}
                        alt={chapter.alt}
                        fill
                        sizes="(max-width: 1440px) 48vw, 680px"
                        className="object-cover object-center"
                      />
                    </motion.div>
                  </motion.div>
                );
              })}

              {/* Minimal chapter progress indicator */}
              <div className="absolute bottom-5 left-5 right-5 z-20 flex items-center gap-2">
                {CHAPTERS.map((chapter, idx) => (
                  <button
                    key={chapter.id}
                    type="button"
                    aria-label={`Jump to ${chapter.linkLabel}`}
                    onClick={() => jumpToChapter(idx)}
                    className={cn(
                      "h-1 flex-1 cursor-pointer rounded-full transition-colors duration-300",
                      idx === activeIndex ? "bg-white" : "bg-white/35",
                    )}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Scrolling editorial chapters */}
          <div className="divide-y divide-[var(--c-line)] lg:col-span-6">
            {CHAPTERS.map((chapter, idx) => {
              const isActive = idx === activeIndex;
              return (
                <article
                  key={chapter.id}
                  ref={(el) => {
                    chapterRefs.current[idx] = el;
                  }}
                  data-story-chapter
                  data-story-chapter-index={idx}
                  className={cn(
                    "py-10 transition-opacity duration-500 first:pt-0 last:pb-0 sm:py-14 lg:flex lg:min-h-[70svh] lg:flex-col lg:justify-center lg:py-20",
                    isActive ? "lg:opacity-100" : "lg:opacity-45",
                  )}
                >
                  {/* Mobile inline image with scroll reveal */}
                  <motion.div
                    initial={reducedMotion ? false : { opacity: 0, scale: 1.04 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true, amount: "some" }}
                    transition={
                      reducedMotion
                        ? { duration: 0 }
                        : { duration: 0.72, ease: EASE_OUT }
                    }
                    className="relative mb-6 aspect-[4/3] w-full overflow-hidden rounded-md bg-[#11161e] lg:hidden"
                  >
                    <Image
                      src={chapter.image}
                      alt={chapter.alt}
                      fill
                      sizes="100vw"
                      className="object-cover object-center"
                    />
                  </motion.div>

                  <StaggerTitle
                    text={chapter.title}
                    className="font-display text-[clamp(1.85rem,3.4vw,3.1rem)] leading-[1.05] tracking-[-0.028em] text-[#11161e]"
                  />

                  <p className="mt-4 max-w-lg text-base leading-[1.6] text-[var(--c-muted)] sm:mt-5 sm:text-lg">
                    {chapter.summary}
                  </p>

                  <p className="mt-3 text-sm font-medium text-[#11161e]/80">
                    {chapter.detail}
                  </p>

                  <div className="mt-6">
                    <Link
                      href={chapter.href}
                      className="inline-link group inline-flex items-center gap-2 text-sm font-semibold text-[#11161e]"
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
