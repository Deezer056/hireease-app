import type { ReactNode } from "react";
import { Link } from "react-router";
import { beat } from "../motion/useSeen";

type JobRowProps = {
  title: string;
  to?: string;
  place: string;
  note: string;
  /** How many of its conditions are met. Left out when nobody is being compared. */
  met?: number;
  of?: number;
  order: number;
};

/** A job as one large line of type. Pointing at it fills the row with coral. */
export function JobRow({ title, to, place, note, met, of, order }: JobRowProps) {
  const name: ReactNode = to ? (
    <Link to={to} className="after:absolute after:inset-0">
      {title}
    </Link>
  ) : (
    title
  );
  return (
    <li className="fill-row relative border-t border-ink/25">
      <div
        className="rise grid-12 items-baseline gap-y-2 px-gutter py-[clamp(1.25rem,2.4vw,2.4rem)]"
        style={beat(order, { gap: 110 })}
      >
        <h3 className="fill-row-title col-span-3 text-[clamp(1.802rem,4.9vw,5.202rem)] leading-none font-semibold tracking-[-0.045em] desk:col-span-7">
          {name}
        </h3>
        {met !== undefined && (
          <b className="text-right text-heading whitespace-nowrap desk:order-3 desk:col-span-2 desk:text-page">
            {to && <span className="sr-only">You meet </span>}
            {met} of {of}
          </b>
        )}
        <div className="col-span-full text-small desk:col-span-3">
          <p className="font-semibold">{place}</p>
          <p className="first-letter:uppercase">{note}</p>
        </div>
      </div>
    </li>
  );
}
