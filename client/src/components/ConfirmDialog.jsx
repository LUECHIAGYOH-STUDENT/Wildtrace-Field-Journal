import { AlertTriangle, LoaderCircle, Trash2, X } from "lucide-react";

export default function ConfirmDialog({ item, onConfirm, onCancel, deleting }) {
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !deleting) onCancel();
      }}
    >
      <section
        className="confirm-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-title"
      >
        <div className="confirm-topline">
          <span className="confirm-icon">
            <AlertTriangle size={19} />
          </span>
          <button
            className="icon-button"
            type="button"
            onClick={onCancel}
            disabled={deleting}
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>
        <span className="eyebrow">A PERMANENT CHANGE</span>
        <h2 id="delete-title">Remove this field note?</h2>
        <p>
          <strong>{item.commonName}</strong> from {item.location} will be
          deleted. This can't be undone.
        </p>
        <div className="confirm-actions">
          <button
            type="button"
            className="button button-secondary"
            onClick={onCancel}
            disabled={deleting}
          >
            Keep note
          </button>
          <button
            type="button"
            className="button button-danger"
            onClick={onConfirm}
            disabled={deleting}
          >
            {deleting ? (
              <LoaderCircle className="spin" size={15} />
            ) : (
              <Trash2 size={15} />
            )}
            {deleting ? "Removing…" : "Delete note"}
          </button>
        </div>
      </section>
    </div>
  );
}
