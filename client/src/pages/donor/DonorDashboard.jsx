import { useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../../components/ui/PageHeader";
import StatCard from "../../components/ui/StatCard";
import FilterTabs from "../../components/ui/FilterTabs";
import Loader from "../../components/ui/Loader";
import ErrorMessage from "../../components/ui/ErrorMessage";
import EmptyState from "../../components/ui/EmptyState";
import { Badge } from "../../components/ui/Badge";
import { ConfirmModal } from "../../components/ui/Modal";
import EmergencyRequestList from "../../components/requests/EmergencyRequestList";
import useApi from "../../hooks/useApi";
import { emergencyApi, userApi } from "../../api/services";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useNotifications } from "../../context/NotificationContext";

const TABS = [
  { value: "all", label: "All matches" },
  { value: "blood", label: "🩸 Blood" },
  { value: "organ", label: "🫀 Organ" },
];

/**
 * Donor home: emergencies this donor can help with (donor matching).
 * Blood requests are filtered by compatibility on the server; same-city requests come first.
 */
export default function DonorDashboard() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const { refresh } = useNotifications();
  const [type, setType] = useState("all");
  const { data, loading, error, refetch } = useApi(() => emergencyApi.matches(type), [type]);
  const { data: accepted } = useApi(() => emergencyApi.accepted(), []);
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const [toggling, setToggling] = useState(false);

  const requests = data?.requests || [];
  const profileIncomplete = !user.bloodGroup || !user.phone;

  const accept = async () => {
    setBusy(true);
    try {
      const { message } = await emergencyApi.accept(selected._id);
      toast.success(message);
      setSelected(null);
      refetch();
      refresh();
    } catch (err) {
      toast.error(err.message);
      setSelected(null);
      refetch();
    } finally {
      setBusy(false);
    }
  };

  const toggleAvailability = async () => {
    setToggling(true);
    try {
      const { user: updated } = await userApi.updateProfile({ isAvailable: !user.isAvailable });
      setUser(updated);
      toast.info(updated.isAvailable ? "You're available - you'll get emergency alerts." : "Alerts paused. You can still browse requests.");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setToggling(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Emergencies Near Me"
        subtitle={user.bloodGroup ? `Showing requests compatible with your ${user.bloodGroup} blood group, closest first.` : "Add your blood group to see only the requests you can help."}
        actions={
          <button onClick={toggleAvailability} disabled={toggling} className={`btn ${user.isAvailable ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200" : "bg-slate-100 text-slate-600"}`}>
            <span className={`h-2.5 w-2.5 rounded-full ${user.isAvailable ? "bg-emerald-500" : "bg-slate-400"}`} />
            {user.isAvailable ? "Available to donate" : "Not available"}
          </button>
        }
      />

      {profileIncomplete && (
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 sm:flex-row sm:items-center">
          <i className="fa-solid fa-circle-info text-lg" />
          <p className="flex-1">Complete your profile (blood group &amp; phone) so we can match you accurately and patients can reach you.</p>
          <Link to="/donor/profile" className="btn bg-amber-600 px-4 py-2 text-white hover:bg-amber-700">Complete profile</Link>
        </div>
      )}

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon="fa-heart-pulse" label="Matching emergencies" value={loading ? "…" : requests.length} />
        <StatCard icon="fa-triangle-exclamation" label="Critical" value={loading ? "…" : requests.filter((r) => r.priority === "Critical").length} tone="amber" />
        <StatCard icon="fa-hand-holding-heart" label="Accepted by you" value={accepted ? accepted.length : "…"} tone="blue" />
        <StatCard icon="fa-droplet" label="Your blood group" value={user.bloodGroup || "Not set"} tone="navy" />
      </div>

      <FilterTabs options={TABS} value={type} onChange={setType} />

      {loading ? (
        <Loader label="Finding patients you can help..." />
      ) : error ? (
        <ErrorMessage message={error} onRetry={refetch} />
      ) : requests.length === 0 ? (
        <EmptyState
          icon="🎉"
          title="No matching emergencies right now"
          message="We'll notify you the moment a compatible patient needs help. Meanwhile you can offer a donation directly to a hospital."
          action={<Link to="/donor/donate" className="btn-primary">Donate to a Hospital</Link>}
        />
      ) : (
        <EmergencyRequestList
          requests={requests}
          linkBase="/donor/emergencies"
          showPatient
          renderHighlight={(r) => r.sameCity && <Badge className="bg-emerald-50 text-emerald-700 ring-emerald-200"><i className="fa-solid fa-location-dot" />Your city</Badge>}
          renderActions={(r) => (
            <button className="btn-primary px-4 py-2" onClick={() => setSelected(r)}>
              <i className="fa-solid fa-hand-holding-heart" /> Accept
            </button>
          )}
        />
      )}

      <ConfirmModal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        onConfirm={accept}
        loading={busy}
        title="Accept this emergency?"
        message={selected ? `You're committing to donate ${selected.type === "blood" ? `${selected.bloodGroup} blood` : `a ${selected.organ}`} for ${selected.patientName} at ${selected.hospitalName}. They'll receive your name and phone number.` : ""}
        confirmLabel="Yes, I'll donate"
      />
    </>
  );
}
