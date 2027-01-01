import type { ApplicationStatus } from "@hireease/shared";
import type { CSSProperties } from "react";
import { cn } from "../../lib/cn";
import { stages, statusLabels } from "./status";

/**
 * Where an application stands. Ended applications say so instead of showing steps that will not
 * happen. Takes its colours from the surface it is on, and fills with the `--p` of its row.
 */
export function StageTracker({ status }: { status: ApplicationStatus }) {
  if (status === "rejected" || status === "withdrawn") {
    return (
      <p className="rounded-search border-[1.5px] border-current/40 px-4 py-3.5 font-semibold">
        {status === "rejected"
          ? "This application was rejected."
          : "This application was withdrawn."}
      </p>
    );
  }
  const current = stages.indexOf(status);
  return (
    <div>
      <ol aria-label="Application progress" className="grid grid-cols-5 gap-1.5">
        {stages.map((stage, i) => (
          <li key={stage} aria-current={i === current ? "step" : undefined}>
            <span
              className="bar"
              style={
                {
                  "--n": i,
                  "--bar":
                    i < current
                      ? "var(--done, var(--color-teal))"
                      : i === current
                        ? "var(--color-coral)"
                        : "transparent",
                  "--bar-hover": i <= current ? "var(--color-ink)" : "transparent",
                } as CSSProperties
              }
              aria-hidden="true"
            />
            <span className={cn("mt-2 block max-desk:sr-only", i === current && "font-semibold")}>
              {statusLabels[stage]}
              {i < current && <span className="sr-only">, done</span>}
            </span>
          </li>
        ))}
      </ol>
      <p aria-hidden="true" className="mt-2.5 font-semibold desk:hidden">
        {statusLabels[status]}, step {current + 1} of {stages.length}
      </p>
    </div>
  );
}
