import { createContext, useCallback, useContext, useMemo, useState } from "react";

/**
 * ToastContext - replaces the old alert() pop-ups with friendly toasts.
 * Usage: const toast = useToast(); toast.success("Saved!");
 */
const ToastContext = createContext(null);

const STYLES = {
  success: { icon: "fa-circle-check", cls: "border-emerald-200 bg-emerald-50 text-emerald-800" },
  error: { icon: "fa-circle-exclamation", cls: "border-red-200 bg-red-50 text-red-800" },
  info: { icon: "fa-bell", cls: "border-brand-200 bg-white text-navy" },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => setToasts((t) => t.filter((x) => x.id !== id)), []);

  const show = useCallback(
    (type, message) => {
      const id = crypto.randomUUID?.() || String(Date.now() + Math.random());
      setToasts((t) => [...t, { id, type, message }]);
      setTimeout(() => dismiss(id), 4500);
    },
    [dismiss]
  );

  const api = useMemo(
    () => ({
      success: (m) => show("success", m),
      error: (m) => show("error", m),
      info: (m) => show("info", m),
    }),
    [show]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 top-20 z-[100] flex flex-col items-center gap-2 px-4 sm:items-end sm:pr-6">
        {/* Lists & keys: each toast has a stable unique key */}
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={`pointer-events-auto flex w-full max-w-sm animate-fade-up items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg ${STYLES[t.type].cls}`}
          >
            <i className={`fa-solid ${STYLES[t.type].icon} mt-0.5`} />
            <p className="flex-1 font-medium">{t.message}</p>
            <button onClick={() => dismiss(t.id)} className="opacity-60 hover:opacity-100" aria-label="Dismiss">
              <i className="fa-solid fa-xmark" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => useContext(ToastContext);
