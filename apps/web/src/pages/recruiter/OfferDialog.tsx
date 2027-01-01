import { offerTermsSchema, type OfferTerms } from "@hireease/shared";
import { z } from "zod";
import { Button } from "../../components/ui/Button";
import { Dialog } from "../../components/ui/Dialog";
import { Notice } from "../../components/ui/Feedback";
import { TextAreaField, TextField } from "../../components/ui/Field";
import { readAmount } from "../../lib/format";
import { useSubmit } from "../../lib/useSubmit";

type OfferDialogProps = {
  open: boolean;
  name: string;
  jobTitle: string;
  /** From the job post, as a start. */
  salary: number | null;
  onClose: () => void;
  onSend: (terms: OfferTerms) => Promise<void>;
};

/** Today where the recruiter is, as 2027-01-31. */
function today() {
  const now = new Date();
  const two = (part: number) => String(part).padStart(2, "0");
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

/** The salary arrives as typed text. */
const typedTerms = z.preprocess(
  (typed: Record<string, unknown>) => ({ ...typed, salary: readAmount(String(typed.salary)) }),
  z.lazy(() => offerTermsSchema(today())),
) as z.ZodType<OfferTerms>;

export function OfferDialog({ open, name, jobTitle, salary, onClose, onSend }: OfferDialogProps) {
  const { errors, problem, busy, submit } = useSubmit({
    schema: typedTerms,
    send: onSend,
    explain: () => ({ message: "Your offer was not sent. Check your connection and try again." }),
  });

  return (
    <Dialog open={open} title={`Make ${name} an offer`} onClose={onClose}>
      <p>
        For {jobTitle}. Only {name} can accept it.
      </p>
      <form noValidate onSubmit={(event) => void submit(event)} className="mt-5 grid gap-5">
        <TextField
          label="Salary"
          hint="LKR a month."
          name="salary"
          inputMode="numeric"
          required
          defaultValue={salary ?? ""}
          error={errors.salary}
        />
        <TextField
          label="Start date"
          name="startOn"
          type="date"
          min={today()}
          required
          error={errors.startOn}
        />
        <TextAreaField
          label="Message"
          hint="Anything else to agree, such as hours or a trial period."
          name="message"
          rows={4}
          error={errors.message}
        />
        {problem && <Notice tone="problem">{problem}</Notice>}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" busyLabel={busy && "Sending…"}>
            Send offer
          </Button>
          <Button look="outline" onClick={onClose}>
            Not yet
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
