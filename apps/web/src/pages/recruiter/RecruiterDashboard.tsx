import type { JobStatus } from "@hireease/shared";
import type { CSSProperties } from "react";
import { Link } from "react-router";
import meeting from "../../assets/people/meeting.jpg";
import { stages, statusLabels } from "../../components/hiring/status";
import { useScrollProgress } from "../../components/motion/useScrollProgress";
import { FillHeading } from "../../components/page/FillHeading";
import {
  HeroLoading,
  HeroPhoto,
  HeroTitle,
  PageHero,
  PhotoHero,
} from "../../components/page/PageHero";
import { ButtonLink } from "../../components/ui/Button";
import { LoadingArea, Skeleton } from "../../components/ui/Feedback";
import { cn } from "../../lib/cn";
import { firstName, formatDay } from "../../lib/format";
import { useSiblingPath } from "../../lib/useSiblingPath";

type Stage = (typeof stages)[number];

export type RecruiterJob = {
  id: string;
  title: string;
  city: string | null;
  remote: boolean;
  status: JobStatus;
  /** When it was published, closed or last saved. */
  changedOn: string;
  /** How many people are at each step. */
  counts: Record<Stage, number>;
};

export type WaitingPerson = {
  id: string;
  name: string;
  photo: string | null;
  jobId: string;
  jobTitle: string;
  met: number;
  asked: number;
  appliedOn: string;
};

type RecruiterDashboardProps = {
  jobs: RecruiterJob[];
  /** People nobody has looked at yet, longest wait first. */
  waiting: WaitingPerson[];
};

/** The longest wait is the largest. The others step down the grid beside it. */
const places = [
  { at: "col-span-full desk:col-span-4", shape: "aspect-[3/2] desk:aspect-square", far: -2 },
  { at: "col-span-2 desk:mt-[5vw]", shape: "aspect-[4/5]", far: -5 },
  { at: "col-span-2 desk:mt-[10vw]", shape: "aspect-[4/5]", far: -9 },
];

const jobPlace = (job: RecruiterJob) =>
  [job.city, job.remote && (job.city ? "remote possible" : "Remote")].filter(Boolean).join(", ");

export function RecruiterDashboard({ jobs, waiting }: RecruiterDashboardProps) {
  const open = jobs.filter((job) => job.status === "open");
  const drafts = jobs.filter((job) => job.status === "draft");
  const closed = jobs.filter((job) => job.status === "closed");

  return (
    <main>
      {waiting[0] ? (
        <WaitingHero waiting={waiting} first={waiting[0]} />
      ) : (
        <QuietHero empty={jobs.length === 0} />
      )}

      {jobs.length > 0 && (
        <section aria-labelledby="open" className="pt-[clamp(3.5rem,8vw,8rem)]">
          <FillHeading id="open" className="mx-gutter">
            Open jobs
          </FillHeading>
          {open.length === 0 ? (
            <p className="px-gutter pt-5 text-lead">
              Candidates cannot see any of your jobs right now.
            </p>
          ) : (
            <ul className="mt-8 border-b border-ink/25 desk:mt-12">
              {open.map((job) => (
                <OpenJob key={job.id} job={job} />
              ))}
            </ul>
          )}
        </section>
      )}
      {drafts.length + closed.length > 0 && (
        <div className="grid-12 gap-y-14 px-gutter py-[clamp(3.5rem,8vw,8rem)]">
          {drafts.length > 0 && (
            <QuietJobs title="Drafts" jobs={drafts} note="Saved on" to="edit" action="Finish it" />
          )}
          {closed.length > 0 && (
            <QuietJobs
              title="Closed"
              jobs={closed}
              note="Closed on"
              to="applicants"
              action="See who applied"
            />
          )}
        </div>
      )}
    </main>
  );
}

/** Opens with the people who have waited longest, because they are the next thing to do. */
function WaitingHero({ waiting, first }: { waiting: WaitingPerson[]; first: WaitingPerson }) {
  const sibling = useSiblingPath();
  const one = waiting.length === 1;
  const more = waiting.length - places.length;
  const address = (person: WaitingPerson) =>
    `${sibling(`jobs/${person.jobId}/applicants`)}?person=${person.id}`;
  return (
    <PageHero>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-heading">Your jobs</h1>
        <ButtonLink to={sibling("jobs/new")} look="outline">
          Post a job
        </ButtonLink>
      </div>
      <HeroTitle
        as="h2"
        lines={one ? ["1 person", "is waiting"] : [`${waiting.length} people`, "are waiting"]}
        className="mt-[clamp(1.5rem,3.5vw,3.5rem)]"
      />
      <div className="grid-12 mt-6 gap-y-9 desk:mt-9">
        <div className="col-span-full desk:col-span-4">
          <p className="text-lead">
            {one ? "This application has" : "These applications have"} not been opened yet.{" "}
            {firstName(first.name)} applied first, on {formatDay(first.appliedOn)}.
          </p>
          <ButtonLink to={address(first)} className="mt-6">
            Start with {firstName(first.name)}
          </ButtonLink>
          {more > 0 && (
            <p className="mt-5">And {more} more, longest wait first, in the lists below.</p>
          )}
        </div>
        <ul className="grid-12 col-span-full items-start gap-y-7 desk:col-span-8 desk:grid-cols-8">
          {waiting.slice(0, places.length).map((person, i) => (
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
              <div className="mt-3">
                <h3
                  className={cn(
                    "leading-tight font-semibold wrap-anywhere",
                    i === 0 && "text-heading",
                  )}
                >
                  <Link
                    to={address(person)}
                    className="underline-offset-4 after:absolute after:inset-0 group-hover:underline"
                  >
                    {person.name}
                  </Link>
                </h3>
                <p className="mt-1 text-small">
                  Meets {person.met} of {person.asked}. {person.jobTitle}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </PageHero>
  );
}

function QuietHero({ empty }: { empty: boolean }) {
  const sibling = useSiblingPath();
  return (
    <PhotoHero
      top={<h1 className="text-heading">Your jobs</h1>}
      title={<HeroTitle as="h2" lines={empty ? ["No jobs", "yet"] : ["Nobody", "is waiting"]} />}
      photo={meeting}
      focus="object-[50%_45%]"
    >
      <p className="text-lead">
        {empty
          ? "Post your first one, and everyone who applies appears here with the step they have reached."
          : "You have looked at every application. New ones appear here first."}
      </p>
      <ButtonLink to={sibling("jobs/new")} className="mt-6">
        Post a job
      </ButtonLink>
    </PhotoHero>
  );
}

function OpenJob({ job }: { job: RecruiterJob }) {
  const sibling = useSiblingPath();
  const applicants = sibling(`jobs/${job.id}/applicants`);
  const ref = useScrollProgress<HTMLLIElement>({ from: 0.95, to: 0.45 });
  return (
    <li ref={ref} className="fill-row relative border-t border-ink/25">
      <div className="grid-12 items-end gap-y-6 px-gutter py-[clamp(1.5rem,3vw,3rem)]">
        <h3 className="fill-row-title col-span-full text-[clamp(1.802rem,4.9vw,5.202rem)] leading-none font-semibold tracking-[-0.045em] wrap-anywhere desk:col-span-8">
          <Link to={applicants} className="after:absolute after:inset-0">
            {job.title}
          </Link>
        </h3>
        <div className="relative z-10 flex flex-wrap gap-2.5 max-desk:order-last max-desk:col-span-full desk:col-span-4 desk:justify-end">
          <ButtonLink look="outline" to={applicants} aria-label={`Applicants for ${job.title}`}>
            Applicants
          </ButtonLink>
          <ButtonLink
            look="quiet"
            to={sibling(`jobs/${job.id}/edit`)}
            aria-label={`Edit ${job.title}`}
          >
            Edit
          </ButtonLink>
        </div>
        <div className="col-span-full self-start desk:col-span-4">
          <p className="font-semibold">{jobPlace(job)}</p>
          <p>Posted on {formatDay(job.changedOn)}</p>
        </div>
        <StageCounts counts={job.counts} />
      </div>
    </li>
  );
}

/** How many people are at each step. Coral marks the ones nobody has looked at. */
function StageCounts({ counts }: { counts: RecruiterJob["counts"] }) {
  return (
    <dl className="col-span-full grid grid-cols-3 gap-x-1.5 gap-y-4 sm:grid-cols-5 desk:col-span-8">
      {stages.map((stage, i) => {
        const count = counts[stage];
        const color = stage === "applied" ? "var(--color-coral)" : "var(--color-teal)";
        return (
          <div key={stage} className="flex min-w-0 flex-col-reverse justify-end">
            <dt className="text-small leading-tight">{statusLabels[stage]}</dt>
            <dd className={cn("text-page", count === 0 && "opacity-65")}>
              <span
                aria-hidden="true"
                className="bar mb-2.5"
                style={
                  {
                    "--n": i,
                    "--bar": count ? color : "transparent",
                    "--bar-hover": count ? "var(--color-ink)" : "transparent",
                  } as CSSProperties
                }
              />
              {count}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}

type QuietJobsProps = {
  title: string;
  jobs: RecruiterJob[];
  note: string;
  to: "edit" | "applicants";
  action: string;
};

function QuietJobs({ title, jobs, note, to, action }: QuietJobsProps) {
  const sibling = useSiblingPath();
  return (
    <section aria-label={title} className="col-span-full desk:col-span-6">
      <FillHeading>{title}</FillHeading>
      <ul className="mt-7 border-b border-line">
        {jobs.map((job) => (
          <li
            key={job.id}
            className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t border-line py-5"
          >
            <div className="min-w-0">
              <h3 className="text-heading wrap-anywhere">{job.title}</h3>
              <p className="mt-1 text-ink-soft">
                {note} {formatDay(job.changedOn)}
              </p>
            </div>
            <ButtonLink
              look="quiet"
              className="-mx-3"
              to={sibling(`jobs/${job.id}/${to}`)}
              aria-label={`${action}: ${job.title}`}
            >
              {action}
            </ButtonLink>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function RecruiterDashboardLoading() {
  return (
    <main>
      <HeroLoading title="Your jobs" />
      <LoadingArea label="Loading your jobs">
        <div className="grid gap-5 px-gutter py-12">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      </LoadingArea>
    </main>
  );
}
