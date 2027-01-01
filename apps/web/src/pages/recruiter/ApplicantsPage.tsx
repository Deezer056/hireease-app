import {
  canChangeStatus,
  type ApplicationStatus,
  type HistoryEntry,
  type JobStatus,
  type OfferTerms,
} from "@hireease/shared";
import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import meeting from "../../assets/people/meeting.jpg";
import { MatchTable, type MatchRow } from "../../components/hiring/MatchTable";
import { Portrait } from "../../components/hiring/Portrait";
import { StageTracker } from "../../components/hiring/StageTracker";
import { recruiterNext, stages, statusLabels } from "../../components/hiring/status";
import { beat } from "../../components/motion/useSeen";
import {
  HeroLoading,
  HeroPhoto,
  HeroTitle,
  PageHero,
  PhotoHero,
} from "../../components/page/PageHero";
import { Part } from "../../components/page/Part";
import { Button, ButtonLink } from "../../components/ui/Button";
import { LoadingArea, Notice, Skeleton } from "../../components/ui/Feedback";
import { cn } from "../../lib/cn";
import { firstName, formatDay } from "../../lib/format";
import { useSiblingPath } from "../../lib/useSiblingPath";
import { OfferDialog } from "./OfferDialog";
import { RejectDialog } from "./RejectDialog";

export type Applicant = {
  id: string;
  name: string;
  title: string;
  city: string | null;
  photo: string | null;
  status: ApplicationStatus;
  appliedOn: string;
  match: MatchRow[];
  skills: string[];
  experience: HistoryEntry[];
  cv: { name: string; url: string } | null;
};

export type ApplicantActions = {
  move: (id: string, to: "under_review" | "interview") => Promise<void>;
  offer: (id: string, terms: OfferTerms) => Promise<void>;
  reject: (id: string) => Promise<void>;
};

type ApplicantsPageProps = {
  job: { title: string; status: JobStatus; salary: number | null };
  applicants: Applicant[];
  actions: ApplicantActions;
};

type Filter = "all" | (typeof stages)[number] | "ended";

const hasEnded = (status: ApplicationStatus) => status === "rejected" || status === "withdrawn";
const met = (person: Applicant) => person.match.filter((row) => row.met).length;

const filters: Filter[] = ["all", ...stages, "ended"];
const filterLabel = (filter: Filter) =>
  filter === "all" ? "All" : filter === "ended" ? "Ended" : statusLabels[filter];
const fits = (filter: Filter) => (person: Applicant) =>
  filter === "all" || (filter === "ended" ? hasEnded(person.status) : person.status === filter);

/** Closest match first. Applications that ended go last. */
const inOrder = (a: Applicant, b: Applicant) =>
  Number(hasEnded(a.status)) - Number(hasEnded(b.status)) ||
  met(b) - met(a) ||
  a.appliedOn.localeCompare(b.appliedOn);

export function ApplicantsPage({ job, applicants, actions }: ApplicantsPageProps) {
  const sibling = useSiblingPath();
  const [params] = useSearchParams();
  const [filter, setFilter] = useState<Filter>("all");
  const sorted = [...applicants].sort(inOrder);
  const visible = sorted.filter(fits(filter));

  // The address holds the chosen person, so Back on a phone returns to the list.
  const chosen = applicants.find((person) => person.id === params.get("person"));
  const open = chosen ?? visible[0] ?? sorted[0];

  const addressOf = (id: string | null) => {
    const next = new URLSearchParams(params);
    if (id) next.set("person", id);
    else next.delete("person");
    return `?${next}`;
  };

  if (!open) {
    return (
      <main>
        <PhotoHero
          top={
            <div className="flex items-center justify-between gap-4">
              <h1 className="min-w-0 text-heading wrap-anywhere">{job.title}</h1>
              <ButtonLink look="outline" to={sibling("edit")}>
                Edit job
              </ButtonLink>
            </div>
          }
          title={<HeroTitle as="h2" lines={["Nobody has", "applied yet"]} />}
          photo={meeting}
          focus="object-[50%_45%]"
        >
          <p className="text-lead">
            New applications appear here, closest match first. You can also look for people
            yourself.
          </p>
          <ButtonLink to={sibling("../../find-people")} className="mt-6">
            Find people
          </ButtonLink>
        </PhotoHero>
      </main>
    );
  }

  return (
    <main>
      <PageHero>
        <div className={cn("flex items-center justify-between gap-4", chosen && "max-desk:hidden")}>
          <div className="min-w-0 items-baseline gap-x-4 desk:flex">
            <h1 className="text-section wrap-anywhere desk:text-heading">{job.title}</h1>
            <p className="max-desk:mt-3">
              {applicants.length === 1 ? "1 person" : `${applicants.length} people`} applied
              {job.status === "closed" && ". This job is closed"}
            </p>
          </div>
          <ButtonLink look="outline" to={sibling("edit")} className="shrink-0 max-desk:self-start">
            Edit job
          </ButtonLink>
        </div>

        <div className="grid-12 mt-6 desk:mt-8">
          <div className={cn("col-span-full desk:col-span-4", chosen && "max-desk:hidden")}>
            <div role="group" aria-label="Show applicants by step" className="flex flex-wrap gap-2">
              {filters.map((option) => {
                const count = applicants.filter(fits(option)).length;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={filter === option}
                    onClick={() => setFilter(option)}
                    className={cn(
                      "pressable min-h-11 rounded-control border-[1.5px] px-3 text-small font-semibold",
                      filter === option
                        ? "border-white bg-white text-deep"
                        : "border-white/35 hover:border-white",
                    )}
                  >
                    {filterLabel(option)} {count}
                  </button>
                );
              })}
            </div>
            <nav aria-label="Applicants" className="mt-5">
              {visible.length === 0 ? (
                <p className="border-t border-white/25 py-6">Nobody is at this step.</p>
              ) : (
                <ul className="border-b border-white/25 desk:max-h-[max(26rem,58svh)] desk:overflow-y-auto">
                  {visible.map((person, i) => (
                    <li
                      key={person.id}
                      className="rise-quick border-t border-white/25"
                      style={beat(i, { gap: 45, most: 240 })}
                    >
                      <Link
                        to={addressOf(person.id)}
                        aria-current={person === open ? "true" : undefined}
                        className={cn(
                          "person-row grid grid-cols-[3.75rem_minmax(0,1fr)_auto] items-center gap-x-4 py-2.5 desk:pr-3 desk:-outline-offset-3",
                          person === open && "desk:[--in:1]",
                        )}
                      >
                        <Portrait
                          name={person.name}
                          photo={person.photo}
                          className="aspect-square"
                        />
                        <span className="min-w-0">
                          <span className="block leading-snug font-semibold wrap-anywhere">
                            {person.name}
                          </span>
                          <span className="block text-small">{statusLabels[person.status]}</span>
                        </span>
                        <span className="font-semibold whitespace-nowrap">
                          <span className="sr-only">Meets </span>
                          {met(person)} of {person.match.length}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </nav>
          </div>

          <div className={cn("col-span-full desk:col-span-8", !chosen && "max-desk:hidden")}>
            <Link
              to={addressOf(null)}
              className="mb-4 inline-block py-2 font-semibold underline underline-offset-4 desk:hidden"
            >
              All applicants
            </Link>
            <PersonOpening
              key={open.id}
              person={open}
              job={job}
              actions={actions}
              chosen={chosen === open}
            />
          </div>
        </div>
      </PageHero>
      <PersonDetails key={open.id} person={open} className={cn(!chosen && "max-desk:hidden")} />
    </main>
  );
}

const moved: Partial<Record<ApplicationStatus, (name: string) => string>> = {
  under_review: (name) => `${name} can see that you are reading the application.`,
  interview: (name) => `${name} can see that you want to talk. Agree a time by message.`,
  offer: (name) => `Your offer is sent. ${name} can accept it or turn it down.`,
  rejected: (name) => `${name} can see that you are not continuing.`,
};

type PersonOpeningProps = {
  person: Applicant;
  job: ApplicantsPageProps["job"];
  actions: ApplicantActions;
  /** True when someone picked this person, and not when they only come first in the list. */
  chosen: boolean;
};

/** Who this is, where they stand and what the recruiter can do next. */
function PersonOpening({ person, job, actions, chosen }: PersonOpeningProps) {
  const sibling = useSiblingPath();
  const [asking, setAsking] = useState<"offer" | "reject" | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<"moved" | "failed" | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const name = firstName(person.name);
  const { status } = person;

  // Opening someone moves the reader to them: down the page on a phone, in place on a laptop.
  useEffect(() => {
    if (!chosen) return;
    heading.current?.focus({ preventScroll: true });
    if (!matchMedia("(min-width: 54rem)").matches) window.scrollTo({ top: 0, behavior: "instant" });
  }, [chosen]);

  async function move(to: "under_review" | "interview") {
    if (busy) return;
    setBusy(true);
    setResult(null);
    try {
      await actions.move(person.id, to);
      setResult("moved");
    } catch {
      setResult("failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <HeroTitle
        as="h2"
        ref={heading}
        quick
        lines={person.name.split(" ")}
        className="[--fit:124vw]"
      />
      <div className="mt-6 grid grid-cols-8 gap-x-column gap-y-7 desk:mt-8">
        <div className="col-span-full desk:order-2 desk:col-span-3">
          <HeroPhoto
            name={person.name}
            src={person.photo}
            className="aspect-[4/3] object-[50%_18%] desk:aspect-[4/5]"
          />
        </div>
        <div className="col-span-full min-w-0 desk:col-span-5">
          <p className="text-heading">
            {person.city ? `${person.title}, ${person.city}` : person.title}
          </p>
          <p className="mt-1">Applied on {formatDay(person.appliedOn)}</p>
          <div className="mt-7 [--done:white] [--p:1]">
            <StageTracker status={status} />
          </div>
          <p className="mt-5 text-lead">{recruiterNext[status](name)}</p>
          {result && (
            <div className="mt-4">
              <Notice tone={result === "failed" ? "problem" : "done"}>
                {result === "failed"
                  ? "Nothing was changed. Check your connection and try again."
                  : moved[status]?.(name)}
              </Notice>
            </div>
          )}
          {!hasEnded(status) && (
            <div className="mt-5 flex flex-wrap gap-2.5">
              {status === "applied" && (
                <Button onClick={() => void move("under_review")} busyLabel={busy && "Moving…"}>
                  Start reviewing
                </Button>
              )}
              {status === "under_review" && (
                <Button onClick={() => void move("interview")} busyLabel={busy && "Moving…"}>
                  Invite to interview
                </Button>
              )}
              {status === "interview" && (
                <Button onClick={() => setAsking("offer")}>Make an offer</Button>
              )}
              <ButtonLink look="outline" to={sibling("../../messages")}>
                Message
              </ButtonLink>
              {canChangeStatus("recruiter", status, "rejected") && (
                <Button look="quiet" onClick={() => setAsking("reject")}>
                  Reject
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      <OfferDialog
        open={asking === "offer"}
        name={name}
        jobTitle={job.title}
        salary={job.salary}
        onClose={() => setAsking(null)}
        onSend={async (terms) => {
          await actions.offer(person.id, terms);
          setAsking(null);
          setResult("moved");
        }}
      />
      <RejectDialog
        open={asking === "reject"}
        name={name}
        offered={status === "offer"}
        onClose={() => setAsking(null)}
        onConfirm={async () => {
          await actions.reject(person.id);
          setAsking(null);
          setResult("moved");
        }}
      />
    </div>
  );
}

/** Why this person fits, in the order a recruiter asks. */
function PersonDetails({ person, className }: { person: Applicant; className?: string }) {
  const name = firstName(person.name);
  return (
    <div className={cn("overflow-x-clip px-gutter py-[clamp(1.5rem,4vw,4rem)]", className)}>
      <Part title={`Meets ${met(person)} of ${person.match.length}`}>
        <MatchTable
          caption={`What the job asks for, and what ${name} has`}
          askedBy="This job asks for"
          heldBy={`${name} has`}
          rows={person.match}
        />
      </Part>
      <Part title="Experience">
        {person.experience.length === 0 ? (
          <p className="text-lead">{name} has not added any jobs.</p>
        ) : (
          <ul className="border-b border-line">
            {person.experience.map((entry) => (
              <li
                key={entry.id}
                className="grid gap-x-column gap-y-1 border-t border-line py-6 sm:grid-cols-7"
              >
                <p className="text-lead sm:col-span-2">
                  {entry.from} to {entry.to ?? "now"}
                </p>
                <div className="min-w-0 sm:col-span-5">
                  <h3 className="text-heading">{entry.title}</h3>
                  <p className="mt-1 text-ink-soft">{entry.place}</p>
                  {entry.details && <p className="mt-3 max-w-[60ch]">{entry.details}</p>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Part>
      {person.skills.length > 0 && (
        <Part title="Skills">
          <p className="text-page wrap-anywhere">{person.skills.join(", ")}</p>
        </Part>
      )}
      <Part title="CV">
        {person.cv ? (
          <a
            href={person.cv.url}
            target="_blank"
            rel="noreferrer"
            className="underline-grow inline-block py-2 text-page wrap-anywhere [--under:1]"
          >
            {person.cv.name}{" "}
            <span className="text-body font-normal tracking-normal">(opens in a new tab)</span>
          </a>
        ) : (
          <p className="text-lead">{name} did not add a CV.</p>
        )}
      </Part>
    </div>
  );
}

export function ApplicantsLoading() {
  return (
    <main>
      <HeroLoading title="Applicants" />
      <LoadingArea label="Loading the applicants">
        <div className="grid gap-3 px-gutter py-12">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-19 w-full" />
          ))}
        </div>
      </LoadingArea>
    </main>
  );
}
