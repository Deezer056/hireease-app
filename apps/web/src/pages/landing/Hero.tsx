import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { Link } from "react-router";
import meeting from "../../assets/people/meeting.jpg";
import { wantsLessMotion } from "../../components/motion/motion";
import { useScrollProgress } from "../../components/motion/useScrollProgress";
import { Button } from "../../components/ui/Button";
import { CheckIcon, GapIcon } from "../../components/ui/icons";
import { cn } from "../../lib/cn";
import { useSiblingPath } from "../../lib/useSiblingPath";
import { goTo } from "./goTo";

const match = [
  { asked: "React developer", has: "React, 3 years", met: true },
  { asked: "In Colombo", has: "Lives in Dehiwala", met: false },
  { asked: "3 years’ experience", has: "5 years in total", met: true },
  { asked: "Remote is fine", has: "Open to remote", met: true },
];

/** Stays in view while it is scrolled through: two people, then one scene, then the match between them. */
export function Hero() {
  const sibling = useSiblingPath();
  const track = useScrollProgress<HTMLElement>({ from: 0, to: -1.8 });
  return (
    <header ref={track} className="hero on-dark bg-deep text-white">
      <div className="hero-view">
        <Scene track={track} />
        <nav
          aria-label="Main"
          className="flex items-center gap-x-5 px-gutter py-3 desk:gap-x-7.5 desk:py-5"
        >
          <Link
            to="/"
            className="mr-auto py-2 text-heading leading-none font-bold tracking-[-0.03em]"
          >
            HireEase
          </Link>
          <button
            type="button"
            onClick={() => goTo("people")}
            className="underline-grow py-3 max-desk:hidden"
          >
            Try a search
          </button>
          <button
            type="button"
            onClick={() => goTo("steps")}
            className="underline-grow py-3 max-desk:hidden"
          >
            How it works
          </button>
          <Link to={sibling("sign-in")} className="underline-grow py-3">
            Sign in
          </Link>
          <Link to={sibling("sign-up")} className="underline-grow py-3">
            Sign up
          </Link>
        </nav>

        <div className="hero-swap px-gutter">
          <h1 aria-label="One platform. Both sides see why." className="hero-title">
            <span aria-hidden="true" className="hero-line text-display font-semibold">
              <span>One platform.</span>
            </span>
            <span
              aria-hidden="true"
              className="hero-line mt-[0.5em] text-page desk:text-right"
              style={{ "--beat": "260ms" } as CSSProperties}
            >
              <span>Both sides see why.</span>
            </span>
          </h1>
          <div className="hero-match grid-12">
            <ul
              aria-label="How the two compare"
              className="col-span-full grid gap-[clamp(0.25rem,1.2svh,0.9rem)] desk:col-span-10 desk:col-start-2"
            >
              {match.map((row, i) => (
                <li
                  key={row.asked}
                  style={{ "--n": i } as CSSProperties}
                  className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-[clamp(0.75rem,2.4vw,2.5rem)] text-[clamp(1.125rem,min(3vw,4.8svh),2.887rem)] leading-tight font-medium tracking-[-0.03em]"
                >
                  <span className="text-right">{row.asked}</span>
                  <span
                    className={cn(
                      "grid size-10 place-items-center rounded-full desk:size-13",
                      row.met ? "border-[1.5px] border-white" : "bg-coral text-deep",
                    )}
                  >
                    {row.met ? <CheckIcon className="size-6" /> : <GapIcon className="size-6" />}
                    <span className="sr-only">{row.met ? "meets" : "gap"}</span>
                  </span>
                  <span>{row.has}</span>
                </li>
              ))}
              <li
                style={{ "--n": 4 } as CSSProperties}
                className="hero-sum mt-3 text-center text-lead font-semibold"
              >
                3 of 4 match. One thing to talk about.
              </li>
            </ul>
          </div>
        </div>

        <div className="grid-12 items-end gap-y-4 px-gutter pt-[clamp(1rem,3svh,2rem)] pb-[clamp(1.25rem,3.5svh,2.25rem)]">
          <Side
            title="I’m hiring"
            words="“React developer in Colombo with 3 years’ experience. Remote is fine.”"
            action="Find people"
            to="people"
          />
          <Side
            className="desk:col-start-8 desk:flex-row-reverse desk:text-right"
            title="I’m looking for work"
            words="“I build React apps, live in Dehiwala and have 5 years’ experience.”"
            action="Find jobs"
            to="jobs"
          />
        </div>
      </div>
    </header>
  );
}

type SideProps = {
  title: string;
  words: string;
  action: string;
  to: "people" | "jobs";
  className?: string;
};

function Side({ title, words, action, to, className }: SideProps) {
  return (
    <div
      className={cn(
        "col-span-2 flex flex-col gap-x-5 gap-y-3 desk:col-span-5 desk:flex-row desk:items-center",
        className,
      )}
    >
      <Button
        onClick={() => goTo(to)}
        className="shrink-0 whitespace-nowrap max-desk:order-2 max-desk:px-2"
      >
        {action}
      </Button>
      <div className="text-small">
        <h2 className="font-semibold">{title}</h2>
        <p className="max-desk:hidden">{words}</p>
      </div>
    </div>
  );
}

function Scene({ track }: { track: RefObject<HTMLElement | null> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const [shown, setShown] = useState<"waiting" | "scene" | "photo">(() =>
    wantsLessMotion() ? "photo" : "waiting",
  );

  useEffect(() => {
    if (wantsLessMotion()) return;
    let gone = false;
    let stop: (() => void) | undefined;
    // Do not leave an empty opening on a slow connection.
    const patience = setTimeout(() => setShown("photo"), 1500);
    async function start() {
      const [photo, view] = [image.current, canvas.current];
      if (!photo || !view || !track.current) return;
      try {
        const [{ startHeroScene }] = await Promise.all([import("./heroScene"), photo.decode()]);
        if (gone || !track.current) return;
        stop = startHeroScene({
          canvas: view,
          image: photo,
          track: track.current,
          onLost: () => setShown("photo"),
        });
        setShown("scene");
      } catch {
        // No WebGL, or the photo did not load.
        if (!gone) setShown("photo");
      } finally {
        clearTimeout(patience);
      }
    }
    void start();
    return () => {
      gone = true;
      clearTimeout(patience);
      stop?.();
    };
  }, [track]);

  return (
    <>
      <div
        className={cn(
          "hero-photo absolute inset-0 -z-10 transition-opacity duration-[300ms]",
          shown === "waiting" && "opacity-0",
        )}
      >
        <img
          ref={image}
          src={meeting}
          width={2048}
          height={1152}
          fetchPriority="high"
          alt="A hiring manager and a candidate talking across a long timber table beside a green courtyard"
          className="size-full object-cover object-[50%_30%]"
        />
      </div>
      <canvas
        ref={canvas}
        aria-hidden="true"
        className={cn("absolute inset-0 -z-10 size-full", shown !== "scene" && "opacity-0")}
      />
    </>
  );
}
