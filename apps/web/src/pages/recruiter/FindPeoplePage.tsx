import type { FirstMessage } from "@hireease/shared";
import { useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router";
import studio from "../../assets/people/studio.jpg";
import { MatchTable, type MatchRow } from "../../components/hiring/MatchTable";
import { scrollToElement } from "../../components/motion/smoothScroll";
import { HeroPhoto } from "../../components/page/PageHero";
import { countMet, gapNote, ResultRow } from "../../components/search/ResultRow";
import {
  NothingFound,
  ResultList,
  ResultsFailed,
  ResultsLoading,
  type Narrow,
} from "../../components/search/Results";
import { SearchHero } from "../../components/search/SearchHero";
import { Button } from "../../components/ui/Button";
import { Notice } from "../../components/ui/Feedback";
import { cn } from "../../lib/cn";
import { firstName } from "../../lib/format";
import { useSearch, type Found } from "../../lib/useSearch";
import { useSiblingPath } from "../../lib/useSiblingPath";
import { FirstMessageDialog } from "./FirstMessageDialog";

export type FoundPerson = {
  id: string;
  name: string;
  title: string;
  city: string | null;
  remote: boolean;
  photo: string | null;
  skills: string[];
  match: MatchRow[];
};

type FindPeoplePageProps = {
  /** Jobs a conversation can be about. */
  openJobs: { id: string; title: string }[];
  search: (text: string) => Promise<Found<FoundPerson>>;
  onMessage: (personId: string, message: FirstMessage) => Promise<void>;
};

const examples = [
  "React developer in Colombo with 3 years’ experience",
  "Someone who knows Node and TypeScript and can work remote",
  "Vue developer in Kandy",
];

const narrows: Narrow<FoundPerson>[] = [
  { label: "Meets everything", fits: (person) => countMet(person.match) === person.match.length },
  { label: "Open to remote", fits: (person) => person.remote },
];

// The closest match is the largest. The others step down the grid beside it.
const places = [
  { at: "col-span-full desk:col-span-3", shape: "aspect-[3/2] desk:aspect-[4/5]", far: -2 },
  { at: "col-span-2 desk:mt-[4vw]", shape: "aspect-[4/5]", far: -5 },
  { at: "col-span-2 desk:mt-[8vw]", shape: "aspect-[4/5]", far: -8 },
];

export function FindPeoplePage({ openJobs, search, onMessage }: FindPeoplePageProps) {
  const { text, state, look } = useSearch(search);
  const found = state.kind === "done" ? state.found : null;
  const [opened, setOpened] = useState<Record<string, boolean>>({});
  const [writing, setWriting] = useState<FoundPerson | null>(null);
  const [written, setWritten] = useState<string[]>([]);
  const rows = useRef(new Map<string, HTMLLIElement>());
  const people = found?.results ?? [];
  const isOpen = (person: FoundPerson) => opened[person.id] ?? person === people[0];

  function show(person: FoundPerson) {
    setOpened((current) => ({ ...current, [person.id]: true }));
    const row = rows.current.get(person.id);
    if (!row) return;
    scrollToElement(row);
    row.querySelector("button")?.focus({ preventScroll: true });
  }

  return (
    <main>
      <SearchHero
        heading="Find people"
        title={["Describe", "the person"]}
        label="Describe the person you need"
        placeholder="Type who you need"
        buttonLabel="Find people"
        examples={examples}
        photo={studio}
        text={text}
        heard={found?.heard ?? []}
        busy={state.kind === "busy"}
        onSearch={(next) => {
          setOpened({});
          look(next);
        }}
        summary={
          found && people.length > 0 ? (
            <>
              <p className="text-lead">
                {people.length === 1 ? "1 person" : `${people.length} people`}, closest match first.
                Everyone here chose Open to Work.
              </p>
              {found.simple && (
                <p className="mt-2">
                  Our AI is not answering right now, so this search only compared your words.
                </p>
              )}
            </>
          ) : state.kind === "failed" ? (
            <p className="text-lead">The search did not finish. You can try again below.</p>
          ) : undefined
        }
        found={
          people.length > 0 ? (
            <ul className="grid-12 items-start gap-y-7 desk:grid-cols-7">
              {people.slice(0, places.length).map((person, i) => (
                <li
                  key={person.id}
                  className={cn("hero-drift group relative min-w-0", places[i]!.at)}
                  style={{ "--far": `${places[i]!.far}vw` } as CSSProperties}
                >
                  <HeroPhoto
                    name={person.name}
                    src={person.photo}
                    className={cn(places[i]!.shape, "object-[50%_18%]")}
                  />
                  <button
                    type="button"
                    onClick={() => show(person)}
                    className="mt-3 block text-left leading-tight font-semibold underline-offset-4 wrap-anywhere group-hover:underline after:absolute after:inset-0"
                  >
                    {person.name}
                  </button>
                  <p className="mt-1 text-small">
                    Meets {countMet(person.match)} of {person.match.length}
                  </p>
                </li>
              ))}
            </ul>
          ) : undefined
        }
      />

      {state.kind === "busy" && <ResultsLoading label="Looking for people" />}
      {state.kind === "failed" && <ResultsFailed onRetry={() => look(text)} />}
      {found && people.length === 0 && (
        <NothingFound title="Nobody fits yet">
          Try naming a skill, a city, years of experience or remote work. Fewer details find more
          people.
        </NothingFound>
      )}
      {people.length > 0 && (
        <ResultList key={text} title="Who fits, and why" results={people} narrows={narrows}>
          {(person, i) => (
            <ResultRow
              key={person.id}
              ref={(row) => {
                if (row) rows.current.set(person.id, row);
                else rows.current.delete(person.id);
              }}
              order={i}
              title={person.name}
              place={person.city ? `${person.title}, ${person.city}` : person.title}
              note={gapNote(person.match, "Meets everything you asked for")}
              match={person.match}
              open={isOpen(person)}
              onOpen={(open) => setOpened((current) => ({ ...current, [person.id]: open }))}
            >
              <PersonWhy
                person={person}
                written={written.includes(person.id)}
                onWrite={() => setWriting(person)}
              />
            </ResultRow>
          )}
        </ResultList>
      )}

      <FirstMessageDialog
        key={writing?.id ?? "nobody"}
        person={writing}
        jobs={openJobs}
        onClose={() => setWriting(null)}
        onSend={async (message) => {
          if (!writing) return;
          await onMessage(writing.id, message);
          setWritten((current) => [...current, writing.id]);
          setWriting(null);
        }}
      />
    </main>
  );
}

type PersonWhyProps = { person: FoundPerson; written: boolean; onWrite: () => void };

function PersonWhy({ person, written, onWrite }: PersonWhyProps) {
  const sibling = useSiblingPath();
  const name = firstName(person.name);
  return (
    <div className="grid-12 gap-y-8">
      <div className="col-span-full min-w-0 desk:col-span-4">
        {person.skills.length > 0 && (
          <p className="text-lead wrap-anywhere">
            <span className="font-semibold">{name} lists</span> {person.skills.join(", ")}
          </p>
        )}
        {written ? (
          <div className="mt-6">
            <Notice tone="done">
              Your message is sent.{" "}
              <Link to={sibling("messages")} className="underline underline-offset-4">
                Open Messages
              </Link>
            </Notice>
          </div>
        ) : (
          <Button className="mt-6" onClick={onWrite}>
            Message {name}
          </Button>
        )}
      </div>
      <div className="col-span-full min-w-0 overflow-x-clip desk:col-span-7 desk:col-start-6">
        <MatchTable
          caption={`What you asked for, and what ${name} has`}
          askedBy="You asked for"
          heldBy={`${name} has`}
          rows={person.match}
        />
      </div>
    </div>
  );
}
