import { Link } from "react-router-dom";
import NotificationBell from "./NotificationBell";
import Avatar from "../ui/Avatar";
import { useAuth } from "../../context/AuthContext";
import { getGreeting } from "../../utils/format";
import { ROLE_META } from "../../utils/constants";

/** Top bar of every dashboard: time-based greeting, bell and avatar (all read from Context). */
export default function Topbar({ onMenu }) {
  const { user } = useAuth();
  const base = ROLE_META[user.role].home;

  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-brand-100/60 bg-white/85 px-4 py-3 backdrop-blur sm:px-8">
      <button onClick={onMenu} className="grid h-10 w-10 place-items-center rounded-xl text-navy hover:bg-brand-50 lg:hidden" aria-label="Open menu">
        <i className="fa-solid fa-bars text-lg" />
      </button>
      <div className="min-w-0 flex-1">
        <p className="truncate font-display text-base font-semibold text-navy sm:text-lg">
          {getGreeting()}, {user.name.split(" ")[0]} 👋
        </p>
        <p className="hidden text-xs text-slate-500 sm:block">{new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</p>
      </div>
      <NotificationBell allLink={`${base}/notifications`} />
      <Link to={`${base}/profile`} aria-label="My profile">
        <Avatar name={user.name} src={user.avatar} />
      </Link>
    </header>
  );
}
