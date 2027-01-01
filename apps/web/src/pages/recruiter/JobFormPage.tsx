import {
  jobAsks,
  jobPostSchema,
  missingToPublish,
  type JobPost,
  type JobStatus,
} from "@hireease/shared";
import { useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import studio from "../../assets/people/studio.jpg";
import { SkillsEditor } from "../../components/hiring/SkillsEditor";
import { HeroLoading, HeroTitle, PhotoHero } from "../../components/page/PageHero";
import { Part } from "../../components/page/Part";
import { Button } from "../../components/ui/Button";
import { Dialog } from "../../components/ui/Dialog";
import { LoadingArea, Notice, Skeleton } from "../../components/ui/Feedback";
import { TextAreaField, TextField } from "../../components/ui/Field";
import { Switch } from "../../components/ui/Switch";
import { formatSalary, readAmount } from "../../lib/format";
import { fieldErrors, focusFirstError, type FieldErrors } from "../../lib/useSubmit";
import { useUnsavedWarning } from "../../lib/useUnsavedWarning";

type JobFormPageProps = {
  /** The job as last saved, or null for a new one. */
  job: JobPost | null;
  status: JobStatus;
  company: string;
  onSave: (job: JobPost, status: JobStatus) => Promise<void>;
};

/** Numbers stay as typed until the form is sent, so nothing disappears while typing. */
type Draft = Omit<JobPost, "salary" | "years"> & { salary: string; years: string };

const toDraft = (job: JobPost | null): Draft => ({
  title: job?.title ?? "",
  city: job?.city ?? "",
  remote: job?.remote ?? false,
  salary: job?.salary?.toString() ?? "",
  years: job?.years?.toString() ?? "",
  skills: job?.skills ?? [],
  description: job?.description ?? "",
});

const toJob = (draft: Draft): JobPost => ({
  ...draft,
  salary: readAmount(draft.salary),
  years: readAmount(draft.years),
});

const saved: Record<JobStatus, string> = {
  draft: "Draft saved. Only you can see it.",
  open: "Saved. Candidates can see this job.",
  closed: "This job is closed. Candidates can no longer apply.",
};

export function JobFormPage({ job, status, company, onSave }: JobFormPageProps) {
  const [draft, setDraft] = useState(() => toDraft(job));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState<JobStatus | null>(null);
  const [result, setResult] = useState<"saved" | "failed" | null>(null);
  const [closing, setClosing] = useState(false);
  const fields = useRef<HTMLDivElement>(null);
  const changed = JSON.stringify(draft) !== JSON.stringify(toDraft(job));
  useUnsavedWarning(changed);

  function change(part: Partial<Draft>) {
    setDraft((current) => ({ ...current, ...part }));
    setResult(null);
    // The message goes as soon as the person starts to fix it.
    const fixed = Object.fromEntries(Object.keys(part).map((field) => [field, undefined]));
    setErrors((current) => ({ ...current, ...fixed }));
  }

  /** Returns false when something has to be fixed or the save did not arrive. */
  async function save(next: JobStatus) {
    if (saving) return false;
    const parsed = jobPostSchema.safeParse(toJob(draft));
    const problems: FieldErrors = {
      ...(next === "open" && missingToPublish(toJob(draft))),
      ...(parsed.error && fieldErrors(parsed.error)),
    };
    flushSync(() => setErrors(problems));
    if (!parsed.success || Object.keys(problems).length > 0) {
      if (fields.current) focusFirstError(fields.current);
      return false;
    }
    setSaving(next);
    setResult(null);
    try {
      await onSave(parsed.data, next);
      setDraft(toDraft(parsed.data));
      setResult("saved");
      return true;
    } catch {
      setResult("failed");
      return false;
    } finally {
      setSaving(null);
    }
  }

  const publish = status === "closed" ? "Open it again" : "Publish job";

  return (
    <main>
      <LiveJob draft={draft} company={company} heading={job ? "Edit job" : "Post a job"} />
      <div ref={fields} className="px-gutter pt-6 pb-16">
        <Part title="The job">
          <form
            id="job"
            noValidate
            onSubmit={(event: FormEvent) => {
              event.preventDefault();
              void save("open");
            }}
            className="grid items-start gap-5 sm:grid-cols-2"
          >
            <div className="sm:col-span-2">
              <TextField
                label="Job title"
                placeholder="Such as React developer"
                required
                value={draft.title}
                error={errors.title}
                onChange={(event) => change({ title: event.target.value })}
              />
            </div>
            <TextField
              label="City"
              required={!draft.remote}
              value={draft.city}
              error={errors.city}
              onChange={(event) => change({ city: event.target.value })}
            />
            <div className="sm:pt-7.5">
              <Switch
                label="Remote is fine"
                checked={draft.remote}
                onChange={(remote) => {
                  change({ remote });
                  setErrors((current) => ({ ...current, city: undefined }));
                }}
              />
            </div>
            <TextField
              label="Salary"
              hint="LKR a month."
              inputMode="numeric"
              value={draft.salary}
              error={errors.salary}
              onChange={(event) => change({ salary: event.target.value })}
            />
            <TextField
              label="Years of experience"
              hint="The fewest you would accept."
              inputMode="numeric"
              value={draft.years}
              error={errors.years}
              onChange={(event) => change({ years: event.target.value })}
            />
          </form>
        </Part>

        <Part title="Skills you need" aside={<Asks draft={draft} />}>
          <SkillsEditor
            skills={draft.skills}
            onChange={(skills) => change({ skills })}
            listLabel="Skills for this job"
            empty="No skills yet. People are matched on these."
            problem={errors.skills}
          />
        </Part>

        <Part title="The work">
          <TextAreaField
            label="What this person will do"
            hint="A few plain sentences about the work, the team and the hours."
            rows={8}
            required
            value={draft.description}
            error={errors.description}
            onChange={(event) => change({ description: event.target.value })}
          />
        </Part>

        {status === "open" && (
          <Part title="Stop new applications">
            <p className="mb-4 text-ink-soft">
              Close the job when you have enough people. You keep everyone who applied.
            </p>
            <Button look="outline" onClick={() => setClosing(true)}>
              Close this job
            </Button>
          </Part>
        )}
      </div>

      <div className="sticky bottom-0 z-10 border-t border-line bg-white px-gutter py-3">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2.5">
          <p
            role="status"
            className={result === "failed" ? "font-semibold text-problem" : undefined}
          >
            {result === "failed"
              ? "Not saved. Check your connection and try again."
              : result === "saved"
                ? saved[status]
                : changed
                  ? "You have changes that are not saved."
                  : status === "draft"
                    ? "Candidates see it after you publish."
                    : saved[status]}
          </p>
          <div className="flex flex-wrap gap-2.5">
            {status !== "open" && (
              <Button
                look="outline"
                onClick={() => void save(status)}
                disabled={saving === "open"}
                busyLabel={saving !== null && saving !== "open" && "Saving…"}
              >
                {status === "draft" ? "Save draft" : "Save changes"}
              </Button>
            )}
            <Button
              type="submit"
              form="job"
              disabled={saving !== null && saving !== "open"}
              busyLabel={saving === "open" && (status === "open" ? "Saving…" : "Publishing…")}
            >
              {status === "open" ? "Save changes" : publish}
            </Button>
          </div>
        </div>
      </div>

      <Dialog open={closing} title="Close this job?" onClose={() => setClosing(false)}>
        <p>
          Candidates will no longer find it or apply. People who already applied stay in your list,
          and you can open it again.
        </p>
        {changed && <p className="mt-3">Your changes are saved at the same time.</p>}
        {result === "failed" && (
          <div className="mt-4">
            <Notice tone="problem">
              The job is still open. Check your connection and try again.
            </Notice>
          </div>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          <Button
            busyLabel={saving === "closed" && "Closing…"}
            onClick={() =>
              void save("closed").then((done) => {
                // When a field needs fixing, the dialog would hide it.
                if (done || fields.current?.querySelector("[aria-invalid=true]")) setClosing(false);
              })
            }
          >
            Close job
          </Button>
          <Button look="outline" onClick={() => setClosing(false)}>
            Keep it open
          </Button>
        </div>
      </Dialog>
    </main>
  );
}

/** The job as a candidate meets it. The giant title is the one being typed. */
function LiveJob(props: { draft: Draft; company: string; heading: string }) {
  const { draft, company, heading } = props;
  const salary = toJob(draft).salary;
  const city = draft.city.trim();
  return (
    <PhotoHero
      top={<h1 className="text-heading">{heading}</h1>}
      title={
        <HeroTitle
          as="p"
          lines={[draft.title.trim() || "Job title"]}
          // A steady height, so the form stays still while the title changes size.
          className="grid min-h-[5.5rem] content-end wrap-anywhere desk:min-h-[27svh]"
        />
      }
      photo={studio}
      focus="object-[50%_60%]"
    >
      <p className="text-heading">{city ? `${company}, ${city}` : company}</p>
      <p className="mt-1 text-lead">
        {salary ? formatSalary(salary) : "The company did not say the salary"}
      </p>
      <p className="mt-5">This is what candidates see. It changes while you type.</p>
    </PhotoHero>
  );
}

/** What people are compared with, beside the fields that decide it. */
function Asks({ draft }: { draft: Draft }) {
  const job = toJob(draft);
  const asks = jobAsks({ ...job, years: job.years || null });
  return (
    <div className="mt-6 max-w-[26rem]">
      <p>Each line is compared with a person’s profile. They see which lines they meet.</p>
      {asks.length > 0 && (
        <ul aria-label="This job asks for" className="mt-4 border-b border-line">
          {asks.map((ask) => (
            <li
              key={ask}
              className="rise-quick border-t border-line py-2.5 text-lead font-semibold wrap-anywhere"
            >
              {ask}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function JobFormLoading() {
  return (
    <main>
      <HeroLoading title="Edit job" />
      <LoadingArea label="Loading the job">
        <div className="grid gap-5 px-gutter py-12 sm:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      </LoadingArea>
    </main>
  );
}
