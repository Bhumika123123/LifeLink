import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Card from "../../components/ui/Card";
import Loader from "../../components/ui/Loader";
import ErrorMessage from "../../components/ui/ErrorMessage";
import DetailGrid from "../../components/ui/DetailGrid";
import Avatar from "../../components/ui/Avatar";
import { ConfirmModal } from "../../components/ui/Modal";
import { PriorityBadge, StatusBadge, TypeBadge } from "../../components/ui/Badge";
import useApi from "../../hooks/useApi";
import { emergencyApi } from "../../api/services";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useNotifications } from "../../context/NotificationContext";
import { formatDateTime, requestTitle, shortId } from "../../utils/format";
import { ROLE_META } from "../../utils/constants";

/** Step tracker: Raised -> Donor accepted -> Completed */
function Timeline({ request: r }) {
  const steps = [
    { label: "Request raised", at: r.createdAt, done: true },
    { label: "Donor accepted", at: r.acceptedAt, done: Boolean(r.acceptedAt) },
    { label: r.status === "Cancelled" ? "Cancelled" : "Donation completed", at: r.completedAt || (r.status === "Cancelled" ? r.updatedAt : null), done: ["Completed", "Cancelled"].includes(r.status) },
  ];
  return (
    <ol className="space-y-5">
      {steps.map((s, i) => (
        <li key={s.label} className="relative flex gap-4">
          {i < steps.length - 1 && <span className={`absolute left-[15px] top-8 h-full w-0.5 ${steps[i + 1].done ? "bg-brand-300" : "bg-slate-200"}`} />}
          <span className={`relative grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs ${s.done ? "bg-brand-500 text-white" : "bg-slate-100 text-slate-400"}`}>
            <i className={`fa-solid ${s.done ? "fa-check" : "fa-circle"} ${s.done ? "" : "text-[8px]"}`} />
          </span>
          <div>
            <p className={`text-sm font-semibold ${s.done ? "text-navy" : "text-slate-400"}`}>{s.label}</p>
            <p className="text-xs text-slate-400">{s.at ? formatDateTime(s.at) : "Waiting..."}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function Person({ title, person, extra }) {
  if (!person) return null;
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4">
      <Avatar name={person.name} src={person.avatar} />
      <div className="min-w-0 text-sm">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{title}</p>
        <p className="font-semibold text-navy">{person.name} {extra}</p>
        <p className="truncate text-slate-500">
          {person.phone && <a href={`tel:${person.phone}`} className="hover:text-brand-500"><i className="fa-solid fa-phone mr-1" />{person.phone}</a>}
          {person.email && <span className="ml-3"><i className="fa-solid fa-envelope mr-1" />{person.email}</span>}
        </p>
      </div>
    </div>
  );
}

/**
 * /patient/requests/:id, /donor/emergencies/:id, /hospital/emergencies/:id
 * useParams() reads the :id route parameter; the actions shown depend on the user's role.
 */
export default function EmergencyDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { refresh } = useNotifications();
  const { data: r, loading, error, refetch } = useApi(() => emergencyApi.get(id), [id]);
  const [action, setAction] = useState(null);
  const [busy, setBusy] = useState(false);

  const back = { patient: "/patient/requests", donor: "/donor", hospital: "/hospital/emergencies" }[user.role];

  const run = async () => {
    setBusy(true);
    try {
      const { message } = await emergencyApi[action](id);
      toast.success(message);
      setAction(null);
      refetch();
      refresh();
    } catch (err) {
      toast.error(err.message);
      setAction(null);
      refetch();
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <Loader label="Loading request..." />;
  if (error) return <ErrorMessage message={error} onRetry={refetch} />;

  const isOwner = user.role === "patient";
  const isMyDonation = user.role === "donor" && r.acceptedDonor?._id === user._id;

  const details = [
    { label: "Donation Type", value: r.type === "blood" ? "Blood" : "Organ" },
    { label: "Blood Group", value: r.bloodGroup, hidden: r.type !== "blood" },
    { label: "Units", value: r.units, hidden: r.type !== "blood" },
    { label: "Organ", value: r.organ, hidden: r.type !== "organ" },
    { label: "Medical Requirement", value: r.medicalRequirement, hidden: r.type !== "organ" },
    { label: "Hospital", value: r.hospitalName },
    { label: "Location", value: r.location },
    { label: "Priority", value: r.priority },
    { label: "Patient Contact", value: isOwner || isMyDonation || user.role === "hospital" ? r.contact : "Shown after you accept" },
    { label: "Requested On", value: formatDateTime(r.createdAt) },
    { label: "Status", value: r.status },
  ];

  return (
    <div className="space-y-6">
      <button onClick={() => navigate(back)} className="text-sm font-semibold text-slate-500 hover:text-brand-500">
        <i className="fa-solid fa-arrow-left mr-2" />Back
      </button>

      <Card className="overflow-hidden">
        <div className={`p-6 sm:p-8 ${r.type === "blood" ? "bg-blush" : "bg-gradient-to-br from-violet-50 to-brand-50"}`}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <span className="grid h-16 w-16 place-items-center rounded-2xl bg-white text-4xl shadow-soft">{r.type === "blood" ? "🩸" : "🫀"}</span>
              <div>
                <div className="flex flex-wrap gap-2"><TypeBadge type={r.type} /><PriorityBadge priority={r.priority} /></div>
                <h1 className="mt-2 text-2xl font-bold sm:text-3xl">{requestTitle(r)}</h1>
                <p className="text-sm text-slate-500">Request {shortId(r._id)} · for {r.patientName}</p>
              </div>
            </div>
            <StatusBadge status={r.status} />
          </div>
        </div>

        <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1fr_260px]">
          <div className="space-y-6">
            <DetailGrid items={details} />
            {r.description && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Description</p>
                <p className="mt-1 whitespace-pre-line text-sm text-navy">{r.description}</p>
              </div>
            )}
            <div className="space-y-3">
              {user.role !== "patient" && <Person title="Patient" person={r.patient} />}
              {r.acceptedDonor && <Person title={isMyDonation ? "You accepted this" : "Accepted donor"} person={r.acceptedDonor} extra={r.acceptedDonor.bloodGroup && <span className="text-brand-500">({r.acceptedDonor.bloodGroup})</span>} />}
              {r.hospital && (
                <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4 text-sm">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-navy text-white"><i className="fa-solid fa-hospital" /></span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Hospital</p>
                    <p className="font-semibold text-navy">{r.hospital.hospitalName}</p>
                    <p className="text-slate-500">{r.hospital.address} · <i className="fa-solid fa-phone mr-1" />{r.hospital.contact}</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-400">Progress</h3>
            <Timeline request={r} />
          </div>
        </div>

        {/* Role-based actions */}
        <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 px-6 py-4 sm:px-8">
          {user.role === "donor" && r.status === "Pending" && (
            <>
              {r.hospital && (
                <Link to={`/donor/donate?hospital=${r.hospital._id}&emergency=${r._id}&type=${r.type === "blood" ? "Blood" : r.organ}`} className="btn-outline">
                  Offer via hospital form
                </Link>
              )}
              <button className="btn-primary" onClick={() => setAction("accept")}><i className="fa-solid fa-hand-holding-heart" /> Accept &amp; Donate</button>
            </>
          )}
          {isOwner && r.status === "Accepted" && <button className="btn-success" onClick={() => setAction("complete")}><i className="fa-solid fa-check" /> Mark Completed</button>}
          {isOwner && ["Pending", "Accepted"].includes(r.status) && <button className="btn-danger" onClick={() => setAction("cancel")}>Cancel Request</button>}
          {user.role === "hospital" && r.status === "Accepted" && <button className="btn-success" onClick={() => setAction("complete")}><i className="fa-solid fa-check" /> Mark Donation Completed</button>}
          {!["Pending", "Accepted"].includes(r.status) && <Link to={ROLE_META[user.role].home} className="btn-ghost">Go to dashboard</Link>}
        </div>
      </Card>

      <ConfirmModal
        open={Boolean(action)}
        onClose={() => setAction(null)}
        onConfirm={run}
        loading={busy}
        title={{ accept: "Accept this emergency?", complete: "Mark as completed?", cancel: "Cancel this request?" }[action] || ""}
        message={{
          accept: `You're committing to donate ${r.type === "blood" ? `${r.bloodGroup} blood` : `a ${r.organ}`} at ${r.hospitalName}. The patient will receive your name and phone number.`,
          complete: "Confirm the donation has taken place.",
          cancel: "Donors will no longer see this request.",
        }[action] || ""}
        confirmLabel={{ accept: "Yes, I'll donate", complete: "Mark completed", cancel: "Yes, cancel" }[action]}
        variant={action === "complete" ? "success" : "primary"}
      />
    </div>
  );
}
