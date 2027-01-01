import type { CSSProperties } from "react";
import { useScrollProgress } from "../../components/motion/useScrollProgress";
import { cn } from "../../lib/cn";
import { understood } from "./sampleSearch";

type Word = { text: string; known: boolean; space: boolean };

function read(sentence: string): Word[] {
  // Splitting keeps what was matched, so every second part is something the search understands.
  return sentence.split(understood).flatMap((part, i, parts): Word[] =>
    i % 2
      ? [{ text: part, known: true, space: /^\s/.test(parts[i + 1] ?? "") }]
      : [...part.matchAll(/(\S+)(\s*)/g)].map(([, text, space]) => ({
          text: text!,
          known: false,
          space: Boolean(space),
        })),
  );
}

/**
 * A search written the way people talk. Each word fills in as it is scrolled up the screen, and the
 * words the search understands get a line under them.
 */
export function Sentence({ text, className }: { text: string; className?: string }) {
  const ref = useScrollProgress<HTMLParagraphElement>({ from: 0.88, to: 0.28 });
  const words = read(text);
  return (
    <p
      ref={ref}
      className={cn("text-section font-semibold", className)}
      style={{ "--count": words.length } as CSSProperties}
    >
      {words.map((word, i) => (
        <span key={i}>
          <span
            className={cn("said", word.known && "said-known")}
            style={{ "--n": i } as CSSProperties}
          >
            {word.text}
          </span>
          {word.space && " "}
        </span>
      ))}
    </p>
  );
}
