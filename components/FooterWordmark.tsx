"use client";

import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HiMiniShoppingBag } from "react-icons/hi2";
import { usePage } from "@/lib/engine/next";
import { prefersReducedMotion } from "@/lib/engine";

gsap.registerPlugin(ScrollTrigger);

const LETTERS = [
  { char: "p", weightClass: "font-bold text-[#11161e]" },
  { char: "t", weightClass: "font-bold text-[#11161e]" },
  { char: "H", weightClass: "font-light text-[#2563eb]" },
  { char: "u", weightClass: "font-light text-[#2563eb]" },
  { char: "b", weightClass: "font-light text-[#2563eb]" },
];

export default function FooterWordmark() {
  const wrapRef = useRef<HTMLDivElement>(null);

  usePage(() => {
    const el = wrapRef.current;
    if (!el || prefersReducedMotion()) return;

    const chars = el.querySelectorAll<HTMLElement>("[data-footer-char]");
    if (!chars.length) return;

    gsap.fromTo(
      chars,
      { yPercent: 112, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: 0.85,
        stagger: 0.055,
        ease: "expo.out",
        scrollTrigger: {
          trigger: el,
          start: "top 92%",
          once: true,
        },
      },
    );
  });

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pt-8 pb-6 overflow-hidden select-none"
    >
      <div className="inline-flex items-baseline gap-[0.06em] font-sans text-[clamp(3.75rem,16vw,13.5rem)] leading-[0.86] tracking-[-0.04em]">
        <span className="inline-block overflow-hidden pb-[0.08em]">
          <span
            data-footer-char
            className="inline-flex items-center text-[#2563eb] mr-[0.08em] translate-y-[0.08em] will-change-transform"
          >
            <HiMiniShoppingBag className="h-[0.76em] w-[0.76em]" />
          </span>
        </span>

        {LETTERS.map((item, idx) => (
          <span
            key={idx}
            className="inline-block overflow-hidden pb-[0.08em] -mb-[0.08em]"
          >
            <span
              data-footer-char
              className={`inline-block will-change-transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-2 ${item.weightClass}`}
            >
              {item.char}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
