import { Link } from "react-router-dom";
import StatCard from "../../components/ui/StatCard";
import Card from "../../components/ui/Card";
import Loader from "../../components/ui/Loader";
import ErrorMessage from "../../components/ui/ErrorMessage";
import EmptyState from "../../components/ui/EmptyState";
import DonationRequestCard from "../../components/requests/DonationRequestCard";
import EmergencyRequestList from "../../components/requests/EmergencyRequestList";
import DecisionButtons from "./DecisionButtons";
import useDonationDecision from "./useDonationDecision";
import useApi from "../../hooks/useApi";
import { donationApi, emergencyApi } from "../../api/services";
import { useAuth } from "../../context/AuthContext";

/** Hospital overview: donor requests summary + active patient emergencies. */
export default function HospitalDashboard() {
  const { user } = useAuth();
  const hospital = user.hospital || {};
  const donations = useApi(() => donationApi.forHospital("Pending"), []);
  const emergencies = useApi(() => emergencyApi.forHospital("all"), []);
  const { decide, busyId } = useDonationDecision(donations.refetch);

  const summary = donations.data?.summary;
  const activeEmergencies = (emergencies.data || []).filter((r) => ["Pending", "Accepted"].includes(r.status));

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-3xl bg-navy p-7 text-white sm:p-9">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-5">
            <span className="grid h-16 w-16 place-items-center rounded-2xl bg-brand-500 text-3xl shadow-lg shadow-brand-500/40"><i className="fa-solid fa-hospital" /></span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-300">Registered Hospital</p>
              <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">{hospital.hospitalName || user.name}</h1>
              <p className="text-sm text-white/70"><i className="fa-solid fa-location-dot mr-1" />{hospital.address}{hospital.licenseNumber && ` · License ${hospital.licenseNumber}`}</p>
            </div>
          </div>
          <Link to="/hospital/donor-requests" className="btn bg-white text-navy hover:bg-brand-50">Review donor requests <i className="fa-solid fa-arrow-right" /></Link>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <StatCard icon="fa-inbox" label="Total donor requests" value={summary?.total ?? "…"} tone="navy" />
        <StatCard icon="fa-hourglass-half" label="Pending" value={summary?.pending ?? "…"} tone="amber" />
        <StatCard icon="fa-circle-check" label="Accepted" value={summary?.accepted ?? "…"} tone="green" />
        <StatCard icon="fa-circle-xmark" label="Rejected" value={summary?.rejected ?? "…"} />
        <StatCard icon="fa-truck-medical" label="Active emergencies" value={emergencies.loading ? "…" : activeEmergencies.length} tone="blue" />
      </section>

      <section className="grid gap-8 xl:grid-cols-2">
        <div>
          <div className="mb-4 flex items-end justify-between">
            <h2 className="text-xl font-bold">Pending donor requests</h2>
            <Link to="/hospital/donor-requests" className="text-sm font-semibold text-brand-500 hover:underline">View all</Link>
          </div>
          {donations.loading ? <Loader /> : donations.error ? <ErrorMessage message={donations.error} onRetry={donations.refetch} /> : donations.data.donations.length === 0 ? (
            <Card className="p-8 text-center text-sm text-slate-500"><div className="mb-2 text-3xl">📭</div>No pending donor requests.</Card>
          ) : (
            <div className="grid gap-4">
              {donations.data.donations.slice(0, 3).map((d) => (
                <DonationRequestCard key={d._id} donation={d} actions={<DecisionButtons donation={d} onDecide={decide} busy={busyId === d._id} />} />
              ))}
            </div>
          )}
        </div>

        <div>
          <div className="mb-4 flex items-end justify-between">
            <h2 className="text-xl font-bold">Patient emergencies here</h2>
            <Link to="/hospital/emergencies" className="text-sm font-semibold text-brand-500 hover:underline">View all</Link>
          </div>
          {emergencies.loading ? <Loader /> : emergencies.error ? <ErrorMessage message={emergencies.error} onRetry={emergencies.refetch} /> : activeEmergencies.length === 0 ? (
            <EmptyState icon="🏥" title="No active emergencies" message="Patients who choose your hospital will appear here." />
          ) : (
            <EmergencyRequestList requests={activeEmergencies.slice(0, 3)} linkBase="/hospital/emergencies" showPatient />
          )}
        </div>
      </section>
    </div>
  );
}
