import type { CSSProperties } from "react";
import { cn } from "../../lib/cn";

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** What someone searched for, in large words. What the search understood gets a line under it. */
export function SaidSentence({ text, heard }: { text: string; heard: string[] }) {
  // Splitting keeps what was matched, so every second part is something the search understood.
  const known = [...heard].sort((a, b) => b.length - a.length).map(escape);
  const parts = known.length ? text.split(new RegExp(`(${known.join("|")})`, "i")) : [text];
  let n = 0;
  return (
    <p
      className={cn(
        "leading-[1.02] font-semibold tracking-[-0.04em] wrap-anywhere",
        text.length > 110
          ? "text-[clamp(1.602rem,3vw,3.247rem)]"
          : "text-[clamp(2.027rem,5.2vw,5.202rem)]",
      )}
    >
      {parts.map((part, i) =>
        (i % 2 ? [part] : part.split(/(?<=\s)/)).map((word, j) => (
          <span
            key={`${i} ${j}`}
            className={cn("said-now", i % 2 === 1 && "said-now-known")}
            style={{ "--beat": `${Math.min(1100, 120 + n++ * 55)}ms` } as CSSProperties}
          >
            {word}
          </span>
        )),
      )}
    </p>
  );
}
