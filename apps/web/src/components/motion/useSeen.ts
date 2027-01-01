import { useEffect, useRef, useState, type CSSProperties } from "react";

/** True once the element has been scrolled to. True straight away where the browser cannot tell. */
export function useSeen<T extends Element>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(() => typeof IntersectionObserver === "undefined");
  useEffect(() => {
    if (seen || !ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setSeen(true);
      },
      { rootMargin: "0px 0px -14% 0px" },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [seen]);
  return [ref, seen] as const;
}

/** Start times for a group. The gaps shrink, so it reads as one wave and not a queue. */
export function beat(index: number, { start = 0, gap = 90, most = 420 } = {}): CSSProperties {
  const wait = start + Math.min(most, gap * index * 0.9 ** Math.max(0, index - 1));
  return { "--beat": `${Math.round(wait)}ms` } as CSSProperties;
}
