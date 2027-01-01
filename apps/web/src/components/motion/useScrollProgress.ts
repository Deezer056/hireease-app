import { useEffect, useRef } from "react";
import { wantsLessMotion } from "./motion";

const SETTLE_MS = 110;

/** One frame of the glide from `p` to `goal`. Never goes past either of them. */
export function glide(p: number, goal: number, passedMs: number) {
  // A frame can carry a time from just before it was asked for, which makes `passedMs` negative.
  const passed = Math.min(Math.max(passedMs, 0), 50);
  const next = p + (goal - p) * (1 - Math.exp(-passed / SETTLE_MS));
  return Math.abs(goal - next) < 0.0005 ? goal : next;
}

type Span = {
  /** Where the element's top is when progress is 0, as a share of the window height. */
  from: number;
  /** Where its top is when progress reaches 1. */
  to: number;
};

/**
 * Ties an element to the scrollbar: sets `--p` on it from 0 to 1, and back again on the way up.
 * With reduced motion it stays at 1, the finished state.
 */
export function useScrollProgress<T extends HTMLElement>(
  { from, to }: Span,
  onChange?: (progress: number, before: number) => void,
) {
  const ref = useRef<T>(null);
  const tell = useRef(onChange);
  useEffect(() => {
    tell.current = onChange;
  });
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (wantsLessMotion()) {
      element.style.setProperty("--p", "1");
      return;
    }
    let frame = 0;
    let before = 0;
    let p = -1;
    const wanted = () => {
      // At the end of a page nothing can move further up, so what is there shows finished.
      const left = document.documentElement.scrollHeight - innerHeight - scrollY;
      if (from > 0 && left < 2) return 1;
      const top = element.getBoundingClientRect().top / window.innerHeight;
      return Math.min(1, Math.max(0, (from - top) / (from - to)));
    };
    const show = (next: number) => {
      if (next === p) return;
      if (p >= 0) tell.current?.(next, p);
      p = next;
      element.style.setProperty("--p", p.toFixed(4));
    };
    // Glides to where the scrollbar is, so a jump in scrolling is never a jump on the page.
    const follow = (now: number) => {
      const goal = wanted();
      const next = glide(p, goal, now - before);
      before = now;
      show(next);
      frame = next === goal ? 0 : requestAnimationFrame(follow);
    };
    const ask = () => {
      if (frame) return;
      before = performance.now();
      frame = requestAnimationFrame(follow);
    };
    show(wanted());
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, [from, to]);
  return ref;
}
