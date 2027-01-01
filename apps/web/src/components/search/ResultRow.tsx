import { useId, useRef, type ReactNode, type Ref } from "react";
import { cn } from "../../lib/cn";
import type { MatchRow } from "../hiring/MatchTable";
import { scrollToElement } from "../motion/smoothScroll";
import { beat } from "../motion/useSeen";
import { ChevronIcon } from "../ui/icons";

/** "Gap: React" or a plain yes. */
export function gapNote(match: MatchRow[], all: string) {
  const gaps = match.filter((row) => !row.met).map((row) => row.asked);
  return gaps.length ? `Gap: ${gaps.join(", ")}` : all;
}

export const countMet = (match: MatchRow[]) => match.filter((row) => row.met).length;

type ResultRowProps = {
  title: string;
  place: string;
  note: string;
  match: MatchRow[];
  order: number;
  open: boolean;
  onOpen: (open: boolean) => void;
  ref?: Ref<HTMLLIElement>;
  children: ReactNode;
};

/** One result as a large line of type. Opening it shows why it is here and what can be done. */
export function ResultRow(props: ResultRowProps) {
  const { title, place, note, match, order, open, onOpen, ref, children } = props;
  const id = useId();
  const row = useRef<HTMLDivElement>(null);

  return (
    <li ref={ref} className="scroll-mt-6 border-t border-ink/25">
      <div ref={row} className="fill-row relative">
        <div
          className="rise grid-12 items-baseline gap-y-2 px-gutter py-[clamp(1.25rem,2.4vw,2.4rem)]"
          style={beat(order, { gap: 90 })}
        >
          <h3 className="fill-row-title col-span-3 min-w-0 text-[clamp(1.802rem,4.9vw,5.202rem)] leading-none font-semibold tracking-[-0.045em] wrap-anywhere desk:col-span-7">
            <button
              type="button"
              aria-expanded={open}
              aria-controls={id}
              onClick={() => {
                onOpen(!open);
                if (!open && row.current) scrollToElement(row.current);
              }}
              className="text-left after:absolute after:inset-0"
            >
              {title}
            </button>
          </h3>
          <div className="flex items-baseline justify-end gap-3 desk:order-3 desk:col-span-2">
            <b className="text-heading whitespace-nowrap desk:text-page">
              {countMet(match)} of {match.length}
            </b>
            <ChevronIcon
              className={cn(
                "size-6 shrink-0 self-center transition-transform duration-[320ms] ease-out motion-reduce:transition-none",
                open && "rotate-180",
              )}
            />
          </div>
          <div className="col-span-full min-w-0 desk:col-span-3">
            <p className="font-semibold wrap-anywhere">{place}</p>
            <p className="wrap-anywhere">{note}</p>
          </div>
        </div>
      </div>
      <div id={id} inert={!open} className="opens" data-open={open}>
        <div className="overflow-hidden">
          <div className="px-gutter pt-3 pb-[clamp(2.5rem,5vw,5rem)]">{children}</div>
        </div>
      </div>
    </li>
  );
}
