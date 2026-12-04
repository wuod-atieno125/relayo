import { useState } from "react";

export default function ConfirmDeleteDialog({
  open,
  deleting,
  error,
  onClose,
  onConfirm,
}) {
  const [confirmation, setConfirmation] = useState("");
  if (!open) return null;

  const close = () => {
    setConfirmation("");
    onClose();
  };

  const confirm = async (event) => {
    event.preventDefault();
    if (confirmation !== "DELETE") return;
    const deleted = await onConfirm();
    if (deleted) setConfirmation("");
  };

  return (
    <div className="account-dialog-backdrop">
      <section
        className="account-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
      >
        <p className="account-kicker account-danger-kicker">PERMANENT ACTION</p>
        <h2 id="delete-dialog-title">Delete your account?</h2>
        <p id="delete-dialog-description">
          This will permanently remove your account and its associated data.
          You will be signed out, and this action cannot be undone.
        </p>
        {error && (
          <div className="account-notice" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={confirm}>
          <label className="account-label" htmlFor="delete-confirmation">
            Type <strong>DELETE</strong> to confirm
          </label>
          <input
            id="delete-confirmation"
            className="account-input"
            value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)}
            autoComplete="off"
            required
          />
          <div className="account-actions">
            <button
              type="button"
              className="account-button account-button-secondary"
              onClick={close}
              disabled={deleting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="account-button account-button-danger"
              disabled={deleting || confirmation !== "DELETE"}
            >
              {deleting ? "Deleting..." : "Permanently delete"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
