import { runSurface, startProgram, toTexture } from "./gl";

/**
 * Redraws the photos of a page opening with WebGL, exactly where the page puts them, so they open
 * like blinds, drift inside their frames while scrolling and ripple under the pointer.
 */

const OPEN_MS = 1100;
const CORNER = 6;

const fragment = `
uniform vec4 rect, lies;

float inside(vec2 p) {
  vec2 half_ = rect.zw * .5;
  vec2 q = abs(p - rect.xy - half_) - half_ + ${CORNER}.;
  return 1. - smoothstep(-.6, .6, length(max(q, 0.)) + min(max(q.x, q.y), 0.) - ${CORNER}.);
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * dpr - gl_FragCoord.y) / dpr;
  vec3 w = water(p);
  // The edge gives a little too, like cloth on water.
  float a = inside(p + w.xy * .35);
  if (a <= 0.) discard;
  vec3 c = sampled((p + w.xy - lies.xy) / lies.zw, w.z) + coral * max(w.z, 0.) * .1;
  gl_FragColor = vec4(c, 1.) * a;
}`;

type Photo = { src: string; texture: WebGLTexture; since: number; near: number };

type Options = { canvas: HTMLCanvasElement; area: HTMLElement; onLost: () => void };

/** Draws every `img[data-live]` inside `area`. Throws when WebGL is missing. */
export function startLivePhotos({ canvas, area, onLost }: Options) {
  const { gl, at } = startProgram(canvas, fragment, true);
  const spot = { rect: at("rect"), lies: at("lies") };
  const photos = new WeakMap<HTMLImageElement, Photo>();
  const pointer = { x: -1, y: -1 };
  let size = { w: 1, h: 1, dpr: 1 };
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.enable(gl.SCISSOR_TEST);

  function ready(image: HTMLImageElement, now: number, order: number) {
    const known = photos.get(image);
    if (known?.src === image.currentSrc && image.currentSrc) return known;
    if (!image.complete || !image.naturalWidth || image.dataset.plain) return null;
    try {
      const texture = toTexture(gl, image);
      if (known) gl.deleteTexture(known.texture);
      const photo = { src: image.currentSrc, texture, since: now + order * 110, near: 0 };
      photos.set(image, photo);
      return photo;
    } catch {
      // A photo from another site that we may not copy. The page shows it itself.
      image.dataset.plain = "true";
      return null;
    }
  }

  function draw(now: number) {
    gl.scissor(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const box = canvas.getBoundingClientRect();
    const progress = Number(area.style.getPropertyValue("--p") || 0);

    area.querySelectorAll<HTMLImageElement>("img[data-live]").forEach((image, order) => {
      const photo = ready(image, now, order);
      const on = image.getBoundingClientRect();
      if (!photo || on.width === 0) return;
      const [x, y, w, h] = [on.left - box.left, on.top - box.top, on.width, on.height];

      const over = pointer.x > x && pointer.x < x + w && pointer.y > y && pointer.y < y + h;
      photo.near += (Number(over) - photo.near) * 0.09;
      if (Math.abs(Number(over) - photo.near) > 0.01) surface.wake();

      // Lies behind its frame the way `object-fit: cover` would, slightly larger so it can drift.
      const [px = 50, py = 50] = getComputedStyle(image).objectPosition.split(" ").map(parseFloat);
      const scale =
        Math.max(w / image.naturalWidth, h / image.naturalHeight) * (1.08 + photo.near * 0.05);
      const [iw, ih] = [image.naturalWidth * scale, image.naturalHeight * scale];
      const down = Math.min(1, py / 100 + progress * 0.3);

      const opened = 1 - (1 - Math.min(1, Math.max(0, now - photo.since) / OPEN_MS)) ** 4;
      const shown = h * opened;
      const top = y + h - shown;
      gl.bindTexture(gl.TEXTURE_2D, photo.texture);
      gl.uniform4f(spot.rect, x, top, w, shown);
      gl.uniform4f(spot.lies, x + (w - iw) * (px / 100), y + (h - ih) * down, iw, ih);
      const room = 24;
      gl.scissor(
        Math.round((x - room) * size.dpr),
        Math.round((size.h - y - h - room) * size.dpr),
        Math.round((w + room * 2) * size.dpr),
        Math.round((h + room * 2) * size.dpr),
      );
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    });
  }

  const surface = runSurface({
    canvas,
    area,
    gl,
    at,
    draw,
    onLost,
    onResize: (w, h, dpr) => (size = { w, h, dpr }),
  });

  const move = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    pointer.x = event.clientX - box.left;
    pointer.y = event.clientY - box.top;
    surface.wake();
  };
  const leave = () => {
    pointer.x = pointer.y = -1;
    surface.wake();
  };
  // A new photo, a layout change or a sliding picture all need drawing again.
  const changes = new MutationObserver(surface.wake);
  changes.observe(area, { childList: true, subtree: true, attributeFilter: ["src", "class"] });
  area.addEventListener("load", surface.wake, true);
  area.addEventListener("transitionrun", surface.wake);
  area.addEventListener("pointermove", move, { passive: true });
  area.addEventListener("pointerleave", leave);

  return () => {
    changes.disconnect();
    area.removeEventListener("load", surface.wake, true);
    area.removeEventListener("transitionrun", surface.wake);
    area.removeEventListener("pointermove", move);
    area.removeEventListener("pointerleave", leave);
    surface.stop();
  };
}
