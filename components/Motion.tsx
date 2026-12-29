"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { motion, useMotionValue, useSpring, useReducedMotion } from "framer-motion";

const subscribeFinePointer = (callback: () => void) => {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
};

const getFinePointerSnapshot = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(hover: hover) and (pointer: fine)").matches;

const getServerSnapshot = () => false;

/**
 * Pure Framer Motion pointer follower augmentation (never hides native cursor).
 * Replaces the legacy GSAP/Lenis engine.
 */
export function Motion() {
  const reducedMotion = Boolean(useReducedMotion());
  const isFinePointer = useSyncExternalStore(
    subscribeFinePointer,
    getFinePointerSnapshot,
    getServerSnapshot,
  );
  const [label, setLabel] = useState("");
  const [active, setActive] = useState(false);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const x = useSpring(rawX, { stiffness: 320, damping: 32, mass: 0.6 });
  const y = useSpring(rawY, { stiffness: 320, damping: 32, mass: 0.6 });

  useEffect(() => {
    if (reducedMotion || !isFinePointer) return;

    const handleMove = (e: PointerEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        "[data-cursor]",
      );
      const text = target?.dataset.cursor || "";
      setActive(Boolean(text));
      setLabel((prev) => (prev === text ? prev : text));
    };

    const handleLeave = () => {
      setActive(false);
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.addEventListener("pointerleave", handleLeave);

    return () => {
      window.removeEventListener("pointermove", handleMove);
      document.removeEventListener("pointerleave", handleLeave);
    };
  }, [isFinePointer, rawX, rawY, reducedMotion]);

  if (!isFinePointer || reducedMotion) return null;

  return (
    <motion.div
      id="cursor"
      aria-hidden="true"
      style={{ x, y }}
      className="is-ready pointer-events-none fixed left-0 top-0 z-[85] grid h-0 w-0 place-items-center"
    >
      <motion.span
        initial={false}
        animate={{
          scale: active ? 1 : 0,
          opacity: active ? 1 : 0,
        }}
        transition={{ type: "spring", stiffness: 380, damping: 30, mass: 0.7 }}
        className="grid aspect-square min-w-[5.2rem] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[var(--c-fg)] text-[0.72rem] font-medium tracking-[0.04em] text-[var(--c-bg)] shadow-[0_10px_30px_rgba(17,22,30,0.22)]"
      >
        {label}
      </motion.span>
    </motion.div>
  );
}
