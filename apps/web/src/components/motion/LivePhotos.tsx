import { useLayoutEffect, useRef } from "react";
import { cn } from "../../lib/cn";

/** Long enough for a normal start, short enough that nobody looks at a gap. */
const PATIENCE_MS = 1500;

/**
 * Put this inside a positioned element to bring its `img[data-live]` photos to life. Without
 * WebGL, or with less motion, the photos simply show.
 */
export function LivePhotos({ className }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const view = canvas.current;
    const area = view?.parentElement;
    if (!view || !area || document.documentElement.dataset.motion !== "full") return;
    let gone = false;
    let stop: (() => void) | undefined;
    const plain = () => (area.dataset.photos = "plain");
    area.dataset.photos = "waiting";
    const patience = setTimeout(plain, PATIENCE_MS);
    import("./photoSurface")
      .then(({ startLivePhotos }) => {
        if (gone) return;
        stop = startLivePhotos({ canvas: view, area, onLost: plain });
        area.dataset.photos = "live";
      })
      .catch(() => {
        if (!gone) plain();
      })
      .finally(() => clearTimeout(patience));
    return () => {
      gone = true;
      clearTimeout(patience);
      stop?.();
      delete area.dataset.photos;
    };
  }, []);

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 size-full", className)}
    />
  );
}
