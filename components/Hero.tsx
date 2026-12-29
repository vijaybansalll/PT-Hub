"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import { LuArrowRight } from "react-icons/lu";
import StaggerTitle from "@/components/StaggerTitle";

interface HeroProps {
  title?: string;
  description?: string;
}

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export default function Hero({
  title = "Modern style, honestly shown.",
  description = "Dresses, jewellery, and smart home finds with real video previews.",
}: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = Boolean(useReducedMotion());

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    mass: 0.4,
  });
  const parallaxY = useTransform(smoothProgress, [0, 1], ["0%", "10%"]);

  return (
    <section
      ref={sectionRef}
      id="hero-section"
      className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-[#11161e]"
    >
      {/* Single high-res daylight hero image with Motion scroll parallax */}
      <motion.div
        style={reducedMotion ? undefined : { y: parallaxY }}
        animate={reducedMotion ? undefined : { scale: [1.01, 1.055, 1.01] }}
        transition={
          reducedMotion
            ? undefined
            : { duration: 22, repeat: Infinity, ease: "easeInOut" }
        }
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden will-change-transform"
      >
        <Image
          src="/assets/images/bg-hero.jpg"
          alt="Powder blue silk draped on sunlit marble with crystal pendant and earrings"
          fill
          loading="eager"
          fetchPriority="high"
          quality={80}
          sizes="100vw"
          className="object-cover object-center"
        />
      </motion.div>

      {/* Balanced contrast scrims */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-28 bg-gradient-to-b from-[#11161e]/60 to-transparent" />
      <div className="pointer-events-none absolute inset-0 z-10 bg-[#11161e]/42" />

      {/* Centered, compact hero lockup */}
      <div className="relative z-20 mx-auto w-full max-w-2xl px-[var(--gutter)] text-center">
        <StaggerTitle
          as="h1"
          immediate
          text={title}
          className="font-display text-[clamp(2.25rem,5vw,4.25rem)] font-normal leading-[1.02] tracking-[-0.03em] text-[#f6f5f1]"
        />

        <motion.p
          initial={reducedMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            reducedMotion
              ? { duration: 0 }
              : { duration: 0.85, delay: 0.14, ease: EASE_OUT }
          }
          className="mx-auto mt-3.5 max-w-md text-sm font-light leading-relaxed text-[#f6f5f1]/90 sm:mt-4 sm:text-base"
        >
          {description}
        </motion.p>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={
            reducedMotion
              ? { duration: 0 }
              : { duration: 0.85, delay: 0.24, ease: EASE_OUT }
          }
          className="mt-6 flex justify-center sm:mt-7"
        >
          <Link
            href="/products"
            className="btn-flood inline-flex items-center gap-2.5 rounded-sm bg-[#f6f5f1] px-6 py-3 text-sm font-semibold tracking-[-0.01em] text-[#11161e] [--flood-bg:#2563eb] [--flood-fg:#ffffff]"
          >
            <span>Shop collection</span>
            <LuArrowRight className="btn-arrow h-4 w-4" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
