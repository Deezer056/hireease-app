import { useState } from "react";
import { Link } from "react-router";
import { formatList } from "../../lib/format";
import { Button, ButtonLink } from "../ui/Button";
import { Notice } from "../ui/Feedback";

type ApplyProps = {
  title: string;
  applied: boolean;
  /** Plain names of what the profile needs first, such as "your city". */
  needs: string[];
  profileTo: string;
  applicationsTo: string;
  onApply: () => Promise<void>;
};

/** One press to apply, or the one thing to do before that. */
export function Apply({ title, applied, needs, profileTo, applicationsTo, onApply }: ApplyProps) {
  const [state, setState] = useState<"ready" | "busy" | "sent" | "failed">("ready");

  async function apply() {
    if (state === "busy") return;
    setState("busy");
    try {
      await onApply();
      setState("sent");
    } catch {
      setState("failed");
    }
  }

  return (
    <div className="grid justify-items-start gap-3">
      {state === "sent" || applied ? (
        <Notice tone="done">
          {state === "sent" ? "Your application is sent." : "You applied for this job."}{" "}
          <Link to={applicationsTo} className="underline underline-offset-4">
            Follow it in Applications
          </Link>
        </Notice>
      ) : needs.length > 0 ? (
        <>
          <p>
            Before you can apply, add <span className="font-semibold">{formatList(needs)}</span> to
            your profile.
          </p>
          <ButtonLink to={profileTo}>Finish your profile</ButtonLink>
        </>
      ) : (
        <>
          {state === "failed" && (
            <Notice tone="problem">
              Your application was not sent. Check your connection and try again.
            </Notice>
          )}
          <Button
            onClick={() => void apply()}
            busyLabel={state === "busy" && "Sending…"}
            aria-label={state === "busy" ? undefined : `Apply for ${title}`}
          >
            Apply
          </Button>
          <p className="text-small">Sends a copy of your profile and CV to this company only.</p>
        </>
      )}
    </div>
  );
}
