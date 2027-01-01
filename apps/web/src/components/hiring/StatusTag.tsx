import type { ApplicationStatus } from "@hireease/shared";
import { cn } from "../../lib/cn";
import { statusLabels } from "./status";

const looks: Record<ApplicationStatus, string> = {
  applied: "border-mist bg-mist text-ink",
  under_review: "border-mist bg-mist text-ink",
  interview: "border-teal bg-teal text-white",
  offer: "border-coral bg-coral text-deep",
  hired: "border-deep bg-deep text-white",
  rejected: "border-ink-soft text-ink",
  withdrawn: "border-ink-soft text-ink-soft",
};

export function StatusTag({ status }: { status: ApplicationStatus }) {
  return (
    <span
      className={cn(
        "inline-block rounded-control border-[1.5px] px-2.5 py-0.5 text-small font-semibold whitespace-nowrap",
        looks[status],
      )}
    >
      {statusLabels[status]}
    </span>
  );
}
