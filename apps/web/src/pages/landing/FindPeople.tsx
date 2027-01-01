import { useState } from "react";
import { Reveal } from "../../components/motion/Reveal";
import { beat } from "../../components/motion/useSeen";
import { useScrollProgress } from "../../components/motion/useScrollProgress";
import { SearchBar } from "../../components/ui/SearchBar";
import { cn } from "../../lib/cn";
import { findPeople, type Result } from "./sampleSearch";
import { Sentence } from "./Sentence";

const example = "React developer in Colombo with 3 years’ experience";

// The best match is the largest. The others step down the grid beside it.
const places = [
  "col-span-full desk:col-span-6",
  "col-span-2 desk:col-span-3 desk:mt-[9vw]",
  "col-span-2 desk:col-span-3 desk:mt-[20vw]",
];

export function FindPeople() {
  const [search, setSearch] = useState({ text: example, run: 0 });
  const results = findPeople(search.text);
  const drift = useScrollProgress<HTMLUListElement>({ from: 1, to: -0.3 });

  return (
    <section
      id="people"
      className="px-gutter pt-[clamp(5rem,11vw,11rem)] pb-[clamp(5rem,9vw,9rem)]"
    >
      <div className="grid-12">
        <h2 className="col-span-full text-heading desk:col-span-3">Describe the person.</h2>
        <p className="col-span-full max-desk:mt-4 desk:col-span-9">Example</p>
        <Sentence text={example} className="col-span-full mt-2 desk:col-span-9 desk:col-start-4" />
        <div className="col-span-full mt-8 desk:col-span-7 desk:col-start-4 desk:mt-12">
          <SearchBar
            label="Describe the person you need"
            placeholder="Type who you need"
            buttonLabel="Find people"
            onSearch={(text) => setSearch(({ run }) => ({ text: text || example, run: run + 1 }))}
          />
        </div>
      </div>
      <div aria-live="polite" className="mt-[clamp(3rem,6vw,6rem)]">
        {results.length === 0 ? (
          <Help />
        ) : (
          <Reveal key={search.run}>
            <ul ref={drift} className="grid-12 items-start gap-y-8">
              {results.map((person, i) => (
                <li
                  key={person.id}
                  className={cn("drift", places[i])}
                  style={{ "--far": `${[0, -2.5, -7][i]}vw` } as React.CSSProperties}
                >
                  <div className="rise" style={beat(i, { gap: 110 })}>
                    <Person {...person} first={i === 0} />
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
        )}
      </div>
    </section>
  );
}

export function Help() {
  return (
    <p className="py-12 text-page">
      Try naming a skill, a city, years of experience or remote work.
    </p>
  );
}

function Person({ first, ...person }: Result & { first: boolean }) {
  return (
    <article className="group">
      <div className="overflow-hidden rounded-control">
        <img
          src={person.photo}
          width={800}
          height={1000}
          loading="lazy"
          alt=""
          className={cn(
            "w-full object-cover transition-transform duration-[700ms] ease-out group-hover:scale-[1.05] motion-reduce:group-hover:scale-100",
            first ? "aspect-[1/1]" : "aspect-[4/5]",
          )}
        />
      </div>
      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className={first ? "text-page" : "text-lead leading-tight font-semibold"}>
          {person.title}
        </h3>
        <b className={cn("font-semibold whitespace-nowrap", first && "text-heading")}>
          {person.met} of {person.of}
        </b>
      </div>
      <p className={cn("mt-1 text-ink-soft", !first && "text-small")}>{person.note}</p>
    </article>
  );
}
