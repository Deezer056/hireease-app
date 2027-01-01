import { useScrollProgress } from "../motion/useScrollProgress";
import { cn } from "../../lib/cn";

type FillHeadingProps = { children: string; id?: string; className?: string };

/** A large section heading that fills with ink as it is scrolled up the screen. */
export function FillHeading({ children, id, className }: FillHeadingProps) {
  const ref = useScrollProgress<HTMLHeadingElement>({ from: 1, to: 0.7 });
  return (
    <h2
      ref={ref}
      id={id}
      className={cn(
        "fill-word text-[clamp(2.281rem,5vw,5.202rem)] leading-none font-semibold tracking-[-0.045em]",
        className,
      )}
    >
      {children}
    </h2>
  );
}
