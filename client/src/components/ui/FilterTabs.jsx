/**
 * Status filter pills (All / Pending / Accepted ...). Fully controlled:
 * the parent keeps `value` in useState and gets the new one via onChange.
 */
export default function FilterTabs({ options, value, onChange, counts = {} }) {
  return (
    <div className="mb-5 flex flex-wrap gap-2" role="tablist">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              active ? "bg-brand-500 text-white shadow-md shadow-brand-500/25" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-brand-300"
            }`}
          >
            {opt.label}
            {counts[opt.value] !== undefined && (
              <span className={`ml-2 rounded-full px-2 py-0.5 text-xs ${active ? "bg-white/20" : "bg-slate-100"}`}>{counts[opt.value]}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
