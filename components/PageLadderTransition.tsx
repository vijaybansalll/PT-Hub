"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";

const LADDER_RUNGS = 5;
const RUNG_STAGGER = 0.038;
const COVER_DURATION = 0.34;
const REVEAL_DURATION = 0.42;
const LADDER_EASE = [0.76, 0, 0.24, 1] as const;

const TOTAL_COVER_MS = Math.round(
  (COVER_DURATION + (LADDER_RUNGS - 1) * RUNG_STAGGER) * 1000,
);
const TOTAL_REVEAL_MS = Math.round(
  (REVEAL_DURATION + (LADDER_RUNGS - 1) * RUNG_STAGGER) * 1000,
);
const ROUTE_WAIT_FALLBACK_MS = 4000;

type LadderPhase = "idle" | "covering" | "waiting" | "revealing";

/**
 * Synchronized 5-column architectural ladder transition matching realestate-next.
 * Styled in ptHub's clean white surface, hairline column dividers, and #2563eb logo blue bars.
 */
export function PageLadderTransition() {
  const pathname = usePathname();
  const router = useRouter();
  const reducedMotion = Boolean(useReducedMotion());

  const [phase, setPhase] = useState<LadderPhase>("idle");

  const phaseRef = useRef<LadderPhase>("idle");
  const targetHrefRef = useRef<string | null>(null);
  const targetPathRef = useRef<string | null>(null);
  const hasPushedRef = useRef(false);
  const coverTimerRef = useRef<number | null>(null);
  const revealTimerRef = useRef<number | null>(null);
  const waitFallbackTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const currentPathnameRef = useRef(pathname);

  const setPhaseSync = useCallback((next: LadderPhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const clearAllTimers = useCallback(() => {
    if (coverTimerRef.current !== null) {
      window.clearTimeout(coverTimerRef.current);
      coverTimerRef.current = null;
    }
    if (revealTimerRef.current !== null) {
      window.clearTimeout(revealTimerRef.current);
      revealTimerRef.current = null;
    }
    if (waitFallbackTimerRef.current !== null) {
      window.clearTimeout(waitFallbackTimerRef.current);
      waitFallbackTimerRef.current = null;
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const startReveal = useCallback(() => {
    clearAllTimers();
    if (!window.location.hash) {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "instant" as ScrollBehavior,
      });
    }

    // Wait 2 animation frames behind the closed slats so the new route paints cleanly
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = window.requestAnimationFrame(() => {
        setPhaseSync("revealing");
        revealTimerRef.current = window.setTimeout(() => {
          targetHrefRef.current = null;
          targetPathRef.current = null;
          hasPushedRef.current = false;
          setPhaseSync("idle");
        }, TOTAL_REVEAL_MS + 40);
      });
    });
  }, [clearAllTimers, setPhaseSync]);

  const navigateWithLadder = useCallback(
    (href: string) => {
      if (reducedMotion) return false;

      let parsed: URL;
      try {
        parsed = new URL(href, window.location.href);
      } catch {
        return false;
      }

      if (
        parsed.origin !== window.location.origin ||
        parsed.pathname === window.location.pathname
      ) {
        return false;
      }

      // Skip ladder transition when moving inside admin dashboard tools
      if (
        parsed.pathname.startsWith("/dashboard") &&
        window.location.pathname.startsWith("/dashboard")
      ) {
        return false;
      }

      const nextHref = parsed.pathname + parsed.search + parsed.hash;
      router.prefetch(nextHref);

      targetHrefRef.current = nextHref;
      targetPathRef.current = parsed.pathname;

      if (phaseRef.current === "waiting") {
        clearAllTimers();
        hasPushedRef.current = true;
        router.push(nextHref);
        waitFallbackTimerRef.current = window.setTimeout(() => {
          if (phaseRef.current === "waiting") startReveal();
        }, ROUTE_WAIT_FALLBACK_MS);
        return true;
      }

      if (phaseRef.current === "covering") {
        return true;
      }

      if (phaseRef.current === "revealing") {
        clearAllTimers();
        hasPushedRef.current = true;
        router.push(nextHref);
        setPhaseSync("idle");
        return true;
      }

      clearAllTimers();
      hasPushedRef.current = false;
      setPhaseSync("covering");

      coverTimerRef.current = window.setTimeout(() => {
        const finalHref = targetHrefRef.current;
        if (!finalHref) {
          setPhaseSync("idle");
          return;
        }

        setPhaseSync("waiting");
        if (!hasPushedRef.current) {
          hasPushedRef.current = true;
          router.push(finalHref);
        }

        if (currentPathnameRef.current === targetPathRef.current) {
          startReveal();
          return;
        }

        waitFallbackTimerRef.current = window.setTimeout(() => {
          if (phaseRef.current === "waiting") {
            startReveal();
          }
        }, ROUTE_WAIT_FALLBACK_MS);
      }, TOTAL_COVER_MS + 20);

      return true;
    },
    [clearAllTimers, reducedMotion, router, setPhaseSync, startReveal],
  );

  useEffect(() => {
    currentPathnameRef.current = pathname;

    if (reducedMotion) {
      clearAllTimers();
      if (phaseRef.current !== "idle") setPhaseSync("idle");
      return;
    }

    if (phaseRef.current === "waiting") {
      if (!targetPathRef.current || pathname === targetPathRef.current) {
        startReveal();
      }
    }
  }, [clearAllTimers, pathname, reducedMotion, setPhaseSync, startReveal]);

  useEffect(() => {
    if (reducedMotion) return;

    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const anchor = (event.target as HTMLElement | null)?.closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        anchor.target === "_blank" ||
        anchor.hasAttribute("download") ||
        anchor.hasAttribute("data-no-transition")
      ) {
        return;
      }

      if (navigateWithLadder(anchor.href)) {
        event.preventDefault();
      }
    };

    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
      clearAllTimers();
    };
  }, [clearAllTimers, navigateWithLadder, reducedMotion]);

  if (phase === "idle" || reducedMotion) {
    return null;
  }

  const targetY = phase === "revealing" ? "-100%" : "0%";
  const isAnimated = phase === "covering" || phase === "revealing";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[200] grid grid-cols-5 overflow-hidden"
    >
      {Array.from({ length: LADDER_RUNGS }, (_, index) => {
        const delay = isAnimated ? index * RUNG_STAGGER : 0;
        const duration =
          phase === "revealing"
            ? REVEAL_DURATION
            : phase === "covering"
              ? COVER_DURATION
              : 0;

        return (
          <motion.div
            key={index}
            initial={{ y: "100%" }}
            animate={{ y: targetY }}
            transition={{
              duration,
              delay,
              ease: LADDER_EASE,
            }}
            className="relative h-full w-full transform-gpu bg-white will-change-transform"
          >
            {index > 0 && (
              <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-px bg-[#11161e]/10" />
            )}
            {index < LADDER_RUNGS - 1 && (
              <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-px bg-[#11161e]/10" />
            )}
            <div className="absolute inset-x-0 top-0 h-0.5 bg-[#2563eb]/85" />
            <div className="absolute inset-x-0 bottom-0 h-0.5 bg-[#2563eb]/45" />
          </motion.div>
        );
      })}
    </div>
  );
}

export default PageLadderTransition;
