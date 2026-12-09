import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useNotifications } from "../../context/NotificationContext";
import { timeAgo } from "../../utils/format";

const ICONS = {
  emergency: "fa-truck-medical text-brand-500",
  match: "fa-handshake text-sky-600",
  accepted: "fa-heart text-brand-500",
  rejected: "fa-circle-xmark text-slate-500",
  completed: "fa-circle-check text-emerald-600",
  info: "fa-circle-info text-slate-500",
};

/** Bell with unread badge + dropdown. Reads everything from NotificationContext (no props needed). */
export default function NotificationBell({ allLink }) {
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  // Close when clicking outside the dropdown.
  useEffect(() => {
    const onClick = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const openNotification = (n) => {
    if (!n.read) markRead(n._id);
    setOpen(false);
    if (n.link) navigate(n.link);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative grid h-11 w-11 place-items-center rounded-full bg-white text-navy ring-1 ring-brand-100 transition hover:bg-brand-50"
        aria-label={`Notifications (${unreadCount} unread)`}
      >
        <i className="fa-solid fa-bell" />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-3 w-[min(22rem,calc(100vw-2rem))] animate-fade-up overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-100">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <p className="font-semibold text-navy">Notifications</p>
            {unreadCount > 0 && (
              <button onClick={markAllRead} className="text-xs font-semibold text-brand-500 hover:underline">Mark all read</button>
            )}
          </div>
          <ul className="thin-scroll max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <li className="px-4 py-10 text-center text-sm text-slate-400">No new notifications.</li>
            ) : (
              notifications.slice(0, 8).map((n) => (
                <li key={n._id}>
                  <button onClick={() => openNotification(n)} className={`flex w-full gap-3 px-4 py-3 text-left transition hover:bg-brand-50/60 ${n.read ? "" : "bg-brand-50/40"}`}>
                    <i className={`fa-solid ${ICONS[n.type] || ICONS.info} mt-1`} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-navy">{n.title}</span>
                      <span className="line-clamp-2 block text-xs text-slate-500">{n.message}</span>
                      <span className="mt-1 block text-[11px] text-slate-400">{timeAgo(n.createdAt)}</span>
                    </span>
                    {!n.read && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-brand-500" />}
                  </button>
                </li>
              ))
            )}
          </ul>
          <button onClick={() => { setOpen(false); navigate(allLink); }} className="w-full border-t border-slate-100 py-3 text-sm font-semibold text-brand-500 hover:bg-brand-50">
            View all notifications
          </button>
        </div>
      )}
    </div>
  );
}
