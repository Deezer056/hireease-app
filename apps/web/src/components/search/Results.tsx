import { useState, type ReactNode } from "react";
import { cn } from "../../lib/cn";
import { Reveal } from "../motion/Reveal";
import { FillHeading } from "../page/FillHeading";
import { LoadError, LoadingArea, Skeleton } from "../ui/Feedback";

export type Narrow<T> = { label: string; fits: (item: T) => boolean };

type ResultListProps<T> = {
  title: string;
  results: T[];
  /** Quick ways to see fewer results. */
  narrows: Narrow<T>[];
  children: (item: T, order: number) => ReactNode;
};

export function ResultList<T>({ title, results, narrows, children }: ResultListProps<T>) {
  const [chosen, setChosen] = useState<string | null>(null);
  const narrow = narrows.find((one) => one.label === chosen);
  const visible = narrow ? results.filter(narrow.fits) : results;
  return (
    <section aria-label={title} className="py-[clamp(3rem,7vw,7rem)]">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5 px-gutter">
        <FillHeading>{title}</FillHeading>
        <div role="group" aria-label="Show fewer results" className="flex flex-wrap gap-2">
          {[null, ...narrows].map((option) => {
            const on = chosen === (option?.label ?? null);
            return (
              <button
                key={option?.label ?? "all"}
                type="button"
                aria-pressed={on}
                onClick={() => setChosen(option?.label ?? null)}
                className={cn(
                  "pressable min-h-11 rounded-control border-[1.5px] px-3.5 font-semibold",
                  on ? "border-teal bg-teal text-white" : "border-line hover:border-teal",
                )}
              >
                {option?.label ?? "All"}{" "}
                {option ? results.filter(option.fits).length : results.length}
              </button>
            );
          })}
        </div>
      </div>
      <Reveal className="mt-8 desk:mt-12">
        {visible.length === 0 ? (
          <p className="border-y border-ink/25 px-gutter py-8 text-lead">
            None of the results fit that. Choose All to see them again.
          </p>
        ) : (
          <ul className="border-b border-ink/25">{visible.map(children)}</ul>
        )}
      </Reveal>
    </section>
  );
}

export function ResultsLoading({ label }: { label: string }) {
  return (
    <LoadingArea label={label}>
      <div className="grid gap-5 px-gutter py-[clamp(3rem,7vw,7rem)]">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    </LoadingArea>
  );
}

export function ResultsFailed({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="px-gutter py-6">
      <LoadError title="The search did not finish" onRetry={onRetry}>
        Your words are still here. The server may be waking up, which can take about a minute.
      </LoadError>
    </div>
  );
}

/** When nothing fits, the next thing to do is change the words. */
export function NothingFound({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="px-gutter py-[clamp(3rem,7vw,7rem)]">
      <FillHeading>{title}</FillHeading>
      <p className="mt-5 max-w-[44ch] text-lead">{children}</p>
    </section>
  );
}
