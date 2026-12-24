"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LuArrowRight } from "react-icons/lu";
import { usePage } from "@/lib/engine/next";
import { prefersReducedMotion } from "@/lib/engine";

gsap.registerPlugin(ScrollTrigger);

interface HeroProps {
  title?: string;
  description?: string;
}

export default function Hero({
  title = "Modern style, honestly shown.",
  description = "Dresses, jewellery, and smart home finds with real video previews.",
}: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const mediaWrapRef = useRef<HTMLDivElement>(null);

  usePage(() => {
    if (prefersReducedMotion() || !sectionRef.current || !mediaWrapRef.current) {
      return;
    }

    gsap.to(mediaWrapRef.current, {
      yPercent: 10,
      ease: "none",
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top top",
        end: "bottom top",
        scrub: true,
      },
    });
  });

  return (
    <section
      ref={sectionRef}
      id="hero-section"
      className="relative overflow-hidden bg-[#11161e] min-h-[100svh] flex items-center justify-center"
    >
      {/* Single high-res daylight hero image with scroll parallax */}
      <div
        ref={mediaWrapRef}
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <Image
          src="/assets/images/bg-hero.jpg"
          alt="Powder blue silk draped on sunlit marble with crystal pendant and earrings"
          fill
          loading="eager"
          fetchPriority="high"
          quality={80}
          sizes="100vw"
          className="object-cover object-center hero-media-drift"
        />
      </div>

      {/* Balanced contrast scrims */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-28 bg-gradient-to-b from-[#11161e]/60 to-transparent" />
      <div className="pointer-events-none absolute inset-0 z-10 bg-[#11161e]/42" />

      {/* Centered, compact hero lockup */}
      <div className="relative z-20 mx-auto w-full max-w-2xl px-[var(--gutter)] text-center">
        <h1
          data-split="words"
          data-intro
          className="font-display text-[clamp(2.25rem,5vw,4.25rem)] font-normal leading-[1.02] tracking-[-0.03em] text-[#f6f5f1]"
        >
          {title}
        </h1>

        <p
          data-reveal="up"
          data-intro
          data-delay="0.14"
          className="mx-auto mt-3.5 sm:mt-4 max-w-md text-sm sm:text-base text-[#f6f5f1]/90 leading-relaxed font-light"
        >
          {description}
        </p>

        <div
          data-reveal="up"
          data-intro
          data-delay="0.24"
          className="mt-6 sm:mt-7 flex justify-center"
        >
          <Link
            href="/products"
            className="btn-flood inline-flex items-center gap-2.5 rounded-sm bg-[#f6f5f1] text-[#11161e] px-6 py-3 text-sm font-semibold tracking-[-0.01em] [--flood-bg:#2563eb] [--flood-fg:#ffffff]"
          >
            <span>Shop collection</span>
            <LuArrowRight className="btn-arrow h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
