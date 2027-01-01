import { useState } from "react";
import { cn } from "../../lib/cn";
import { initials } from "../../lib/initials";

type LogoProps = { name: string; src: string | null; className?: string };

/** A company's logo on white, or its initials. The name is always written nearby. */
export function Logo({ name, src, className = "size-20" }: LogoProps) {
  const [failed, setFailed] = useState<string | null>(null);
  const shape = cn("shrink-0 rounded-control", className);
  if (!src || failed === src) {
    return (
      <span
        aria-hidden="true"
        className={cn("grid place-items-center bg-teal text-heading text-white", shape)}
      >
        {initials(name)}
      </span>
    );
  }
  return (
    <img
      src={src}
      alt=""
      onError={() => setFailed(src)}
      className={cn("block border border-line bg-white object-contain p-2", shape)}
    />
  );
}
