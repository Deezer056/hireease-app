import { useState, type ReactNode } from "react";
import { Button } from "./Button";
import { Dialog } from "./Dialog";
import { Notice } from "./Feedback";

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  /** What will happen, and whether it can be undone. */
  children: ReactNode;
  look?: "primary" | "danger";
  action: string;
  busyLabel: string;
  /** Names what stays as it is, such as "Keep my application". */
  cancel: string;
  /** Shown when it did not arrive. Says what is still true. */
  failure: string;
  onClose: () => void;
  onConfirm: () => Promise<void>;
};

/** Asks once more before something that cannot be undone. */
export function ConfirmDialog(props: ConfirmDialogProps) {
  const { open, title, children, look, action, busyLabel, cancel, failure } = props;
  const { onClose, onConfirm } = props;
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function confirm() {
    setBusy(true);
    setFailed(false);
    try {
      await onConfirm();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  function close() {
    setFailed(false);
    onClose();
  }

  return (
    <Dialog open={open} title={title} onClose={close}>
      {children}
      {failed && (
        <div className="mt-4">
          <Notice tone="problem">{failure}</Notice>
        </div>
      )}
      <div className="mt-6 flex flex-wrap gap-3">
        <Button look={look} onClick={() => void confirm()} busyLabel={busy && busyLabel}>
          {action}
        </Button>
        <Button look="outline" onClick={close}>
          {cancel}
        </Button>
      </div>
    </Dialog>
  );
}
