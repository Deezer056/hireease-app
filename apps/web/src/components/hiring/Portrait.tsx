import { useState } from "react";
import { cn } from "../../lib/cn";
import { initials } from "../../lib/initials";

type PortraitProps = { name: string; photo?: string | null; className?: string; zoom?: boolean };

/** Someone's photo, or their initials when there is none or it fails to load. The name is always written nearby. */
export function Portrait({ name, photo, className, zoom }: PortraitProps) {
  const [failed, setFailed] = useState<string | null>(null);
  const shape = cn("aspect-[3/2] w-full rounded-control", className);

  if (!photo || failed === photo) {
    return (
      <div aria-hidden="true" className={cn("@container grid place-items-center bg-mist", shape)}>
        <span className="text-[clamp(1rem,28cqw,5rem)] leading-none font-semibold tracking-[-0.03em] text-teal">
          {initials(name)}
        </span>
      </div>
    );
  }
  return (
    <span className={cn("block overflow-hidden", shape)}>
      <img
        src={photo}
        alt=""
        loading="lazy"
        onError={() => setFailed(photo)}
        className={cn(
          "size-full object-cover object-[50%_15%]",
          zoom &&
            "transition-transform duration-[500ms] ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100",
        )}
      />
    </span>
  );
}
