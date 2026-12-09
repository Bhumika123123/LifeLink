import { useSearchParams, Link } from "react-router-dom";
import { useState } from "react";
import PageHeader from "../../components/ui/PageHeader";
import FilterTabs from "../../components/ui/FilterTabs";
import Loader from "../../components/ui/Loader";
import ErrorMessage from "../../components/ui/ErrorMessage";
import EmptyState from "../../components/ui/EmptyState";
import DonationRequestCard from "../../components/requests/DonationRequestCard";
import EmergencyRequestList from "../../components/requests/EmergencyRequestList";
import useApi from "../../hooks/useApi";
import { donationApi, emergencyApi } from "../../api/services";

const STATUS_TABS = ["All", "Pending", "Accepted", "Rejected"].map((s) => ({ value: s, label: s }));

function AcceptedEmergencies() {
  const { data, loading, error, refetch } = useApi(() => emergencyApi.accepted(), []);
  if (loading) return <Loader />;
  if (error) return <ErrorMessage message={error} onRetry={refetch} />;
  if (!data.length) {
    return <EmptyState icon="🤝" title="You haven't accepted any emergencies yet" message="Matching patient emergencies appear on your dashboard." action={<Link to="/donor" className="btn-primary">See emergencies</Link>} />;
  }
  return <EmergencyRequestList requests={data} linkBase="/donor/emergencies" showPatient />;
}

function HospitalDonations() {
  const [status, setStatus] = useState("All");
  const { data, loading, error, refetch } = useApi(() => donationApi.mine(status), [status]);
  return (
    <>
      <FilterTabs options={STATUS_TABS} value={status} onChange={setStatus} />
      {loading ? (
        <Loader />
      ) : error ? (
        <ErrorMessage message={error} onRetry={refetch} />
      ) : !data.length ? (
        <EmptyState icon="📋" title="No donation requests" message="Offer blood or an organ directly to a registered hospital." action={<Link to="/donor/donate" className="btn-primary">Generate Donation Request</Link>} />
      ) : (
        <div className="grid gap-4">{data.map((d) => <DonationRequestCard key={d._id} donation={d} viewer="donor" />)}</div>
      )}
    </>
  );
}

/** Donor history: emergencies they accepted + donation requests sent to hospitals. */
export default function MyDonations() {
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") === "donations" ? "donations" : "emergencies";

  return (
    <>
      <PageHeader title="My Donations" subtitle="Your accepted emergencies and donation requests to hospitals." />
      <div className="mb-6 inline-flex rounded-2xl bg-white p-1 ring-1 ring-slate-200">
        {[
          { id: "emergencies", label: "Accepted Emergencies", icon: "fa-truck-medical" },
          { id: "donations", label: "Hospital Requests", icon: "fa-hospital" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setParams({ tab: t.id })}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${tab === t.id ? "bg-navy text-white" : "text-slate-600 hover:text-navy"}`}
          >
            <i className={`fa-solid ${t.icon} mr-2`} />{t.label}
          </button>
        ))}
      </div>
      {tab === "emergencies" ? <AcceptedEmergencies /> : <HospitalDonations />}
    </>
  );
}
