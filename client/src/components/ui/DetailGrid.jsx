/** Label / value grid used on detail cards. Empty values show "-". */
export default function DetailGrid({ items, cols = "sm:grid-cols-2 lg:grid-cols-3" }) {
  return (
    <dl className={`grid grid-cols-1 gap-x-6 gap-y-4 ${cols}`}>
      {items
        .filter((item) => !item.hidden)
        .map((item) => (
          <div key={item.label} className="min-w-0">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">{item.label}</dt>
            <dd className="mt-0.5 break-words text-sm font-medium text-navy">
              {item.value === undefined || item.value === null || item.value === "" ? "-" : item.value}
            </dd>
          </div>
        ))}
    </dl>
  );
}
