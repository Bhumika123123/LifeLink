const TONES = {
  red: "bg-brand-50 text-brand-500",
  amber: "bg-amber-50 text-amber-600",
  green: "bg-emerald-50 text-emerald-600",
  blue: "bg-sky-50 text-sky-600",
  navy: "bg-slate-100 text-navy",
};

/** Dashboard number tile, e.g. <StatCard icon="fa-bell" label="Pending" value={3} tone="amber" /> */
export default function StatCard({ icon, label, value, tone = "red", hint, onClick }) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      onClick={onClick}
      className={`card flex items-center gap-3 p-4 sm:gap-4 sm:p-5 text-left transition ${onClick ? "hover:-translate-y-0.5 hover:shadow-card" : ""}`}
    >
      <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl text-lg ${TONES[tone]}`}>
        <i className={`fa-solid ${icon}`} />
      </span>
      <div className="min-w-0">
        <p className="font-display text-2xl font-bold text-navy">{value ?? "–"}</p>
        <p className="text-sm leading-snug text-slate-500">{label}</p>
        {hint && <p className="mt-0.5 text-xs text-slate-400">{hint}</p>}
      </div>
    </Tag>
  );
}
