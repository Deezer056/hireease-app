import type { OfferAnswer, OfferStatus, OfferTerms } from "@hireease/shared";
import { useState, type ReactNode } from "react";
import { Link } from "react-router";
import meeting from "../../assets/people/meeting.jpg";
import { StageTracker } from "../../components/hiring/StageTracker";
import { HeroLoading, HeroTitle, PhotoHero } from "../../components/page/PageHero";
import { Part } from "../../components/page/Part";
import { Button, ButtonLink } from "../../components/ui/Button";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { LoadingArea, Skeleton } from "../../components/ui/Feedback";
import { formatDate, formatDay, formatSalary } from "../../lib/format";
import { useSiblingPath } from "../../lib/useSiblingPath";

export type Offer = {
  id: string;
  job: { id: string; title: string; city: string | null; salary: number | null };
  company: { id: string; name: string };
  terms: OfferTerms;
  sentOn: string;
  status: OfferStatus;
};

type OfferPageProps = { offer: Offer; onAnswer: (answer: OfferAnswer) => Promise<void> };

const openings: Record<OfferStatus, (offer: Offer) => string[]> = {
  sent: ({ terms }) => [formatSalary(terms.salary).replace(" a month", "")],
  accepted: () => ["You got", "the job"],
  declined: () => ["You said no"],
};

export function OfferPage({ offer, onAnswer }: OfferPageProps) {
  const sibling = useSiblingPath();
  const [asking, setAsking] = useState<OfferAnswer | null>(null);
  const { job, company, terms, status } = offer;
  const start = formatDate(terms.startOn);

  async function answer(given: OfferAnswer) {
    await onAnswer(given);
    setAsking(null);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  return (
    <main>
      <PhotoHero
        key={status}
        top={<h1 className="text-heading">Your offer</h1>}
        title={
          // Capitals and digits are wider than the letters the size is made for.
          <HeroTitle as="h2" lines={openings[status](offer)} className="[--fit:172vw]" />
        }
        photo={meeting}
        focus="object-[50%_45%]"
      >
        {status === "sent" && <p className="mb-4 text-heading">a month, from {start}</p>}
        <p className="text-heading wrap-anywhere">{job.title}</p>
        <p className="mt-1 text-lead wrap-anywhere">{company.name}</p>
        {status === "sent" ? (
          <>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button onClick={() => setAsking("accepted")}>Accept</Button>
              <Button look="outline" onClick={() => setAsking("declined")}>
                Say no
              </Button>
              <ButtonLink look="outline" to={sibling("../messages")}>
                Ask a question
              </ButtonLink>
            </div>
          </>
        ) : (
          <>
            <p role="status" className="mt-4 text-lead">
              {status === "accepted"
                ? `You start on ${start}. ${company.name} can see that you accepted.`
                : `${company.name} can see your answer.`}
            </p>
            <ButtonLink
              to={sibling(status === "accepted" ? "../messages" : "../jobs")}
              className="mt-6"
            >
              {status === "accepted" ? "Message them" : "Find other jobs"}
            </ButtonLink>
          </>
        )}
      </PhotoHero>

      <div className="px-gutter py-[clamp(1.5rem,4vw,4rem)]">
        {status === "accepted" && (
          <Part title="Your application">
            <StageTracker status="hired" />
          </Part>
        )}
        {terms.message && (
          <Part title="What they wrote">
            <p className="text-[clamp(1.424rem,2.4vw,2.281rem)] leading-snug tracking-[-0.02em] text-balance wrap-anywhere whitespace-pre-line">
              {terms.message}
            </p>
          </Part>
        )}
        <Part title="The terms">
          <dl className="border-b border-ink/25">
            <Term
              name="Salary"
              note={
                job.salary === null
                  ? "The job post did not say the salary."
                  : job.salary === terms.salary
                    ? "The same as the job post."
                    : `The job post said ${formatSalary(job.salary)}.`
              }
            >
              {formatSalary(terms.salary)}
            </Term>
            <Term name="Start date">{start}</Term>
            <Term
              name="Job"
              note={
                <Link
                  to={sibling(`../jobs/${job.id}`)}
                  className="inline-block py-1 underline underline-offset-4"
                >
                  Read the job post
                </Link>
              }
            >
              {job.title}
            </Term>
            <Term name="Company" note={job.city ?? "Remote"}>
              {company.name}
            </Term>
            <Term name="Sent on">{formatDay(offer.sentOn)}</Term>
          </dl>
        </Part>
        {status === "sent" && (
          <Part title="Before you answer">
            <div className="grid gap-4 text-lead">
              <p>Your answer is final, so ask about anything that is unclear first.</p>
              <p>
                Saying yes here tells the company you want the job. It is not an employment
                contract, so ask them for one to sign.
              </p>
              <p>Your other applications stay open until you withdraw them.</p>
            </div>
          </Part>
        )}
      </div>

      <ConfirmDialog
        open={asking === "accepted"}
        title="Accept this offer?"
        action="Accept offer"
        busyLabel="Accepting…"
        cancel="Not yet"
        failure="Your answer was not sent. Check your connection and try again."
        onClose={() => setAsking(null)}
        onConfirm={() => answer("accepted")}
      >
        <p>
          {job.title} at {company.name}, {formatSalary(terms.salary)}, starting on {start}. You
          cannot undo this.
        </p>
      </ConfirmDialog>
      <ConfirmDialog
        open={asking === "declined"}
        title="Say no to this offer?"
        look="danger"
        action="Say no"
        busyLabel="Sending…"
        cancel="Keep the offer"
        failure="Your answer was not sent. Check your connection and try again."
        onClose={() => setAsking(null)}
        onConfirm={() => answer("declined")}
      >
        <p>
          {company.name} will see that you said no, and your application ends. You cannot undo this.
        </p>
      </ConfirmDialog>
    </main>
  );
}

function Term({ name, note, children }: { name: string; note?: ReactNode; children: string }) {
  return (
    <div className="grid gap-x-6 gap-y-1 border-t border-ink/25 py-5 sm:grid-cols-[9rem_minmax(0,1fr)]">
      <dt className="pt-1 font-semibold">{name}</dt>
      <dd className="min-w-0">
        <p className="text-page wrap-anywhere">{children}</p>
        {note && <div className="mt-1">{note}</div>}
      </dd>
    </div>
  );
}

export function OfferLoading() {
  return (
    <main>
      <HeroLoading title="Your offer" />
      <LoadingArea label="Loading your offer">
        <div className="grid gap-5 px-gutter py-12">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      </LoadingArea>
    </main>
  );
}
