import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { Button } from "./Button";
import { AlertIcon, CheckIcon } from "./icons";

type NoticeProps = { tone: "done" | "problem"; children: ReactNode };

/** A short message about something that just happened. Problems interrupt a screen reader; good news waits. */
export function Notice({ tone, children }: NoticeProps) {
  const problem = tone === "problem";
  return (
    <div
      role={problem ? "alert" : "status"}
      className={cn(
        "flex gap-3 rounded-search px-4 py-3.5 font-semibold",
        problem ? "bg-problem-pale text-problem-dark" : "bg-mist text-ink",
      )}
    >
      {problem ? (
        <AlertIcon className="mt-0.5 size-5.5" />
      ) : (
        <CheckIcon className="mt-0.5 size-5.5" />
      )}
      <div>{children}</div>
    </div>
  );
}

type MessageProps = { title: string; children: ReactNode; action?: ReactNode };

/** For a list or page with nothing in it yet. Says what will appear and how to get there. */
export function EmptyState({ title, children, action }: MessageProps) {
  return (
    <div className="max-w-[46ch] py-12">
      <h2 className="text-page">{title}</h2>
      <p className="mt-3 text-lead text-ink-soft">{children}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

type LoadErrorProps = {
  title: string;
  children: ReactNode;
  onRetry: () => void;
  retrying?: boolean;
};

export function LoadError({ title, children, onRetry, retrying = false }: LoadErrorProps) {
  return (
    <div role="alert" className="max-w-[46ch] py-12">
      <h2 className="text-page">{title}</h2>
      <p className="mt-3 text-lead text-ink-soft">{children}</p>
      <Button className="mt-6" onClick={onRetry} busyLabel={retrying && "Trying again…"}>
        Try again
      </Button>
    </div>
  );
}

/** Grey shapes that hold the space while something loads. Wrap a group of them in LoadingArea. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-control bg-mist motion-reduce:animate-none", className)}
    />
  );
}

export function LoadingArea({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}
