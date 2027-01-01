import type { CSSProperties } from "react";
import { useScrollProgress } from "../motion/useScrollProgress";
import { cn } from "../../lib/cn";
import { CheckIcon, GapIcon } from "../ui/icons";

export type MatchRow = { asked: string; has: string; met: boolean };

type MatchTableProps = { caption: string; askedBy: string; heldBy: string; rows: MatchRow[] };

/**
 * What one side asks for, beside what the other side has. The signature of the product. The two
 * sides come together row by row while it is scrolled up the screen.
 */
export function MatchTable({ caption, askedBy, heldBy, rows }: MatchTableProps) {
  const ref = useScrollProgress<HTMLTableElement>({ from: 0.92, to: 0.45 });
  return (
    <table ref={ref} className="w-full table-fixed border-b border-line text-body desk:text-lead">
      <caption className="sr-only">{caption}</caption>
      <thead className="text-small text-ink-soft">
        <tr>
          <th scope="col" className="pb-2 text-right font-normal">
            {askedBy}
          </th>
          <th scope="col" className="w-15 desk:w-20">
            <span className="sr-only">Result</span>
          </th>
          <th scope="col" className="pb-2 text-left font-normal wrap-anywhere">
            {heldBy}
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr
            key={row.asked}
            style={{ "--n": i, "--count": rows.length } as CSSProperties}
            className={cn("match-row border-t border-line", !row.met && "font-semibold")}
          >
            <td className="py-3 text-right leading-snug wrap-anywhere">
              <span className="inline-block">{row.asked}</span>
            </td>
            <td>
              <span
                className={cn(
                  "mx-auto my-3 grid size-10 place-items-center rounded-full",
                  row.met ? "bg-mist text-deep" : "bg-coral text-deep",
                )}
              >
                {row.met ? (
                  <CheckIcon className="drawn size-5" />
                ) : (
                  <GapIcon className="drawn size-5" />
                )}
                <span className="sr-only">{row.met ? "Meets" : "Gap"}</span>
              </span>
            </td>
            <td className="py-3 leading-snug wrap-anywhere">
              <span className="inline-block">{row.has}</span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
