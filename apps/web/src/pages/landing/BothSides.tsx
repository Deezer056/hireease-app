import { useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import kavin from "../../assets/people/kavin.jpg";
import { wantsLessMotion } from "../../components/motion/motion";
import { useScrollProgress } from "../../components/motion/useScrollProgress";
import { Button } from "../../components/ui/Button";
import { cn } from "../../lib/cn";

const stages = [
  {
    name: "Applied",
    next: "Move to interview",
    recruiter: "Applied today. Ready for you to review.",
    candidate: "Your application has arrived.",
  },
  {
    name: "Interview",
    next: "Make an offer",
    recruiter: "Interview requested. Kavin has been told.",
    candidate: "You’ve been invited to an interview.",
  },
  {
    name: "Offer",
    next: "Start again",
    recruiter: "Offer made. Waiting for Kavin.",
    candidate: "You have an offer. The choice is yours.",
  },
] as const;

/** How far through the section each stage begins. */
const moves = [0, 0.34, 0.7];
export const stageAt = (progress: number) =>
  Math.max(0, moves.filter((at) => progress >= at).length - 1);

export function BothSides() {
  const [stage, setStage] = useState(0);
  const now = stages[stage]!;
  // The section stays in view while scrolling moves the card. The button and dragging do the same.
  const track = useScrollProgress<HTMLElement>({ from: 0.1, to: -1.1 }, (progress, before) => {
    if (stageAt(progress) !== stageAt(before)) setStage(stageAt(progress));
  });

  return (
    <section ref={track} className="both bg-white">
      <div className="both-view grid-12 items-center gap-y-8 px-gutter py-[clamp(1.5rem,4svh,3rem)]">
        <div className="col-span-full desk:col-span-4">
          <h2 className="text-[clamp(2.566rem,min(4.4vw,8.4svh),4.624rem)] leading-none font-semibold tracking-[-0.045em]">
            When one side moves, the other side knows.
          </h2>
          <Button onClick={() => setStage((stage + 1) % 3)} className="mt-7 min-w-46">
            {now.next}
          </Button>
          <div className="mt-[clamp(1.5rem,5svh,3.5rem)] rounded-panel bg-mist p-5">
            <h3 className="font-semibold">What Kavin sees</h3>
            <p className="text-small text-ink-soft">
              React developer at Travel booking team, Colombo. Meets 3 of 4
            </p>
            <Updates stage={stage} />
          </div>
        </div>
        <div className="on-dark col-span-full rounded-panel bg-deep p-3 text-white desk:col-span-8 desk:p-7">
          <h3 className="text-lead font-semibold">What the recruiter sees</h3>
          <Board stage={stage} onMove={setStage} />
          <p className="mt-4 min-h-[1.5em] font-semibold">{now.recruiter}</p>
        </div>
      </div>
    </section>
  );
}

function Updates({ stage }: { stage: number }) {
  const list = useRef<HTMLOListElement>(null);
  const tops = useRef(new Map<Element, number>());

  // Older updates slide down to make room, rather than jumping.
  useLayoutEffect(() => {
    const items = [...(list.current?.children ?? [])] as HTMLElement[];
    for (const item of items) {
      const before = tops.current.get(item);
      if (before === undefined || before === item.offsetTop || wantsLessMotion()) continue;
      item.animate?.(
        [{ transform: `translateY(${before - item.offsetTop}px)` }, { transform: "none" }],
        { duration: 420, easing: "cubic-bezier(.23,1,.32,1)" },
      );
    }
    tops.current = new Map(items.map((item) => [item, item.offsetTop]));
  }, [stage]);

  return (
    <ol
      ref={list}
      aria-live="polite"
      className="relative mt-4 grid min-h-[11.5rem] content-start gap-2"
    >
      {stages
        .slice(0, stage + 1)
        .reverse()
        .map((item, i) => (
          <li
            key={item.name}
            className={cn(
              "update rounded-search px-4 py-3 leading-snug transition-colors duration-[200ms]",
              i === 0 ? "bg-teal text-white font-semibold" : "bg-white",
            )}
          >
            {item.candidate}
          </li>
        ))}
    </ol>
  );
}

type BoardProps = { stage: number; onMove: (stage: number) => void };

/** Dragging is a shortcut for the button above, which does the same for keyboards. */
function Board({ stage, onMove }: BoardProps) {
  const lanes = useRef<HTMLDivElement>(null);
  const grabbedAt = useRef<number | null>(null);
  const [drag, setDrag] = useState<{ by: number; over: number } | null>(null);

  function laneWidth() {
    const [first, second] = lanes.current!.children as unknown as HTMLElement[];
    return second!.offsetLeft - first!.offsetLeft;
  }
  function pick(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    grabbedAt.current = event.clientX;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag({ by: 0, over: stage });
  }
  function move(event: PointerEvent) {
    if (grabbedAt.current === null) return;
    const width = laneWidth();
    const by = Math.max(
      -stage * width,
      Math.min((2 - stage) * width, event.clientX - grabbedAt.current),
    );
    setDrag({ by, over: Math.round(stage + by / width) });
  }
  function drop(keep: boolean) {
    if (grabbedAt.current === null) return;
    grabbedAt.current = null;
    if (keep && drag) onMove(drag.over);
    setDrag(null);
  }

  return (
    <div
      ref={lanes}
      className="lanes relative mt-5 grid grid-cols-3"
      style={{ "--at": stage, "--by": `${drag?.by ?? 0}px` } as CSSProperties}
    >
      {stages.map((item, i) => (
        <div
          key={item.name}
          className={cn(
            "min-h-60 rounded-search px-3 py-3.5 font-semibold transition-colors duration-[200ms] desk:min-h-[clamp(18rem,62svh,36rem)] desk:px-4",
            drag?.over === i ? "bg-white/20" : "bg-white/9",
          )}
        >
          <span className="text-small desk:text-heading">{item.name}</span>
        </div>
      ))}
      <div className={cn("ticket-slot", drag && "held")}>
        <div
          className="ticket rounded-search bg-white p-1.5 pb-2.5 text-ink select-none desk:p-2.5 desk:pb-3.5"
          onPointerDown={pick}
          onPointerMove={move}
          onPointerUp={() => drop(true)}
          onPointerCancel={() => drop(false)}
        >
          <img
            src={kavin}
            width={400}
            height={500}
            alt=""
            draggable={false}
            className="aspect-square w-full rounded-control object-cover object-[50%_12%] desk:aspect-auto desk:h-[clamp(9rem,36svh,21rem)]"
          />
          <p className="mt-2 text-small leading-tight font-semibold desk:text-body">
            Kavin Selvarajah
          </p>
          <p className="text-small text-ink-soft max-desk:hidden">React developer, meets 3 of 4</p>
        </div>
      </div>
    </div>
  );
}
