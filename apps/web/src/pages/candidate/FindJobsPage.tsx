import { useState } from "react";
import { Link } from "react-router";
import meeting from "../../assets/people/meeting.jpg";
import { Apply } from "../../components/hiring/Apply";
import { MatchTable, type MatchRow } from "../../components/hiring/MatchTable";
import { countMet, gapNote, ResultRow } from "../../components/search/ResultRow";
import {
  NothingFound,
  ResultList,
  ResultsFailed,
  ResultsLoading,
  type Narrow,
} from "../../components/search/Results";
import { SearchHero } from "../../components/search/SearchHero";
import { formatSalary } from "../../lib/format";
import { useSearch, type Found } from "../../lib/useSearch";
import { useSiblingPath } from "../../lib/useSiblingPath";

export type FoundJob = {
  id: string;
  title: string;
  company: string;
  city: string | null;
  remote: boolean;
  /** LKR a month, or null when the company did not say. */
  salary: number | null;
  description: string;
  applied: boolean;
  match: MatchRow[];
};

type FindJobsPageProps = {
  /** A sentence made from the profile, or null while the profile is too empty for one. */
  aboutMe: string | null;
  /** Plain names of what the profile needs before applying, such as "your city". */
  profileNeeds: string[];
  search: (text: string) => Promise<Found<FoundJob>>;
  onApply: (jobId: string) => Promise<void>;
};

const examples = [
  "I know React, have 3 years’ experience and want remote work",
  "Node developer in Colombo with 5 years’ experience",
  "I know Vue and live in Kandy",
];

const narrows: Narrow<FoundJob>[] = [
  { label: "You meet everything", fits: (job) => countMet(job.match) === job.match.length },
  { label: "Remote possible", fits: (job) => job.remote },
  { label: "Says the salary", fits: (job) => job.salary !== null },
];

export function FindJobsPage({ aboutMe, profileNeeds, search, onApply }: FindJobsPageProps) {
  const { text, state, look } = useSearch(search);
  const found = state.kind === "done" ? state.found : null;
  const [opened, setOpened] = useState<Record<string, boolean>>({});
  const jobs = found?.results ?? [];

  return (
    <main>
      <SearchHero
        heading="Find jobs"
        title={["Describe", "yourself"]}
        label="Describe yourself"
        placeholder="Type what you do"
        buttonLabel="Find jobs"
        examples={aboutMe ? [aboutMe, ...examples.slice(0, 2)] : examples}
        photo={meeting}
        text={text}
        heard={found?.heard ?? []}
        busy={state.kind === "busy"}
        onSearch={(next) => {
          setOpened({});
          look(next);
        }}
        summary={
          found && jobs.length > 0 ? (
            <>
              <p className="text-lead">
                {jobs.length === 1 ? "1 job" : `${jobs.length} jobs`}, closest match first. Open one
                to see what you meet and what is missing.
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
      />

      {state.kind === "busy" && <ResultsLoading label="Looking for jobs" />}
      {state.kind === "failed" && <ResultsFailed onRetry={() => look(text)} />}
      {found && jobs.length === 0 && (
        <NothingFound title="No jobs fit yet">
          Try naming a skill, a city, your years of experience or remote work. Fewer details find
          more jobs.
        </NothingFound>
      )}
      {jobs.length > 0 && (
        <ResultList key={text} title="What fits, and why" results={jobs} narrows={narrows}>
          {(job, i) => (
            <ResultRow
              key={job.id}
              order={i}
              title={job.title}
              place={job.city ? `${job.company}, ${job.city}` : job.company}
              note={
                job.applied ? "You applied" : gapNote(job.match, "You meet everything it asks for")
              }
              match={job.match}
              open={opened[job.id] ?? job === jobs[0]}
              onOpen={(open) => setOpened((current) => ({ ...current, [job.id]: open }))}
            >
              <JobWhy job={job} needs={profileNeeds} onApply={() => onApply(job.id)} />
            </ResultRow>
          )}
        </ResultList>
      )}
    </main>
  );
}

type JobWhyProps = { job: FoundJob; needs: string[]; onApply: () => Promise<void> };

function JobWhy({ job, needs, onApply }: JobWhyProps) {
  const sibling = useSiblingPath();
  return (
    <div className="grid-12 gap-y-8">
      <div className="col-span-full min-w-0 desk:col-span-4">
        <p className="text-heading">
          {job.salary === null ? "The company did not say the salary" : formatSalary(job.salary)}
        </p>
        <p className="mt-3 max-w-[46ch] wrap-anywhere whitespace-pre-line">{job.description}</p>
        <Link
          to={sibling(`jobs/${job.id}`)}
          className="mt-2 inline-block py-2 font-semibold underline underline-offset-4"
        >
          Read the whole job
        </Link>
        <div className="mt-4">
          <Apply
            title={job.title}
            applied={job.applied}
            needs={needs}
            profileTo={sibling("profile")}
            applicationsTo={sibling("applications")}
            onApply={onApply}
          />
        </div>
      </div>
      <div className="col-span-full min-w-0 overflow-x-clip desk:col-span-7 desk:col-start-6">
        <MatchTable
          caption={`What ${job.title} asks for, and what you have`}
          askedBy="This job asks for"
          heldBy="You have"
          rows={job.match}
        />
      </div>
    </div>
  );
}
