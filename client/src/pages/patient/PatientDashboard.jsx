import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import StatCard from "../../components/ui/StatCard";
import Card from "../../components/ui/Card";
import Loader from "../../components/ui/Loader";
import ErrorMessage from "../../components/ui/ErrorMessage";
import EmptyState from "../../components/ui/EmptyState";
import Button from "../../components/ui/Button";
import EmergencyRequestForm from "../../components/requests/EmergencyRequestForm";
import EmergencyRequestList from "../../components/requests/EmergencyRequestList";
import useApi from "../../hooks/useApi";
import { emergencyApi } from "../../api/services";
import { useAuth } from "../../context/AuthContext";
import { useNotifications } from "../../context/NotificationContext";

/** Quick action tile - receives its click handler from the parent via props. */
function QuickAction({ icon, title, text, onClick }) {
  return (
    <button onClick={onClick} className="card flex items-center gap-4 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-card">
      <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-500"><i className={`fa-solid ${icon}`} /></span>
      <span>
        <span className="block text-sm font-semibold text-navy">{title}</span>
        <span className="block text-xs text-slate-500">{text}</span>
      </span>
    </button>
  );
}

export default function PatientDashboard() {
  const { user } = useAuth();
  const { refresh: refreshNotifications } = useNotifications();
  const navigate = useNavigate();
  const [showForm, setShowForm] = useState(false); // the inline "raise request" form from the original dashboard
  const { data: requests, loading, error, refetch } = useApi(() => emergencyApi.mine(), []);

  const list = requests || [];
  const stats = {
    active: list.filter((r) => ["Pending", "Accepted"].includes(r.status)).length,
    pending: list.filter((r) => r.status === "Pending").length,
    donors: list.filter((r) => r.acceptedDonor).length,
    completed: list.filter((r) => r.status === "Completed").length,
  };

  const openForm = () => {
    setShowForm(true);
    setTimeout(() => document.getElementById("raise-request")?.scrollIntoView({ behavior: "smooth" }), 50);
  };

  const handleCreated = () => {
    setShowForm(false);
    refetch(); // re-load the list so the new request appears
    refreshNotifications();
  };

  return (
    <div className="space-y-8">
      {/* Welcome card */}
      <section className="relative overflow-hidden rounded-3xl bg-blush p-7 sm:p-9">
        <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/50" />
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="section-eyebrow">Patient Dashboard</p>
            <h1 className="mt-2 text-3xl font-bold">Welcome back, {user.name.split(" ")[0]}! ❤️</h1>
            <p className="mt-2 max-w-lg text-slate-600">Find help quickly and manage your blood or organ donation requests from one place.</p>
          </div>
          <Button onClick={openForm} className="px-6 py-3.5 text-base" icon="fa-truck-medical">Raise Emergency Request</Button>
        </div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon="fa-truck-medical" label="Active Requests" value={loading ? "…" : stats.active} />
        <StatCard icon="fa-hourglass-half" label="Pending" value={loading ? "…" : stats.pending} tone="amber" />
        <StatCard icon="fa-hand-holding-heart" label="Donors Accepted" value={loading ? "…" : stats.donors} tone="blue" />
        <StatCard icon="fa-circle-check" label="Completed" value={loading ? "…" : stats.completed} tone="green" />
      </section>

      {/* Inline request form - only rendered when showForm is true */}
      {showForm && (
        <Card id="raise-request" className="scroll-mt-24 p-6 sm:p-8">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">🚨 Raise Emergency Request</h2>
              <p className="text-sm text-slate-500">Compatible donors and the hospital are notified as soon as you submit.</p>
            </div>
          </div>
          <EmergencyRequestForm onCreated={handleCreated} onCancel={() => setShowForm(false)} />
        </Card>
      )}

      <section className="grid gap-4 sm:grid-cols-3">
        <QuickAction icon="fa-plus" title="New request" text="Blood or organ emergency" onClick={openForm} />
        <QuickAction icon="fa-user-pen" title="My profile" text="Update details & photo" onClick={() => navigate("/patient/profile")} />
        <QuickAction icon="fa-clock-rotate-left" title="Request history" text="Track every request" onClick={() => navigate("/patient/requests")} />
      </section>

      {/* Recent requests: loading / error / empty / list */}
      <section>
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="text-xl font-bold">My Recent Requests</h2>
            <p className="text-sm text-slate-500">Track your emergency blood and organ requests.</p>
          </div>
          <Link to="/patient/requests" className="text-sm font-semibold text-brand-500 hover:underline">View All</Link>
        </div>

        {loading ? (
          <Loader label="Loading your requests..." />
        ) : error ? (
          <ErrorMessage message={error} onRetry={refetch} />
        ) : list.length === 0 ? (
          <EmptyState
            title="No Emergency Requests"
            message="You haven't raised any blood or organ emergency requests yet."
            action={<Button onClick={openForm}>Raise Your First Request</Button>}
          />
        ) : (
          <EmergencyRequestList requests={list.slice(0, 3)} linkBase="/patient/requests" />
        )}
      </section>
    </div>
  );
}
