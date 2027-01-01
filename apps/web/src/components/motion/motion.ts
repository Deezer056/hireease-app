export type Motion = "full" | "less";

/** Every animation follows `data-motion` on the page, so there is one place to turn movement down. */
export function setMotion(motion: Motion) {
  document.documentElement.dataset.motion = motion;
}

export const wantsLessMotion = () => document.documentElement.dataset.motion === "less";

/** Follows the "animation effects" setting of the computer or phone. */
export function followSystemMotion() {
  const less = matchMedia("(prefers-reduced-motion: reduce)");
  const apply = () => setMotion(less.matches ? "less" : "full");
  apply();
  less.addEventListener("change", apply);
}
