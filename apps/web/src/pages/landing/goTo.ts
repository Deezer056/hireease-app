import { scrollToElement } from "../../components/motion/smoothScroll";

/** Scrolls to a section. On a laptop it also puts the cursor in its search box. */
export function goTo(id: string) {
  const section = document.getElementById(id);
  if (!section) return;
  scrollToElement(section);
  if (matchMedia("(pointer: fine)").matches) {
    section.querySelector("input")?.focus({ preventScroll: true });
  }
}
