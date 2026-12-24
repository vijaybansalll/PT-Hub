"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { boot, cleanup, enter, onPage, type PageFn } from "./index";

export function Engine({ setup }: { setup?: () => void }) {
  const pathname = usePathname();
  const first = useRef(true);

  useEffect(() => {
    boot(setup);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // PageLadderTransition handles the 5-column curtain and scroll-to-top;
  // re-initialize GSAP reveals, ScrollTrigger, and cursor cleanly on route commit.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    cleanup();
    enter({ scrollTop: false });
  }, [pathname]);

  return null;
}

export function usePage(fn: PageFn) {
  useEffect(() => {
    return onPage(fn);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
