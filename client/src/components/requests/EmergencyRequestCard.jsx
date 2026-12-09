import { Link } from "react-router-dom";
import { PriorityBadge, StatusBadge, TypeBadge } from "../ui/Badge";
import { formatDate, requestTitle, shortId, timeAgo } from "../../utils/format";

/**
 * One emergency request. Reused by the patient, donor and hospital pages.
 * `actions` (e.g. Accept / Cancel buttons) is passed in by the parent so the card itself stays generic.
 */
export default function EmergencyRequestCard({ request, to, actions, showPatient = false, highlight }) {
  const r = request;
  return (
    <article
      className={`card group relative overflow-hidden p-5 transition hover:shadow-card ${
        r.priority === "Critical" && r.status === "Pending" ? "border-l-4 border-l-brand-500" : ""
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-4">
          <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-2xl ${r.type === "blood" ? "bg-brand-50" : "bg-violet-50"}`}>
            {r.type === "blood" ? "🩸" : "🫀"}
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <TypeBadge type={r.type} />
              <PriorityBadge priority={r.priority} />
              {highlight}
            </div>
            <h3 className="mt-2 text-lg font-bold">{requestTitle(r)}</h3>
            <p className="text-sm text-slate-500">
              {r.type === "blood" ? `${r.units} unit(s)` : r.medicalRequirement || "Organ request"}
              {showPatient && <> · for <span className="font-medium text-navy">{r.patientName}</span></>}
            </p>
          </div>
        </div>
        <StatusBadge status={r.status} />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2 text-sm text-slate-600 sm:grid-cols-3">
        <p className="truncate"><i className="fa-solid fa-hospital mr-2 w-4 text-brand-400" />{r.hospitalName}</p>
        <p className="truncate"><i className="fa-solid fa-location-dot mr-2 w-4 text-brand-400" />{r.location}</p>
        <p title={formatDate(r.createdAt)}><i className="fa-regular fa-clock mr-2 w-4 text-brand-400" />{timeAgo(r.createdAt)}</p>
      </div>

      {r.acceptedDonor && typeof r.acceptedDonor === "object" && (
        <div className="mt-4 flex items-center gap-3 rounded-xl bg-sky-50 px-4 py-2.5 text-sm text-sky-800">
          <i className="fa-solid fa-hand-holding-heart" />
          <span>Donor: <strong>{r.acceptedDonor.name}</strong>{r.acceptedDonor.bloodGroup && ` (${r.acceptedDonor.bloodGroup})`}{r.acceptedDonor.phone && ` · ${r.acceptedDonor.phone}`}</span>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <span className="text-xs text-slate-400">Request ID: {shortId(r._id)}</span>
        <div className="flex flex-wrap gap-2">
          {actions}
          {to && (
            <Link to={to} className="btn-ghost px-4 py-2 text-brand-500">
              View Details <i className="fa-solid fa-arrow-right text-xs" />
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
