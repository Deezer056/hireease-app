import type { CSSProperties } from "react";
import { useScrollProgress } from "../../components/motion/useScrollProgress";

const steps = [
  ["Write the job in a sentence.", "Say it", "Write what you do, once."],
  ["See who fits and what’s missing.", "Match", "See which jobs fit and what’s missing."],
  ["Ask about the gap.", "Talk", "Answer it, or ask your own question."],
  ["Move them to the next stage.", "Decide", "See where you stand, and choose."],
] as const;

/** All four fit one screen, which stays in view while each row lights up as a whole, in turn. */
export function Steps() {
  const track = useScrollProgress<HTMLElement>({ from: 0.2, to: -1.35 });
  return (
    <section ref={track} id="steps" className="steps on-dark bg-deep text-white">
      <div className="steps-view px-gutter py-[clamp(1.5rem,5svh,4rem)]">
        <h2 className="text-page">Four steps, taken together.</h2>
        <ol className="steps-list mt-[clamp(1rem,3svh,2.5rem)]">
          {steps.map(([recruiter, name, candidate], i) => (
            <li
              key={name}
              style={{ "--n": i } as CSSProperties}
              className="step grid-12 content-center items-center gap-y-1 border-t border-white/25 py-2"
            >
              <h3 className="step-word col-span-full desk:order-2 desk:col-span-6 desk:text-center">
                {name}
              </h3>
              <p className="step-side col-span-2 self-start leading-snug desk:order-1 desk:col-span-3 desk:self-center desk:text-lead">
                <span className="block text-small font-semibold">Recruiter</span>
                {recruiter}
              </p>
              <p className="step-side col-span-2 self-start leading-snug desk:order-3 desk:col-span-3 desk:self-center desk:text-right desk:text-lead">
                <span className="block text-small font-semibold">Candidate</span>
                {candidate}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
