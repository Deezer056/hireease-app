import type { ReactNode } from "react";
import { Portrait } from "./Portrait";

type PersonCardProps = {
  name: string;
  role: string;
  city?: string | null;
  photo?: string | null;
  met: number;
  asked: number;
  /** Why they fit, or the gap to talk about. */
  reason: string;
  actions?: ReactNode;
};

export function PersonCard(props: PersonCardProps) {
  const { name, role, city, photo, met, asked, reason, actions } = props;
  return (
    <article className="group flex h-full flex-col">
      <Portrait name={name} photo={photo} zoom />
      <h3 className="mt-4 text-heading">{name}</h3>
      <p className="mt-1 text-ink-soft">{city ? `${role}, ${city}` : role}</p>
      <p className="mt-2.5 text-lead font-semibold">
        Meets {met} of {asked}
      </p>
      <p className="mt-1 text-small text-ink-soft">{reason}</p>
      {actions && <div className="mt-auto grid gap-2 pt-5">{actions}</div>}
    </article>
  );
}
