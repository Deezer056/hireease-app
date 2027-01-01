import Lenis from "lenis";
import { useEffect } from "react";
import { wantsLessMotion } from "./motion";

let glide: Lenis | undefined;

/** Turns the steps of a mouse wheel into one glide. Touch screens keep their own scrolling. */
export function useSmoothScroll() {
  useEffect(() => {
    if (document.documentElement.dataset.motion !== "full") return;
    // `data-motion` already holds the visitor's choice, so Lenis must not decide a second time.
    const lenis = new Lenis({
      lerp: 0.085,
      autoRaf: true,
      respectReducedMotion: false,
      allowNestedScroll: true,
    });
    glide = lenis;
    return () => {
      lenis.destroy();
      if (glide === lenis) glide = undefined;
    };
  }, []);
}

export function scrollToElement(element: HTMLElement) {
  if (glide) {
    // Lenis measures the page a moment late, so something just added would be out of its reach.
    glide.resize();
    glide.scrollTo(element, { duration: 1.4 });
  } else element.scrollIntoView({ behavior: wantsLessMotion() ? "auto" : "smooth" });
}
