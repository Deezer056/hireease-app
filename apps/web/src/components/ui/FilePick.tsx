import { useId, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { Button } from "./Button";
import { AlertIcon } from "./icons";

type FilePickProps = {
  /** "CV" or "photo" */
  what: string;
  /** What is there now, or null when nothing has been added. */
  current: ReactNode | null;
  hint: string;
  types: string[];
  wrongType: string;
  maxMb: number;
  onUpload: (file: File) => Promise<void>;
  onRemove: () => Promise<void>;
};

export function FilePick(props: FilePickProps) {
  const { what, current, hint, types, wrongType, maxMb, onUpload, onRemove } = props;
  const [busy, setBusy] = useState<"upload" | "remove" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const id = useId();

  async function run(kind: "upload" | "remove", action: () => Promise<void>) {
    setBusy(kind);
    setError(null);
    try {
      await action();
    } catch {
      setError(
        kind === "upload"
          ? `Your ${what} was not uploaded. Check your connection and try again.`
          : `Your ${what} was not removed. Check your connection and try again.`,
      );
    } finally {
      setBusy(null);
    }
  }

  function pick(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // so choosing the same file again still counts
    if (!file) return;
    if (!types.includes(file.type)) return setError(wrongType);
    if (file.size > maxMb * 1024 * 1024) {
      return setError(`This file is over ${maxMb} MB. Choose a smaller one.`);
    }
    void run("upload", () => onUpload(file));
  }

  return (
    <div>
      {current}
      <p id={`${id}-hint`} className="text-small text-ink-soft">
        {hint}
      </p>
      <input
        ref={input}
        type="file"
        accept={types.join(",")}
        onChange={pick}
        aria-label={`Choose a ${what}`}
        tabIndex={-1}
        className="hidden"
      />
      <div className="mt-3 flex flex-wrap gap-2.5">
        <Button
          look="outline"
          aria-describedby={`${id}-hint`}
          onClick={() => input.current?.click()}
          busyLabel={busy === "upload" && "Uploading…"}
          disabled={busy === "remove"}
        >
          {current ? `Replace ${what}` : `Add a ${what}`}
        </Button>
        {current && (
          <Button
            look="outline"
            onClick={() => void run("remove", onRemove)}
            busyLabel={busy === "remove" && "Removing…"}
            disabled={busy === "upload"}
          >
            Remove {what}
          </Button>
        )}
      </div>
      {error && (
        <p role="alert" className="mt-3 flex gap-2 text-small font-semibold text-problem">
          <AlertIcon className="mt-px size-5" />
          {error}
        </p>
      )}
    </div>
  );
}
