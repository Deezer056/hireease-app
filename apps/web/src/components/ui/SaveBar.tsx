import { Button } from "./Button";

type SaveBarProps = {
  /** The id of the form it saves. */
  form: string;
  label: string;
  changed: boolean;
  saving: boolean;
  result: "saved" | "failed" | null;
  saved: string;
  onUndo: () => void;
};

/** Stays at the bottom while a form has changes, and says what became of them. */
export function SaveBar({ form, label, changed, saving, result, saved, onUndo }: SaveBarProps) {
  if (!changed && !result) return null;
  return (
    <div className="sticky bottom-0 z-10 border-t border-line bg-white px-gutter py-3">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2.5">
        <p role="status" className={result === "failed" ? "font-semibold text-problem" : undefined}>
          {result === "failed"
            ? "Not saved. Check your connection and try again."
            : changed
              ? "You have changes that are not saved."
              : saved}
        </p>
        {changed && (
          <div className="flex gap-2.5">
            <Button look="outline" disabled={saving} onClick={onUndo}>
              Undo changes
            </Button>
            <Button type="submit" form={form} busyLabel={saving && "Saving…"}>
              {label}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
