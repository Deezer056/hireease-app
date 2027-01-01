import type { ApplicationStatus, Visibility } from "@hireease/shared";
import { useState } from "react";
import { Link } from "react-router";
import meeting from "../../assets/people/meeting.jpg";
import { JobRow } from "../../components/hiring/JobRow";
import { StageTracker } from "../../components/hiring/StageTracker";
import { StatusTag } from "../../components/hiring/StatusTag";
import { candidateNext } from "../../components/hiring/status";
import { Reveal } from "../../components/motion/Reveal";
import { useScrollProgress } from "../../components/motion/useScrollProgress";
import { FillHeading } from "../../components/page/FillHeading";
import { HeroLoading, HeroTitle, PhotoHero } from "../../components/page/PageHero";
import { Part } from "../../components/page/Part";
import { Button, ButtonLink } from "../../components/ui/Button";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { LoadingArea, Notice, Skeleton } from "../../components/ui/Feedback";
import { formatDay, formatList, formatSalary } from "../../lib/format";
import { useSiblingPath } from "../../lib/useSiblingPath";

export type CandidateApplication = {
  id: string;
  jobId: string;
  title: string;
  company: string;
  city: string | null;
  /** LKR a month, or null when the company did not say. */
  salary: number | null;
  status: ApplicationStatus;
  appliedOn: string;
  changedOn: string;
};

export type SuggestedJob = {
  id: string;
  title: string;
  company: string;
  city: string | null;
  met: number;
  asked: number;
  reason: string;
};

type CandidateDashboardProps = {
  applications: CandidateApplication[];
  suggestions: SuggestedJob[];
  visibility: Visibility;
  /** Plain names of what the profile still needs, such as "a CV". */
  profileNeeds: string[];
  onWithdraw: (id: string) => Promise<void>;
};

const place = (job: { company: string; city: string | null }) =>
  job.city ? `${job.company}, ${job.city}` : job.company;

export function CandidateDashboard(props: CandidateDashboardProps) {
  const { applications, suggestions, visibility, profileNeeds, onWithdraw } = props;
  const sibling = useSiblingPath();
  const [leaving, setLeaving] = useState<CandidateApplication | null>(null);
  const [withdrawn, setWithdrawn] = useState<string | null>(null);

  const offers = applications.filter((a) => a.status === "offer");
  const active = applications.filter((a) =>
    ["applied", "under_review", "interview"].includes(a.status),
  );
  const ended = applications.filter((a) => ["hired", "rejected", "withdrawn"].includes(a.status));

  return (
    <main>
      <Opening offers={offers} active={active.length} none={applications.length === 0} />

      {withdrawn && (
        <div className="px-gutter pt-8">
          <Notice tone="done">You withdrew from {withdrawn}.</Notice>
        </div>
      )}
      {applications.length > 0 && (
        <section aria-labelledby="active" className="pt-[clamp(3.5rem,8vw,8rem)]">
          <FillHeading id="active" className="mx-gutter">
            In progress
          </FillHeading>
          {active.length === 0 ? (
            <p className="px-gutter pt-5 text-lead">Nothing is waiting for a company right now.</p>
          ) : (
            <ul className="mt-8 border-b border-ink/25 desk:mt-12">
              {active.map((application) => (
                <ActiveRow
                  key={application.id}
                  application={application}
                  onLeave={() => {
                    setWithdrawn(null);
                    setLeaving(application);
                  }}
                />
              ))}
            </ul>
          )}
        </section>
      )}

      {suggestions.length > 0 && (
        <section aria-labelledby="fit" className="pt-[clamp(3.5rem,8vw,8rem)]">
          <div className="flex flex-wrap items-end justify-between gap-5 px-gutter">
            <FillHeading id="fit">Jobs that fit your profile</FillHeading>
            <ButtonLink look="outline" to={sibling("jobs")}>
              Find more jobs
            </ButtonLink>
          </div>
          <Reveal className="mt-8 desk:mt-12">
            <ul className="border-b border-ink/25">
              {suggestions.map((job, i) => (
                <JobRow
                  key={job.id}
                  order={i}
                  title={job.title}
                  to={sibling(`jobs/${job.id}`)}
                  place={place(job)}
                  note={job.reason}
                  met={job.met}
                  of={job.asked}
                />
              ))}
            </ul>
          </Reveal>
        </section>
      )}

      <div className="px-gutter py-[clamp(1.5rem,4vw,4rem)]">
        <ProfileNote visibility={visibility} needs={profileNeeds} />
        {ended.length > 0 && (
          <Part title="Finished">
            <ul className="border-b border-line">
              {ended.map((application) => (
                <li
                  key={application.id}
                  className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line py-5"
                >
                  <div className="min-w-0">
                    <h3 className="text-heading">
                      <JobLink application={application} />
                    </h3>
                    <p className="text-ink-soft">{place(application)}</p>
                    <p className="text-ink-soft">{candidateNext[application.status]}</p>
                  </div>
                  <div className="flex items-center gap-4 text-ink-soft">
                    {formatDay(application.changedOn)}
                    <StatusTag status={application.status} />
                  </div>
                </li>
              ))}
            </ul>
          </Part>
        )}
      </div>

      <WithdrawDialog
        application={leaving}
        onClose={() => setLeaving(null)}
        onConfirm={async (application) => {
          await onWithdraw(application.id);
          setLeaving(null);
          setWithdrawn(application.title);
        }}
      />
    </main>
  );
}

function JobLink({ application }: { application: CandidateApplication }) {
  const sibling = useSiblingPath();
  return (
    <Link
      to={sibling(`jobs/${application.jobId}`)}
      className="-my-2 inline-block py-2 underline-offset-4 decoration-2 hover:underline"
    >
      {application.title}
    </Link>
  );
}

/** Opens with an offer when there is one, because it is the next thing to answer. */
function Opening(props: { offers: CandidateApplication[]; active: number; none: boolean }) {
  const { offers, active, none } = props;
  const sibling = useSiblingPath();
  const top = <h1 className="text-heading">Your applications</h1>;
  const [offer, ...others] = offers;

  if (!offer) {
    return (
      <PhotoHero
        top={top}
        title={
          <HeroTitle
            as="h2"
            lines={
              none
                ? ["No applications", "yet"]
                : active === 0
                  ? ["Nothing", "in progress"]
                  : [active === 1 ? "1 job" : `${active} jobs`, "in progress"]
            }
          />
        }
        photo={meeting}
        focus="object-[50%_45%]"
      >
        <p className="text-lead">
          {none
            ? "When you apply for a job, it appears here with the step it has reached."
            : "No company needs an answer from you right now."}
        </p>
        <ButtonLink to={sibling("jobs")} className="mt-6">
          Find jobs
        </ButtonLink>
      </PhotoHero>
    );
  }

  return (
    <PhotoHero
      top={top}
      title={<HeroTitle as="h2" lines={["You have", "an offer"]} />}
      photo={meeting}
      focus="object-[50%_45%]"
    >
      <p className="text-heading wrap-anywhere">{offer.title}</p>
      <p className="mt-1 text-lead">{place(offer)}</p>
      {offer.salary !== null && <p className="text-lead">{formatSalary(offer.salary)}</p>}
      <p className="mt-3">Sent on {formatDay(offer.changedOn)}. Only you can accept it.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <ButtonLink to={sibling(`offers/${offer.id}`)}>Read the offer</ButtonLink>
        <ButtonLink look="outline" to={sibling("messages")}>
          Message them
        </ButtonLink>
      </div>
      {others.length > 0 && (
        <ul aria-label="Your other offers" className="mt-7 border-b border-white/25">
          {others.map((other) => (
            <li key={other.id} className="border-t border-white/25">
              <Link
                to={sibling(`offers/${other.id}`)}
                className="block py-3 font-semibold underline-offset-4 wrap-anywhere hover:underline"
              >
                {other.title} at {other.company}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </PhotoHero>
  );
}

function ActiveRow(props: { application: CandidateApplication; onLeave: () => void }) {
  const { application, onLeave } = props;
  const sibling = useSiblingPath();
  const ref = useScrollProgress<HTMLLIElement>({ from: 0.95, to: 0.45 });
  const { status } = application;
  return (
    <li ref={ref} className="fill-row relative border-t border-ink/25">
      <div className="grid-12 gap-y-6 px-gutter py-[clamp(1.5rem,3vw,3rem)]">
        <h3 className="fill-row-title col-span-full text-[clamp(1.802rem,4.9vw,5.202rem)] leading-none font-semibold tracking-[-0.045em] wrap-anywhere desk:col-span-9">
          <Link to={sibling(`jobs/${application.jobId}`)} className="after:absolute after:inset-0">
            {application.title}
          </Link>
        </h3>
        <div className="relative z-10 flex flex-wrap items-start gap-2.5 max-desk:order-last max-desk:col-span-full desk:col-span-3 desk:justify-end">
          {status === "interview" && (
            <ButtonLink look="outline" to={sibling("messages")}>
              Message
            </ButtonLink>
          )}
          <Button look="quiet" onClick={onLeave} aria-label={`Withdraw from ${application.title}`}>
            Withdraw
          </Button>
        </div>
        <div className="col-span-full min-w-0 desk:col-span-4">
          <p className="font-semibold">{place(application)}</p>
          {application.salary !== null && <p>{formatSalary(application.salary)}</p>}
        </div>
        <div className="col-span-full min-w-0 desk:col-span-8">
          <StageTracker status={status} />
          <p className="mt-4">
            {candidateNext[status]} {status === "applied" ? "Applied" : "Updated"} on{" "}
            {formatDay(application.changedOn)}.
          </p>
        </div>
      </div>
    </li>
  );
}

function ProfileNote({ visibility, needs }: { visibility: Visibility; needs: string[] }) {
  const sibling = useSiblingPath();
  const open = visibility === "open";
  return (
    <Part title={open ? "You are Open to Work" : "Your profile is private"}>
      <p className="text-page text-balance">
        {open
          ? "Recruiters can find you when they search."
          : "Only companies you apply to can see it."}
      </p>
      {needs.length > 0 && (
        <p className="mt-4 text-lead">
          Still to add: <span className="font-semibold">{formatList(needs)}</span>.
        </p>
      )}
      <ButtonLink look="outline" to={sibling("profile")} className="mt-6">
        {needs.length > 0 ? "Finish your profile" : "Open your profile"}
      </ButtonLink>
    </Part>
  );
}

function WithdrawDialog(props: {
  application: CandidateApplication | null;
  onClose: () => void;
  onConfirm: (application: CandidateApplication) => Promise<void>;
}) {
  const { application, onClose, onConfirm } = props;
  return (
    <ConfirmDialog
      open={application !== null}
      title="Withdraw?"
      look="danger"
      action="Withdraw"
      busyLabel="Withdrawing…"
      cancel="Keep my application"
      failure="You are still in. Check your connection and try again."
      onClose={onClose}
      onConfirm={async () => {
        if (application) await onConfirm(application);
      }}
    >
      {application && (
        <p>
          {application.company} will see that you withdrew from{" "}
          <strong className="font-semibold">{application.title}</strong>. You cannot undo this or
          apply for this job again.
        </p>
      )}
    </ConfirmDialog>
  );
}

export function CandidateDashboardLoading() {
  return (
    <main>
      <HeroLoading title="Your applications" />
      <LoadingArea label="Loading your applications">
        <div className="grid gap-5 px-gutter py-12">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      </LoadingArea>
    </main>
  );
}
