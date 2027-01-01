import { useState } from "react";
import { Reveal } from "../../components/motion/Reveal";
import { JobRow } from "../../components/hiring/JobRow";
import { SearchBar } from "../../components/ui/SearchBar";
import { Help } from "./FindPeople";
import { findJobs } from "./sampleSearch";
import { Sentence } from "./Sentence";

const example = "I know React, have 3 years’ experience and want remote work";

export function FindJobs() {
  const [search, setSearch] = useState({ text: example, run: 0 });
  const results = findJobs(search.text);

  return (
    <section id="jobs" className="bg-mist py-[clamp(5rem,9vw,9rem)]">
      <div className="grid-12 px-gutter">
        <h2 className="col-span-full text-heading desk:col-span-3 desk:col-start-10 desk:row-start-1">
          Describe yourself.
        </h2>
        <p className="col-span-full max-desk:mt-4 desk:col-span-9 desk:row-start-1">Example</p>
        <Sentence text={example} className="col-span-full mt-2 desk:col-span-9" />
        <div className="col-span-full mt-8 desk:col-span-7 desk:mt-12">
          <SearchBar
            label="Describe yourself"
            placeholder="Type what you do"
            buttonLabel="Find jobs"
            onSearch={(text) => setSearch(({ run }) => ({ text: text || example, run: run + 1 }))}
          />
        </div>
      </div>
      <div aria-live="polite" className="mt-[clamp(3rem,6vw,6rem)]">
        {results.length === 0 ? (
          <div className="px-gutter">
            <Help />
          </div>
        ) : (
          <Reveal key={search.run}>
            <ul className="border-b border-ink/25">
              {results.map((job, i) => (
                <JobRow key={job.id} {...job} order={i} />
              ))}
            </ul>
          </Reveal>
        )}
      </div>
    </section>
  );
}
