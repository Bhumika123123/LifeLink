import { useEffect } from "react";

/** Accessible modal dialog. Closes on Escape or backdrop click. */
export default function Modal({ open, onClose, title, children, footer, size = "max-w-lg" }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && onClose?.();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null; // conditional rendering: nothing in the DOM when closed

  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center bg-navy/50 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`w-full ${size} animate-fade-up rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl`}
        onClick={(e) => e.stopPropagation() /* synthetic event: keep clicks inside from closing */}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h3 className="text-lg font-semibold">{title}</h3>
          <button onClick={onClose} className="grid h-9 w-9 place-items-center rounded-full text-slate-400 hover:bg-slate-100" aria-label="Close">
            <i className="fa-solid fa-xmark" />
          </button>
        </div>
        <div className="max-h-[70vh] overflow-y-auto px-6 py-5">{children}</div>
        {footer && <div className="flex justify-end gap-3 border-t border-slate-100 px-6 py-4">{footer}</div>}
      </div>
    </div>
  );
}

/** Yes / no confirmation (replaces window.confirm). */
export function ConfirmModal({ open, onClose, onConfirm, title, message, confirmLabel = "Confirm", variant = "primary", loading }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className={`btn-${variant}`} onClick={onConfirm} disabled={loading}>
            {loading && <i className="fa-solid fa-spinner fa-spin" />} {confirmLabel}
          </button>
        </>
      }
    >
      <p className="text-sm text-slate-600">{message}</p>
    </Modal>
  );
}
