import type { Company } from "@hireease/shared";
import { JobRow } from "../../components/hiring/JobRow";
import { Reveal } from "../../components/motion/Reveal";
import { FillHeading } from "../../components/page/FillHeading";
import { HeroLoading } from "../../components/page/PageHero";
import { Part } from "../../components/page/Part";
import { LoadingArea, Skeleton } from "../../components/ui/Feedback";
import { formatSalary } from "../../lib/format";
import { useSiblingPath } from "../../lib/useSiblingPath";
import { CompanyOpening } from "./CompanyOpening";

export type CompanyJob = {
  id: string;
  title: string;
  city: string | null;
  remote: boolean;
  salary: number | null;
  /** How a signed-in candidate fits, or null for everyone else. */
  fit: { met: number; asked: number } | null;
};

type CompanyPageProps = { company: Company; logo: string | null; jobs: CompanyJob[] };

/** What anyone can see about a company, signed in or not. */
export function CompanyPage({ company, logo, jobs }: CompanyPageProps) {
  const sibling = useSiblingPath();
  return (
    <main>
      <CompanyOpening company={company} logo={logo}>
        <p className="mt-2 text-lead">
          {jobs.length === 0
            ? "No open jobs right now"
            : jobs.length === 1
              ? "1 open job"
              : `${jobs.length} open jobs`}
        </p>
      </CompanyOpening>

      {company.description && (
        <div className="px-gutter pt-[clamp(1.5rem,4vw,4rem)]">
          <Part title="What they do">
            <p className="max-w-[58ch] text-lead wrap-anywhere whitespace-pre-line">
              {company.description}
            </p>
          </Part>
        </div>
      )}

      <section aria-labelledby="open-jobs" className="py-[clamp(3rem,7vw,7rem)]">
        <FillHeading id="open-jobs" className="mx-gutter">
          Open jobs
        </FillHeading>
        {jobs.length === 0 ? (
          <p className="px-gutter pt-5 text-lead">
            They are not looking for anyone at the moment. New jobs appear here.
          </p>
        ) : (
          <Reveal className="mt-8 desk:mt-12">
            <ul className="border-b border-ink/25">
              {jobs.map((job, i) => (
                <JobRow
                  key={job.id}
                  order={i}
                  title={job.title}
                  to={sibling(`../jobs/${job.id}`)}
                  place={job.city ? (job.remote ? `${job.city} or remote` : job.city) : "Remote"}
                  note={
                    job.salary === null
                      ? "The company did not say the salary"
                      : formatSalary(job.salary)
                  }
                  met={job.fit?.met}
                  of={job.fit?.asked}
                />
              ))}
            </ul>
          </Reveal>
        )}
      </section>
    </main>
  );
}

export function CompanyLoading({ title }: { title: string }) {
  return (
    <main>
      <HeroLoading title={title} />
      <LoadingArea label="Loading the company">
        <div className="grid gap-5 px-gutter py-12">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      </LoadingArea>
    </main>
  );
}
