import { useNavigate } from "react-router-dom";
import Card from "../../components/ui/Card";
import PageHeader from "../../components/ui/PageHeader";
import EmergencyRequestForm from "../../components/requests/EmergencyRequestForm";
import { useNotifications } from "../../context/NotificationContext";

/** Full-page version of the emergency form (was emergency-request.html). */
export default function NewEmergency() {
  const navigate = useNavigate();
  const { refresh } = useNotifications();

  return (
    <>
      <PageHeader title="Emergency Request" subtitle="Request blood or an organ - matching donors are alerted instantly." />
      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <Card className="p-6 sm:p-8">
          <EmergencyRequestForm
            onCreated={(request) => {
              refresh();
              navigate(`/patient/requests/${request._id}`); // route parameter
            }}
            onCancel={() => navigate("/patient")}
          />
        </Card>
        <aside className="space-y-4">
          <Card className="bg-brand-50/60 p-5">
            <h3 className="font-semibold">🩸 How matching works</h3>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li><i className="fa-solid fa-check mr-2 text-brand-500" />Blood requests alert donors with a compatible group (e.g. O- can give to everyone).</li>
              <li><i className="fa-solid fa-check mr-2 text-brand-500" />Organ requests alert all available donors.</li>
              <li><i className="fa-solid fa-check mr-2 text-brand-500" />Registered hospitals get notified too.</li>
            </ul>
          </Card>
          <Card className="p-5">
            <h3 className="font-semibold">🚨 Critical emergency?</h3>
            <p className="mt-2 text-sm text-slate-600">Set priority to <strong>Critical</strong> so your request appears at the top of every donor's list. For life-threatening situations also call <strong>112</strong>.</p>
          </Card>
        </aside>
      </div>
    </>
  );
}
