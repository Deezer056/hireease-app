import { useState } from "react";
import { Button } from "../../components/ui/Button";
import { Dialog } from "../../components/ui/Dialog";
import { Notice } from "../../components/ui/Feedback";

type RejectDialogProps = {
  open: boolean;
  name: string;
  /** An offer is waiting for an answer, and rejecting takes it back. */
  offered: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
};

export function RejectDialog({ open, name, offered, onClose, onConfirm }: RejectDialogProps) {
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
    <Dialog open={open} title={`Reject ${name}?`} onClose={close}>
      <p>
        {name} will see that you are not continuing.
        {offered && " Your offer ends too."} You cannot undo this.
      </p>
      {failed && (
        <div className="mt-4">
          <Notice tone="problem">Nothing was sent. Check your connection and try again.</Notice>
        </div>
      )}
      <div className="mt-6 flex flex-wrap gap-3">
        <Button look="danger" onClick={() => void confirm()} busyLabel={busy && "Rejecting…"}>
          Reject
        </Button>
        <Button look="outline" onClick={close}>
          Keep {name}
        </Button>
      </div>
    </Dialog>
  );
}
