/**
 * The opening photo, drawn with WebGL. It starts as two panels, one for each person, and scrolling
 * slides them together into the single photo they came from.
 */

import { runSurface, startProgram, toTexture } from "../../components/motion/gl";

const PHOTO_RATIO = 9 / 16;
const OPEN_MS = 1300;

/** Where a panel is on the page, and how the photo lies behind it. All in CSS pixels. */
type Panel = {
  x: number;
  y: number;
  w: number;
  h: number;
  left: number;
  top: number;
  wide: number;
};

const fragment = `
uniform float joined;
uniform vec4 rectA, rectB;
uniform vec3 liesA, liesB;

float inside(vec2 p, vec4 r) {
  vec2 a = smoothstep(vec2(-.6), vec2(.6), p - r.xy) * smoothstep(vec2(-.6), vec2(.6), r.xy + r.zw - p);
  return a.x * a.y;
}
vec3 look(vec2 p, vec3 lies, float glint) {
  vec2 at = (p - lies.xy) / vec2(lies.z, lies.z * ${PHOTO_RATIO});
  return at.y > 1. ? deep : sampled(at, glint);
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y * dpr - gl_FragCoord.y) / dpr;
  vec3 w = water(p);

  float a = inside(p, rectA);
  float b = inside(p, rectB);
  vec3 c = deep;
  c = mix(c, look(p + w.xy, liesA, w.z), a);
  c = mix(c, look(p + w.xy, liesB, w.z), b);

  // Where the two halves touch.
  float gap = rectB.x - (rectA.x + rectA.z);
  float seam = exp(-abs(p.x - (rectA.x + rectA.z + gap * .5)) * .11);
  float touch = smoothstep(.72, .96, joined) * (1. - smoothstep(.97, 1., joined));
  c = mix(c, coral, clamp(seam * touch * (a + b), 0., 1.) * .45);

  float low = smoothstep(size.y * mix(.5, .08, joined), size.y * mix(.8, .62, joined), p.y);
  c = mix(c, deep, low * mix(.5, .9, joined));
  c = mix(c, deep, (1. - smoothstep(0., size.y * .2, p.y)) * .55);
  c += coral * max(w.z, 0.) * .1;
  gl_FragColor = vec4(c, 1.);
}`;

type HeroSceneOptions = {
  canvas: HTMLCanvasElement;
  image: HTMLImageElement;
  /** The tall element that is scrolled through while the scene stays in view. */
  track: HTMLElement;
  onLost: () => void;
};

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Puts a face at the middle of a panel, as large as asked, without running out of photo. */
function frame(
  box: Pick<Panel, "x" | "y" | "w" | "h">,
  face: [number, number],
  wide: number,
  down = 0.44,
): Panel {
  const size = Math.max(wide, box.w, box.h / PHOTO_RATIO);
  const tall = size * PHOTO_RATIO;
  const fit = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
  return {
    ...box,
    wide: size,
    left: fit(box.x + box.w / 2 - face[0] * size, box.x + box.w - size, box.x),
    top: fit(box.y + box.h * down - face[1] * tall, box.y + box.h - tall, box.y),
  };
}

function plan(w: number, h: number): { apart: [Panel, Panel]; together: [Panel, Panel] } {
  const hers: [number, number] = [0.21, 0.45];
  const his: [number, number] = [0.775, 0.43];
  const phone = w < 864;
  // On a wide, short screen the people get smaller so the heading never covers a face.
  const near = Math.min(w * 1.3, h * 1.8);
  const apart: [Panel, Panel] = phone
    ? [
        frame({ x: 0, y: h * 0.09, w: w * 0.8, h: h * 0.29 }, hers, w * 2),
        frame({ x: w * 0.2, y: h * 0.4, w: w * 0.8, h: h * 0.29 }, his, w * 2),
      ]
    : [
        frame({ x: 0, y: 0, w: w * 0.485, h: h * 0.7 }, hers, near, 0.4),
        frame({ x: w * 0.515, y: h * 0.13, w: w * 0.485, h: h * 0.7 }, his, near, 0.27),
      ];
  const wide = phone ? w * 1.3 : Math.max(w, (h * 0.86) / PHOTO_RATIO);
  const tall = wide * PHOTO_RATIO;
  const top = phone ? h * 0.1 : Math.min(0, h * 0.8 - tall * 0.9);
  const half = { y: Math.max(0, top), w: w / 2, h: top + tall - Math.max(0, top) };
  const lies = { left: (w - wide) / 2, top, wide };
  return {
    apart,
    together: [
      { x: 0, ...half, ...lies },
      { x: w / 2, ...half, ...lies },
    ],
  };
}

function between(a: Panel, b: Panel, t: number): Panel {
  const at = (key: keyof Panel) => mix(a[key], b[key], t);
  return {
    x: at("x"),
    y: at("y"),
    w: at("w"),
    h: at("h"),
    left: at("left"),
    top: at("top"),
    wide: at("wide"),
  };
}

/** Throws when WebGL is missing, so the caller can show the plain photo. */
export function startHeroScene({ canvas, image, track, onLost }: HeroSceneOptions) {
  const { gl, at } = startProgram(canvas, fragment, false);
  toTexture(gl, image);
  const spot = {
    joined: at("joined"),
    rects: [at("rectA"), at("rectB")],
    lies: [at("liesA"), at("liesB")],
  };
  let panels = plan(1, 1);

  /**
   * 0 while the panels are apart, 1 once they have met, a little over halfway through the track.
   * Reads the progress the words use (see useScrollProgress), so photo and words move as one.
   */
  const howJoined = () => Math.min(1, Number(track.style.getPropertyValue("--p") || 0) / 0.58);

  function draw(now: number, start: number) {
    const joined = howJoined();
    const opened = 1 - (1 - Math.min(1, (now - start) / OPEN_MS)) ** 4;
    const t = smooth(joined);
    gl.uniform1f(spot.joined, joined);
    for (const i of [0, 1] as const) {
      const panel = between(panels.apart[i], panels.together[i], t);
      const shown = panel.h * opened;
      // Hers opens downwards and his upwards.
      const y = i === 0 ? panel.y : panel.y + panel.h - shown;
      gl.uniform4f(spot.rects[i]!, panel.x, y, panel.w, shown);
      gl.uniform3f(spot.lies[i]!, panel.left, panel.top, panel.wide);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  return runSurface({
    canvas,
    area: track,
    gl,
    at,
    draw,
    onLost,
    onResize: (w, h) => (panels = plan(w, h)),
  }).stop;
}
