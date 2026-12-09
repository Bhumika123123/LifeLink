const STATUS = {
  Pending: "bg-amber-50 text-amber-700 ring-amber-200",
  Accepted: "bg-sky-50 text-sky-700 ring-sky-200",
  Completed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Rejected: "bg-red-50 text-red-700 ring-red-200",
  Cancelled: "bg-slate-100 text-slate-500 ring-slate-200",
};

const PRIORITY = {
  Critical: "bg-brand-500 text-white ring-brand-500",
  High: "bg-orange-50 text-orange-700 ring-orange-200",
  Normal: "bg-slate-50 text-slate-600 ring-slate-200",
};

export function Badge({ className = "", children }) {
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${className}`}>{children}</span>;
}

export function StatusBadge({ status }) {
  return <Badge className={STATUS[status] || STATUS.Pending}>{status}</Badge>;
}

export function PriorityBadge({ priority }) {
  return (
    <Badge className={PRIORITY[priority] || PRIORITY.Normal}>
      {priority === "Critical" && <i className="fa-solid fa-triangle-exclamation" />}
      {priority}
    </Badge>
  );
}

export function TypeBadge({ type }) {
  return type === "blood" ? (
    <Badge className="bg-brand-50 text-brand-600 ring-brand-100">🩸 Blood</Badge>
  ) : (
    <Badge className="bg-violet-50 text-violet-700 ring-violet-100">🫀 Organ</Badge>
  );
}
