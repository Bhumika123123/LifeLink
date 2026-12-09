import { useState } from "react";
import PageHeader from "../../components/ui/PageHeader";
import FilterTabs from "../../components/ui/FilterTabs";
import StatCard from "../../components/ui/StatCard";
import Loader from "../../components/ui/Loader";
import ErrorMessage from "../../components/ui/ErrorMessage";
import EmptyState from "../../components/ui/EmptyState";
import DonationRequestCard from "../../components/requests/DonationRequestCard";
import DecisionButtons from "./DecisionButtons";
import useDonationDecision from "./useDonationDecision";
import useApi from "../../hooks/useApi";
import { donationApi } from "../../api/services";

const TABS = ["All", "Pending", "Accepted", "Rejected"].map((s) => ({ value: s, label: s }));

/** Review incoming donor requests and accept / reject them (was hospital-requests.html). */
export default function DonorRequests() {
  const [status, setStatus] = useState("All");
  const { data, loading, error, refetch } = useApi(() => donationApi.forHospital(status), [status]);
  const { decide, busyId } = useDonationDecision(refetch);
  const s = data?.summary;

  return (
    <>
      <PageHeader title="Donor Requests" subtitle="Review incoming donor requests and decide which requests to accept." />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon="fa-inbox" label="Total Requests" value={s?.total ?? "…"} tone="navy" onClick={() => setStatus("All")} />
        <StatCard icon="fa-hourglass-half" label="Pending" value={s?.pending ?? "…"} tone="amber" onClick={() => setStatus("Pending")} />
        <StatCard icon="fa-circle-check" label="Accepted" value={s?.accepted ?? "…"} tone="green" onClick={() => setStatus("Accepted")} />
        <StatCard icon="fa-circle-xmark" label="Rejected" value={s?.rejected ?? "…"} onClick={() => setStatus("Rejected")} />
      </div>

      <FilterTabs options={TABS} value={status} onChange={setStatus} />

      {loading && !data ? (
        <Loader />
      ) : error ? (
        <ErrorMessage message={error} onRetry={refetch} />
      ) : data.donations.length === 0 ? (
        <EmptyState icon="📭" title="No donor requests available." message="When donors choose your hospital, their requests appear here." />
      ) : (
        <div className={`grid gap-4 transition-opacity ${loading ? "opacity-50" : ""}`}>
          {data.donations.map((d) => (
            <DonationRequestCard key={d._id} donation={d} actions={<DecisionButtons donation={d} onDecide={decide} busy={busyId === d._id} />} />
          ))}
        </div>
      )}
    </>
  );
}
