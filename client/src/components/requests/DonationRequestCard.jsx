import { useState } from "react";
import DetailGrid from "../ui/DetailGrid";
import { Badge, StatusBadge } from "../ui/Badge";
import { formatDate, shortId, timeAgo } from "../../utils/format";

/**
 * Donor -> hospital donation request (was the hospital-requests.js card).
 * Collapsible details; `actions` come from the parent (Accept / Reject for hospitals).
 */
export default function DonationRequestCard({ donation: d, actions, viewer = "hospital" }) {
  const [expanded, setExpanded] = useState(false);
  const isBlood = d.donationCategory === "Blood";
  const h = d.healthInformation || {};

  const donorItems = [
    { label: "Donor Name", value: d.donorName },
    { label: "Age", value: d.donorAge },
    { label: "Gender", value: d.gender },
    { label: "Blood Group", value: d.donorBloodGroup },
    { label: "Contact", value: d.donorContact },
    { label: "Email", value: d.email },
    { label: "City", value: d.city },
    { label: "State", value: d.state },
    { label: "Pincode", value: d.pincode },
  ];
  const donationItems = [
    { label: "Donation Category", value: d.donationCategory },
    { label: "Requirement", value: d.requirement },
    { label: "Required Units", value: d.requiredUnits, hidden: !isBlood },
    { label: "Preferred Date", value: d.preferredDonationDate && formatDate(d.preferredDonationDate), hidden: !isBlood },
    { label: "Organ / Tissue", value: d.selectedOrgan, hidden: isBlood },
    { label: "Donation City", value: d.organCity, hidden: isBlood },
    { label: "Additional Info", value: d.additionalInfo, hidden: isBlood },
    { label: "Hospital", value: d.hospitalName },
    { label: "Request Date", value: formatDate(d.createdAt) },
  ];
  const healthItems = [
    { label: "Weight", value: h.weight && `${h.weight} kg` },
    { label: "Hemoglobin", value: h.hemoglobin && `${h.hemoglobin} g/dL` },
    { label: "Blood Pressure", value: h.bloodPressure },
    { label: "Chronic Disease", value: h.chronicDisease },
    { label: "Medication", value: h.medication },
    { label: "Allergies", value: h.allergies || "None" },
    { label: "Smoker", value: h.smoker },
  ];

  // Simple eligibility hints for the hospital (hemoglobin >= 12.5 and weight >= 50 are common blood bank minimums)
  const flags = [];
  if (isBlood && h.hemoglobin && h.hemoglobin < 12.5) flags.push("Low hemoglobin");
  if (isBlood && h.weight && h.weight < 50) flags.push("Under 50 kg");
  if (h.smoker === "Yes") flags.push("Smoker");
  if (h.chronicDisease === "Yes") flags.push("Chronic disease");

  return (
    <article className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-2xl">{isBlood ? "🩸" : "🫀"}</span>
          <div>
            <h3 className="text-lg font-bold">
              {viewer === "hospital" ? d.donorName : `${isBlood ? "Blood" : d.selectedOrgan} donation`}
              <span className="ml-2 font-display text-base text-brand-500">{d.donorBloodGroup}</span>
            </h3>
            <p className="text-sm text-slate-500">
              {isBlood ? `Blood · ${d.requiredUnits} unit(s) · ${formatDate(d.preferredDonationDate)}` : `${d.selectedOrgan} · ${d.organCity}`}
              {viewer === "donor" && <> · {d.hospitalName}</>}
            </p>
            {viewer === "hospital" && flags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {flags.map((f) => <Badge key={f} className="bg-amber-50 text-amber-700 ring-amber-200"><i className="fa-solid fa-flag" />{f}</Badge>)}
              </div>
            )}
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <StatusBadge status={d.status} />
          <span className="text-xs text-slate-400">{timeAgo(d.createdAt)}</span>
        </div>
      </div>

      {expanded && (
        <div className="mt-5 space-y-5 rounded-2xl bg-slate-50/70 p-5">
          <section>
            <h4 className="mb-3 text-sm font-bold text-brand-500">👤 Donor Information</h4>
            <DetailGrid items={donorItems} />
          </section>
          <section>
            <h4 className="mb-3 text-sm font-bold text-brand-500">📋 Donation Details</h4>
            <DetailGrid items={donationItems} />
          </section>
          <section>
            <h4 className="mb-3 text-sm font-bold text-brand-500">✚ Health Information</h4>
            <DetailGrid items={healthItems} cols="sm:grid-cols-2 lg:grid-cols-4" />
          </section>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <button onClick={() => setExpanded((x) => !x)} className="text-sm font-semibold text-brand-500 hover:underline">
          <i className={`fa-solid ${expanded ? "fa-chevron-up" : "fa-chevron-down"} mr-1 text-xs`} />
          {expanded ? "Hide details" : "View full details"}
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400">Request ID: {shortId(d._id)}</span>
          {actions}
        </div>
      </div>
    </article>
  );
}
