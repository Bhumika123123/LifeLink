import { useState } from "react";
import PageHeader from "../../components/ui/PageHeader";
import FilterTabs from "../../components/ui/FilterTabs";
import Loader from "../../components/ui/Loader";
import ErrorMessage from "../../components/ui/ErrorMessage";
import EmptyState from "../../components/ui/EmptyState";
import { ConfirmModal } from "../../components/ui/Modal";
import EmergencyRequestList from "../../components/requests/EmergencyRequestList";
import useApi from "../../hooks/useApi";
import { emergencyApi } from "../../api/services";
import { useToast } from "../../context/ToastContext";

const TABS = [
  { value: "all", label: "All" },
  { value: "Pending", label: "Waiting for donor" },
  { value: "Accepted", label: "Donor assigned" },
  { value: "Completed", label: "Completed" },
];

/** Patient emergencies that named this hospital. Hospital marks them completed after the donation. */
export default function HospitalEmergencies() {
  const toast = useToast();
  const [status, setStatus] = useState("all");
  const { data, loading, error, refetch } = useApi(() => emergencyApi.forHospital(status), [status]);
  const [completing, setCompleting] = useState(null);
  const [busy, setBusy] = useState(false);

  const complete = async () => {
    setBusy(true);
    try {
      const { message } = await emergencyApi.complete(completing._id);
      toast.success(message);
      setCompleting(null);
      refetch();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Patient Emergencies" subtitle="Emergency requests raised by patients at your hospital, most urgent first." />
      <FilterTabs options={TABS} value={status} onChange={setStatus} />
      {loading ? (
        <Loader />
      ) : error ? (
        <ErrorMessage message={error} onRetry={refetch} />
      ) : data.length === 0 ? (
        <EmptyState icon="🏥" title="No emergencies" message="Patients who select your hospital in their emergency request will appear here." />
      ) : (
        <EmergencyRequestList
          requests={data}
          linkBase="/hospital/emergencies"
          showPatient
          renderActions={(r) => r.status === "Accepted" && (
            <button className="btn-success px-4 py-2" onClick={() => setCompleting(r)}><i className="fa-solid fa-check" /> Mark Completed</button>
          )}
        />
      )}
      <ConfirmModal
        open={Boolean(completing)}
        onClose={() => setCompleting(null)}
        onConfirm={complete}
        loading={busy}
        title="Mark donation completed?"
        message={completing ? `Confirm that ${completing.acceptedDonor?.name || "the donor"} has completed the donation for ${completing.patientName}.` : ""}
        confirmLabel="Mark completed"
        variant="success"
      />
    </>
  );
}
