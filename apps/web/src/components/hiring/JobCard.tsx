import { Link } from "react-router";
import { cn } from "../../lib/cn";

type JobCardProps = {
  to: string;
  title: string;
  company: string;
  city?: string | null;
  met: number;
  asked: number;
  reason: string;
  /** The closest match, shown on dark. Use it once in a list. */
  best?: boolean;
};

export function JobCard({ to, title, company, city, met, asked, reason, best }: JobCardProps) {
  return (
    <article
      className={cn(
        "relative flex h-full flex-col rounded-search p-6 transition-[translate,border-color] duration-[200ms] ease-out hover:-translate-y-1 motion-reduce:hover:translate-y-0",
        best
          ? "on-dark bg-deep text-white"
          : "border-[1.5px] border-line bg-white hover:border-teal",
      )}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="text-heading">
          <Link to={to} className="after:absolute after:inset-0 hover:underline underline-offset-4">
            {title}
          </Link>
        </h3>
        <p className={cn("font-semibold whitespace-nowrap", best && "text-coral")}>
          <span className="sr-only">You meet </span>
          {met} of {asked}
        </p>
      </div>
      <p className={cn("mt-1", !best && "text-ink-soft")}>
        {city ? `${company}, ${city}` : company}
      </p>
      <p className="mt-auto pt-8 text-small">{reason}</p>
    </article>
  );
}
