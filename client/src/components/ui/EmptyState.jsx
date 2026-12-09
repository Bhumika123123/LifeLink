/** Shown when a list has no items (same idea as the original "No Emergency Requests" box). */
export default function EmptyState({ icon = "🩸 🫀", title, message, action }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border-2 border-dashed border-brand-200 bg-brand-50/40 px-6 py-12 text-center">
      <div className="mb-3 text-4xl">{icon}</div>
      <h3 className="text-lg font-semibold">{title}</h3>
      {message && <p className="mt-1 max-w-md text-sm text-slate-500">{message}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
