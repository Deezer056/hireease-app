import type { ReactNode } from "react";
import { Reveal } from "../motion/Reveal";
import { FillHeading } from "./FillHeading";

type PartProps = {
  title: string;
  /** Sits under the heading and stays beside the content on a laptop. */
  aside?: ReactNode;
  children: ReactNode;
};

/** One part of a screen: a large heading on the left that stays in view, its content on the right. */
export function Part({ title, aside, children }: PartProps) {
  return (
    <section aria-label={title} className="grid-12 gap-y-7 py-[clamp(2.25rem,5vw,5rem)]">
      <div className="col-span-full min-w-0 self-start desk:sticky desk:top-10 desk:col-span-5">
        <FillHeading>{title}</FillHeading>
        {aside}
      </div>
      <Reveal className="col-span-full min-w-0 desk:col-span-7">
        <div className="rise">{children}</div>
      </Reveal>
    </section>
  );
}
