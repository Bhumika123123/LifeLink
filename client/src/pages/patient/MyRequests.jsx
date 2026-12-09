import { useState } from "react";
import { Link } from "react-router-dom";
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
  { value: "Pending", label: "Pending" },
  { value: "Accepted", label: "Accepted" },
  { value: "Completed", label: "Completed" },
  { value: "Cancelled", label: "Cancelled" },
];

/** All of the patient's requests with status filter (was my-requests.html). */
export default function MyRequests() {
  const toast = useToast();
  const [status, setStatus] = useState("all");
  // Dependency array [status]: switching tabs re-runs the effect and calls the API with the new filter.
  const { data: requests, loading, error, refetch } = useApi(() => emergencyApi.mine(status), [status]);
  const [confirm, setConfirm] = useState(null); // { request, action }
  const [busy, setBusy] = useState(false);

  const runAction = async () => {
    setBusy(true);
    try {
      const fn = confirm.action === "cancel" ? emergencyApi.cancel : emergencyApi.complete;
      const { message } = await fn(confirm.request._id);
      toast.success(message);
      setConfirm(null);
      refetch();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  };

  // Passed down through EmergencyRequestList to each EmergencyRequestCard (prop drilling).
  const renderActions = (r) => (
    <>
      {r.status === "Accepted" && (
        <button className="btn-success px-4 py-2" onClick={() => setConfirm({ request: r, action: "complete" })}>
          <i className="fa-solid fa-check" /> Mark Completed
        </button>
      )}
      {["Pending", "Accepted"].includes(r.status) && (
        <button className="btn-danger px-4 py-2" onClick={() => setConfirm({ request: r, action: "cancel" })}>
          Cancel
        </button>
      )}
    </>
  );

  return (
    <>
      <PageHeader
        title="My Requests"
        subtitle="Track the status of all your blood and organ requests."
        actions={<Link to="/patient/request/new" className="btn-primary"><i className="fa-solid fa-plus" /> New Request</Link>}
      />
      <FilterTabs options={TABS} value={status} onChange={setStatus} />

      {loading ? (
        <Loader />
      ) : error ? (
        <ErrorMessage message={error} onRetry={refetch} />
      ) : requests.length === 0 ? (
        <EmptyState
          title={status === "all" ? "No Emergency Requests" : `No ${status.toLowerCase()} requests`}
          message="You have not submitted any matching blood or organ donation requests."
          action={<Link to="/patient/request/new" className="btn-primary">Raise a Request</Link>}
        />
      ) : (
        <EmergencyRequestList requests={requests} linkBase="/patient/requests" renderActions={renderActions} />
      )}

      <ConfirmModal
        open={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        onConfirm={runAction}
        loading={busy}
        title={confirm?.action === "cancel" ? "Cancel request?" : "Mark as completed?"}
        message={
          confirm?.action === "cancel"
            ? "Donors will no longer see this request. If a donor already accepted it, they'll be notified."
            : "Confirm that the donation has taken place. The donor will be thanked automatically."
        }
        confirmLabel={confirm?.action === "cancel" ? "Yes, cancel" : "Mark completed"}
        variant={confirm?.action === "cancel" ? "primary" : "success"}
      />
    </>
  );
}
