import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { initScroll, resetScroll, startScroll, stopScroll } from "./scroll";
import { initReveals } from "./reveal";
import { initCursor, initMagnetic } from "./interactions";
import { prefersReducedMotion } from "./env";

export {
  onScroll,
  scrollState,
  scrollToTarget,
  stopScroll,
  startScroll,
} from "./scroll";
export { ease, isTouch, isMobile, prefersReducedMotion } from "./env";

export type PageFn = (page: {
  intro: gsap.core.Timeline;
  path: string;
}) => void | (() => void);

const pageFns = new Set<PageFn>();
const cleanups: (() => void)[] = [];
let ctx: gsap.Context | null = null;
let intro: gsap.core.Timeline | null = null;
let ready = false;
let booted = false;

export function onPage(fn: PageFn) {
  pageFns.add(fn);
  if (ready) runPageFn(fn);
  return () => {
    pageFns.delete(fn);
  };
}

function runPageFn(fn: PageFn) {
  ctx?.add(() => {
    const c = fn({ intro: intro!, path: window.location.pathname });
    if (typeof c === "function") cleanups.push(c);
  });
}

export function syncFlags() {
  if (typeof document === "undefined") return;
  const h = document.documentElement.classList;
  h.add("js", "is-booted");
  h.toggle("motion", !prefersReducedMotion());
}

function initPage() {
  syncFlags();
  document.getElementById("cursor")?.classList.remove("is-active");
  ctx = gsap.context(() => {
    intro = initReveals(document);
    const magCleanup = initMagnetic(document);
    if (magCleanup) cleanups.push(magCleanup);
  });
  ready = true;
  pageFns.forEach(runPageFn);
  requestAnimationFrame(() => ScrollTrigger.refresh());
}

export function boot(setup?: () => void) {
  if (booted || typeof window === "undefined") return;
  booted = true;
  syncFlags();
  initScroll();
  initCursor();
  setup?.();
  initPage();
  intro?.play();
}

export function cleanup() {
  if (!ready) return;
  ready = false;
  cleanups.splice(0).forEach((c) => c());
  ctx?.revert();
  ctx = null;
}

export function enter({ scrollTop = true } = {}) {
  if (!booted) return;
  cleanup();
  if (scrollTop) resetScroll();
  initPage();
  startScroll();
  intro?.play();
}
