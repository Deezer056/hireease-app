import type { ApplicationStatus } from "@hireease/shared";
import { Link } from "react-router";
import studio from "../../assets/people/studio.jpg";
import { Apply } from "../../components/hiring/Apply";
import { Logo } from "../../components/hiring/Logo";
import { MatchTable, type MatchRow } from "../../components/hiring/MatchTable";
import { StageTracker } from "../../components/hiring/StageTracker";
import { candidateNext } from "../../components/hiring/status";
import { Reveal } from "../../components/motion/Reveal";
import { HeroLoading, HeroTitle, PhotoHero } from "../../components/page/PageHero";
import { Part } from "../../components/page/Part";
import { ButtonLink } from "../../components/ui/Button";
import { LoadingArea, Skeleton } from "../../components/ui/Feedback";
import { formatDay, formatList, formatSalary } from "../../lib/format";
import { useSiblingPath } from "../../lib/useSiblingPath";

export type JobDetails = {
  id: string;
  title: string;
  company: { id: string; name: string; logo: string | null; description: string };
  city: string | null;
  remote: boolean;
  /** LKR a month, or null when the company did not say. */
  salary: number | null;
  description: string;
  postedOn: string;
  open: boolean;
  /** What it asks for beside what this candidate has. */
  match: MatchRow[];
};

type JobPageProps = {
  job: JobDetails;
  /** This candidate's application, which there is at most one of. */
  application: { id: string; status: ApplicationStatus; changedOn: string } | null;
  profileNeeds: string[];
  onApply: () => Promise<void>;
};

const where = ({ city, remote }: JobDetails) =>
  city ? (remote ? `${city} or remote` : city) : "Remote";

export function JobPage({ job, application, profileNeeds, onApply }: JobPageProps) {
  const sibling = useSiblingPath();
  const { title, company, match } = job;
  const gaps = match.filter((row) => !row.met).map((row) => row.asked);

  return (
    <main>
      <PhotoHero
        top={
          <Link to={sibling("../jobs")} className="underline-grow py-1 text-heading">
            Find jobs
          </Link>
        }
        title={<HeroTitle lines={title.split(/\s+/)} className="wrap-anywhere" />}
        photo={studio}
        focus="object-[50%_60%]"
      >
        <p className="text-heading wrap-anywhere">
          <Link
            to={sibling(`../companies/${company.id}`)}
            className="underline decoration-2 underline-offset-4"
          >
            {company.name}
          </Link>
        </p>
        <p className="mt-1 text-lead wrap-anywhere">{where(job)}</p>
        <p className="text-lead">
          {job.salary === null ? "The company did not say the salary" : formatSalary(job.salary)}
        </p>
        <div className="mt-6">
          {application ? (
            <Standing application={application} />
          ) : job.open ? (
            <Apply
              title={title}
              applied={false}
              needs={profileNeeds}
              profileTo={sibling("../profile")}
              applicationsTo={sibling("../applications")}
              onApply={onApply}
            />
          ) : (
            <>
              <p className="font-semibold">This job is closed. You can no longer apply.</p>
              <ButtonLink to={sibling("../jobs")} className="mt-4">
                Find other jobs
              </ButtonLink>
            </>
          )}
        </div>
      </PhotoHero>

      <div className="px-gutter py-[clamp(1.5rem,4vw,4rem)]">
        {application && (
          <Part title="Your application">
            <StageTracker status={application.status} />
          </Part>
        )}
        <Part
          title="The work"
          aside={<p className="mt-5 text-lead">Posted on {formatDay(job.postedOn)}</p>}
        >
          <p className="max-w-[58ch] text-lead wrap-anywhere whitespace-pre-line">
            {job.description}
          </p>
        </Part>
        <Part
          title={`You meet ${match.length - gaps.length} of ${match.length}`}
          aside={
            <p className="mt-5 max-w-[30ch] text-lead">
              {gaps.length === 0
                ? "You have everything this job asks for."
                : `Missing: ${formatList(gaps)}. You can still apply, and the company sees this too.`}
            </p>
          }
        >
          <div className="overflow-x-clip">
            <MatchTable
              caption={`What ${title} asks for, and what you have`}
              askedBy="This job asks for"
              heldBy="You have"
              rows={match}
            />
          </div>
        </Part>
      </div>

      <section aria-label="The company" className="on-dark bg-deep text-white">
        <Reveal className="grid-12 items-end gap-y-7 px-gutter py-[clamp(4rem,9vw,9rem)]">
          <div className="rise col-span-full min-w-0 desk:col-span-7">
            <Logo name={company.name} src={company.logo} />
            <h2 className="mt-6 text-[clamp(2.566rem,7.5vw,7.5rem)] leading-[0.95] font-semibold tracking-[-0.05em] wrap-anywhere">
              {company.name}
            </h2>
          </div>
          <div className="rise col-span-full min-w-0 desk:col-span-4 desk:col-start-9">
            {company.description && (
              <p className="line-clamp-5 text-lead wrap-anywhere">{company.description}</p>
            )}
            <ButtonLink look="outline" to={sibling(`../companies/${company.id}`)} className="mt-6">
              See the company and its jobs
            </ButtonLink>
          </div>
        </Reveal>
      </section>
    </main>
  );
}

function Standing({ application }: { application: NonNullable<JobPageProps["application"]> }) {
  const sibling = useSiblingPath();
  const { id, status, changedOn } = application;
  return (
    <>
      <p role="status" className="text-lead font-semibold">
        {candidateNext[status]}
      </p>
      <p className="mt-1">
        {status === "applied" ? "Applied" : "Updated"} on {formatDay(changedOn)}
      </p>
      {status === "offer" ? (
        <ButtonLink to={sibling(`../offers/${id}`)} className="mt-5">
          Read the offer
        </ButtonLink>
      ) : status === "interview" ? (
        <ButtonLink to={sibling("../messages")} className="mt-5">
          Open Messages
        </ButtonLink>
      ) : (
        <ButtonLink look="outline" to={sibling("../applications")} className="mt-5">
          See your applications
        </ButtonLink>
      )}
    </>
  );
}

export function JobLoading() {
  return (
    <main>
      <HeroLoading title="Job" />
      <LoadingArea label="Loading the job">
        <div className="grid gap-5 px-gutter py-12">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      </LoadingArea>
    </main>
  );
}
