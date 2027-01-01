/** What every WebGL surface shares: starting a program, and ripples that follow the pointer. */

const RIPPLES = 8;
export const AWAKE_MS = 1800;

const vertex = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

/** `water` says how far the picture is pushed at a point, and how bright the ring is there. */
const shared = `
precision highp float;
uniform sampler2D photo;
uniform vec2 size;
uniform float dpr, time;
uniform vec3 ripple[${RIPPLES}];
const vec3 deep = vec3(.0157, .2118, .2314);
const vec3 coral = vec3(1., .588, .463);

vec3 water(vec2 p) {
  vec3 push = vec3(0.);
  for (int i = 0; i < ${RIPPLES}; i++) {
    float age = time - ripple[i].z;
    if (age < 0. || age > 2.4) continue;
    vec2 to = p - ripple[i].xy;
    float r = length(to) + .001;
    float ring = sin(r * .07 - age * 9.) * exp(-age * 2.1 - r * .006) * smoothstep(0., 40., age * 380. - r);
    push += vec3(to / r * ring * 20., ring);
  }
  return push;
}
// The three colours part slightly inside a ripple.
vec3 sampled(vec2 at, float glint) {
  vec2 split = vec2(glint * .0022, 0.);
  vec3 c = vec3(
    texture2D(photo, clamp(at + split, 0., 1.)).r,
    texture2D(photo, clamp(at, 0., 1.)).g,
    texture2D(photo, clamp(at - split, 0., 1.)).b);
  return mix(c, c * vec3(.86, 1., 1.), .5);
}
`;

/** Throws when WebGL is missing, so the caller can show the plain photo. */
export function startProgram(canvas: HTMLCanvasElement, fragment: string, alpha: boolean) {
  const gl = canvas.getContext("webgl", { alpha, antialias: false, depth: false })!;
  if (!gl) throw new Error("WebGL is not available");

  const program = gl.createProgram();
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, shared + fragment],
  ] as const) {
    const shader = gl.createShader(kind);
    if (!shader) throw new Error("WebGL could not start");
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, "a");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? "The picture did not compile");
  }
  gl.useProgram(program);

  // One triangle that covers the canvas.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  return { gl, at: (name: string) => gl.getUniformLocation(program, name) };
}

/** Copies a picture to the graphics card. Throws if the browser may not read it. */
export function toTexture(gl: WebGLRenderingContext, image: HTMLImageElement) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) {
    gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
  }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
  return texture;
}

type SurfaceOptions = {
  canvas: HTMLCanvasElement;
  /** Where the pointer makes ripples. */
  area: HTMLElement;
  gl: WebGLRenderingContext;
  at: (name: string) => WebGLUniformLocation | null;
  onResize: (width: number, height: number, dpr: number) => void;
  /** Draws one frame. `now` and `start` are in milliseconds. */
  draw: (now: number, start: number) => void;
  onLost: () => void;
};

/** Keeps a canvas the right size, drawing only while something moves and it is on screen. */
export function runSurface({ canvas, area, gl, at, onResize, draw, onLost }: SurfaceOptions) {
  const spot = { size: at("size"), dpr: at("dpr"), time: at("time"), ripple: at("ripple") };
  const ripples = new Float32Array(RIPPLES * 3).fill(-100);
  const start = performance.now();
  let next = 0;
  let last = { x: 0, y: 0 };
  let request = 0;
  let onScreen = true;
  let awakeUntil = 0;

  function measure() {
    const box = canvas.getBoundingClientRect();
    // Sharper than 1.5 looks the same here and costs far more on a phone.
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(box.width * dpr);
    canvas.height = Math.round(box.height * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(spot.size, box.width, box.height);
    gl.uniform1f(spot.dpr, dpr);
    onResize(box.width, box.height, dpr);
    wake();
  }

  function loop(now: number) {
    gl.uniform1f(spot.time, (now - start) / 1000);
    gl.uniform3fv(spot.ripple, ripples);
    draw(now, start);
    // Nothing is moving any more, so stop using the battery.
    request = onScreen && now < awakeUntil ? requestAnimationFrame(loop) : 0;
  }

  function wake() {
    awakeUntil = performance.now() + AWAKE_MS;
    if (request || !onScreen) return;
    request = requestAnimationFrame(loop);
  }

  function addRipple(event: PointerEvent) {
    const box = canvas.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    if (event.type === "pointermove" && Math.hypot(x - last.x, y - last.y) < 60) return;
    last = { x, y };
    ripples.set([x, y, (performance.now() - start) / 1000], next * 3);
    next = (next + 1) % RIPPLES;
    wake();
  }

  function lost(event: Event) {
    event.preventDefault();
    stop();
    onLost();
  }

  const resize = new ResizeObserver(measure);
  const watch = new IntersectionObserver(([entry]) => {
    onScreen = entry?.isIntersecting ?? true;
    if (onScreen) wake();
  });

  function stop() {
    onScreen = false;
    cancelAnimationFrame(request);
    resize.disconnect();
    watch.disconnect();
    window.removeEventListener("scroll", wake);
    area.removeEventListener("pointermove", addRipple);
    area.removeEventListener("pointerdown", addRipple);
    canvas.removeEventListener("webglcontextlost", lost);
  }

  measure();
  resize.observe(canvas);
  watch.observe(canvas);
  canvas.addEventListener("webglcontextlost", lost);
  window.addEventListener("scroll", wake, { passive: true });
  area.addEventListener("pointermove", addRipple, { passive: true });
  area.addEventListener("pointerdown", addRipple, { passive: true });
  return { stop, wake };
}
