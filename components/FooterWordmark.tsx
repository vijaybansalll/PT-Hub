"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { HiMiniShoppingBag } from "react-icons/hi2";

const LETTERS = [
  { char: "p", weightClass: "font-bold text-[#11161e]" },
  { char: "t", weightClass: "font-bold text-[#11161e]" },
  { char: "H", weightClass: "font-light text-[#2563eb]" },
  { char: "u", weightClass: "font-light text-[#2563eb]" },
  { char: "b", weightClass: "font-light text-[#2563eb]" },
];

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export default function FooterWordmark() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(wrapRef, { once: true, amount: 0.25 });
  const reducedMotion = Boolean(useReducedMotion());

  const show = reducedMotion || isInView;

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="select-none overflow-hidden pb-6 pt-8"
    >
      <div className="inline-flex items-baseline gap-[0.06em] font-sans text-[clamp(3.75rem,16vw,13.5rem)] leading-[0.86] tracking-[-0.04em]">
        <span className="inline-block overflow-hidden pb-[0.08em]">
          <motion.span
            initial={reducedMotion ? false : { y: "112%", opacity: 0 }}
            animate={show ? { y: "0%", opacity: 1 } : { y: "112%", opacity: 0 }}
            transition={
              reducedMotion
                ? { duration: 0 }
                : { duration: 0.85, delay: 0, ease: EASE_OUT }
            }
            className="mr-[0.08em] inline-flex translate-y-[0.08em] items-center text-[#2563eb] will-change-transform"
          >
            <HiMiniShoppingBag className="h-[0.76em] w-[0.76em]" />
          </motion.span>
        </span>

        {LETTERS.map((item, idx) => (
          <span
            key={item.char + idx}
            className="-mb-[0.08em] inline-block overflow-hidden pb-[0.08em]"
          >
            <motion.span
              initial={reducedMotion ? false : { y: "112%", opacity: 0 }}
              animate={
                show ? { y: "0%", opacity: 1 } : { y: "112%", opacity: 0 }
              }
              whileHover={reducedMotion ? undefined : { y: -8 }}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : {
                      duration: 0.85,
                      delay: (idx + 1) * 0.055,
                      ease: EASE_OUT,
                    }
              }
              className={`inline-block will-change-transform ${item.weightClass}`}
            >
              {item.char}
            </motion.span>
          </span>
        ))}
      </div>
    </div>
  );
}
