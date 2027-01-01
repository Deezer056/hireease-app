import { firstMessageSchema, type FirstMessage } from "@hireease/shared";
import { Button, ButtonLink } from "../../components/ui/Button";
import { Dialog } from "../../components/ui/Dialog";
import { Notice } from "../../components/ui/Feedback";
import { SelectField, TextAreaField } from "../../components/ui/Field";
import { firstName } from "../../lib/format";
import { useSiblingPath } from "../../lib/useSiblingPath";
import { useSubmit } from "../../lib/useSubmit";
import type { FoundPerson } from "./FindPeoplePage";

type FirstMessageDialogProps = {
  person: FoundPerson | null;
  jobs: { id: string; title: string }[];
  onClose: () => void;
  onSend: (message: FirstMessage) => Promise<void>;
};

/** Starts a conversation. It is always about one job, so the candidate knows why. */
export function FirstMessageDialog({ person, jobs, onClose, onSend }: FirstMessageDialogProps) {
  const sibling = useSiblingPath();
  const { errors, problem, busy, submit } = useSubmit({
    schema: firstMessageSchema,
    send: onSend,
    explain: () => ({ message: "Your message was not sent. Check your connection and try again." }),
  });
  const name = firstName(person?.name ?? "");
  const gap = person?.match.find((row) => !row.met);

  return (
    <Dialog open={person !== null} title={`Message ${name}`} onClose={onClose}>
      {jobs.length === 0 ? (
        <>
          <p>A message is always about one of your open jobs, and you have none right now.</p>
          <ButtonLink to={sibling("jobs/new")} className="mt-5">
            Post a job
          </ButtonLink>
        </>
      ) : (
        <form noValidate onSubmit={(event) => void submit(event)} className="grid gap-5">
          <SelectField label="Which job is it about?" name="jobId" required error={errors.jobId}>
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.title}
              </option>
            ))}
          </SelectField>
          <TextAreaField
            label="Your message"
            hint={
              gap
                ? `The gap is ${gap.asked}. Asking about it first saves you both time.`
                : `${name} meets everything you asked for, so you could ask for a time to talk.`
            }
            name="text"
            rows={5}
            required
            error={errors.text}
          />
          {problem && <Notice tone="problem">{problem}</Notice>}
          <div className="flex flex-wrap gap-3">
            <Button type="submit" busyLabel={busy && "Sending…"}>
              Send message
            </Button>
            <Button look="outline" onClick={onClose}>
              Not yet
            </Button>
          </div>
        </form>
      )}
    </Dialog>
  );
}
