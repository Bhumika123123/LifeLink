import { useNavigate } from "react-router-dom";
import PageHeader from "../../components/ui/PageHeader";
import Card from "../../components/ui/Card";
import Loader from "../../components/ui/Loader";
import EmptyState from "../../components/ui/EmptyState";
import { useNotifications } from "../../context/NotificationContext";
import { formatDateTime, timeAgo } from "../../utils/format";

const ICONS = {
  emergency: ["fa-truck-medical", "bg-brand-50 text-brand-500"],
  match: ["fa-handshake", "bg-sky-50 text-sky-600"],
  accepted: ["fa-heart", "bg-brand-50 text-brand-500"],
  rejected: ["fa-circle-xmark", "bg-slate-100 text-slate-500"],
  completed: ["fa-circle-check", "bg-emerald-50 text-emerald-600"],
  info: ["fa-circle-info", "bg-slate-100 text-slate-500"],
};

/** Full notifications list - same data as the bell, shared through NotificationContext. */
export default function Notifications() {
  const { notifications, unreadCount, loading, markRead, markAllRead, refresh } = useNotifications();
  const navigate = useNavigate();

  return (
    <>
      <PageHeader
        title="Notifications"
        subtitle={unreadCount ? `You have ${unreadCount} unread notification${unreadCount > 1 ? "s" : ""}.` : "You're all caught up."}
        actions={
          <>
            <button onClick={refresh} className="btn-ghost"><i className="fa-solid fa-rotate-right" /> Refresh</button>
            {unreadCount > 0 && <button onClick={markAllRead} className="btn-outline">Mark all read</button>}
          </>
        }
      />
      {loading && notifications.length === 0 ? (
        <Loader />
      ) : notifications.length === 0 ? (
        <EmptyState icon="🔔" title="No notifications yet" message="Emergency alerts, donor matches and status updates will appear here." />
      ) : (
        <Card className="divide-y divide-slate-100 overflow-hidden">
          {notifications.map((n) => {
            const [icon, tone] = ICONS[n.type] || ICONS.info;
            return (
              <button
                key={n._id}
                onClick={() => { if (!n.read) markRead(n._id); if (n.link) navigate(n.link); }}
                className={`flex w-full items-start gap-4 px-5 py-4 text-left transition hover:bg-brand-50/50 ${n.read ? "" : "bg-brand-50/30"}`}
              >
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${tone}`}><i className={`fa-solid ${icon}`} /></span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="font-semibold text-navy">{n.title}</span>
                    {!n.read && <span className="h-2 w-2 rounded-full bg-brand-500" />}
                  </span>
                  <span className="mt-0.5 block text-sm text-slate-600">{n.message}</span>
                  <span className="mt-1 block text-xs text-slate-400" title={formatDateTime(n.createdAt)}>{timeAgo(n.createdAt)}</span>
                </span>
                {n.link && <i className="fa-solid fa-chevron-right mt-4 text-xs text-slate-300" />}
              </button>
            );
          })}
        </Card>
      )}
    </>
  );
}
