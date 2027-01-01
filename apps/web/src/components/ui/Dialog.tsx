import { useEffect, useId, useRef, type ReactNode } from "react";
import { CloseIcon } from "./icons";

type DialogProps = { open: boolean; title: string; onClose: () => void; children: ReactNode };

/** The browser's own dialog: it keeps focus inside, closes with Escape and returns focus afterwards. */
export function Dialog({ open, title, onClose, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      className="dialog-motion on-light m-auto max-h-[calc(100dvh-2rem)] w-[min(33rem,calc(100vw-2rem))] overflow-y-auto rounded-panel bg-white p-6 text-ink sm:p-7"
    >
      <div className="mb-4 flex items-start justify-between gap-4">
        <h2 id={titleId} className="text-page">
          {title}
        </h2>
        <button
          type="button"
          onClick={() => ref.current?.close()}
          aria-label="Close"
          className="pressable -mt-1 -mr-2 grid size-11 shrink-0 place-items-center rounded-control hover:bg-mist"
        >
          <CloseIcon className="size-6" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
