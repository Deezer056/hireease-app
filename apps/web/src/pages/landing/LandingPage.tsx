import { Reveal } from "../../components/motion/Reveal";
import { useSmoothScroll } from "../../components/motion/smoothScroll";
import { beat } from "../../components/motion/useSeen";
import { BothSides } from "./BothSides";
import { Closing } from "./Closing";
import { Conversation } from "./Conversation";
import { FindJobs } from "./FindJobs";
import { FindPeople } from "./FindPeople";
import { Hero } from "./Hero";
import "./landing.css";
import { Steps } from "./Steps";

const fair = [
  ["Nobody is rejected automatically", "A low match moves down the list. It never disappears."],
  ["Candidates see their own gaps", "You know what a recruiter will ask before you apply."],
  ["Photos don’t change a match", "Only skills, place, experience and working style count."],
] as const;

export function LandingPage() {
  useSmoothScroll();
  return (
    <>
      <Hero />
      <main>
        <FindPeople />
        <FindJobs />
        <Steps />
        <BothSides />
        <Conversation />
        <section className="px-gutter py-[clamp(4.5rem,9vw,9rem)]">
          <Reveal className="grid-12 gap-y-10">
            <h2 className="rise col-span-full text-section desk:col-span-5">Fair to both sides.</h2>
            <ul className="col-span-full grid gap-[clamp(2.5rem,5vw,5rem)] desk:col-span-6 desk:col-start-7 desk:pt-[0.6rem]">
              {fair.map(([title, text], i) => (
                <li key={title} style={beat(i + 1, { gap: 110 })} className="rise">
                  <h3 className="text-page">{title}</h3>
                  <p className="mt-3 max-w-[36ch] text-lead text-ink-soft">{text}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        </section>
        <Closing />
      </main>
      <footer className="bg-deep px-gutter pt-8 pb-11 text-small text-white">
        <p>
          HireEase is a portfolio project. The people and jobs on this page are made up, and the
          photos are AI-generated.
        </p>
      </footer>
    </>
  );
}
