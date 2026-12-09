import { NavLink } from "react-router-dom";
import Logo from "./Logo";
import Avatar from "../ui/Avatar";
import { NAV_LINKS, ROLE_META } from "../../utils/constants";
import { useNotifications } from "../../context/NotificationContext";

/**
 * PROP DRILLING DEMO (step 2 of 3):
 * DashboardLayout passes `user` -> Sidebar -> SidebarUserCard -> Avatar.
 * Sidebar doesn't use `user` itself except to forward it, which is exactly
 * the problem Context solves. Compare with the unread badge below, which
 * reads NotificationContext directly with no props at all.
 */
function SidebarUserCard({ user }) {
  // step 3 of 3: the drilled prop finally reaches the component that needs it
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-white/70 p-3 ring-1 ring-brand-100">
      <Avatar name={user.name} src={user.avatar} />
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-navy">{user.name}</p>
        <p className="text-xs text-slate-500">{ROLE_META[user.role].label} Account</p>
      </div>
    </div>
  );
}

export default function Sidebar({ user, open, onClose, onLogout }) {
  const { unreadCount } = useNotifications();
  const links = NAV_LINKS[user.role];

  return (
    <>
      {/* Mobile backdrop */}
      {open && <div className="fixed inset-0 z-40 bg-navy/40 backdrop-blur-sm lg:hidden" onClick={onClose} />}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col gap-6 bg-blush p-5 shadow-xl transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:shadow-none ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between">
          <Logo to={ROLE_META[user.role].home} tagline={null} />
          <button className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/60 lg:hidden" onClick={onClose} aria-label="Close menu">
            <i className="fa-solid fa-xmark" />
          </button>
        </div>

        <SidebarUserCard user={user} />

        <nav className="flex flex-1 flex-col gap-1">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  isActive ? "bg-white text-brand-500 shadow-soft" : "text-navy/80 hover:bg-white/60 hover:text-navy"
                }`
              }
            >
              <i className={`fa-solid ${link.icon} w-5 text-center`} />
              <span className="flex-1">{link.label}</span>
              {link.badge && unreadCount > 0 && (
                <span className="rounded-full bg-brand-500 px-2 py-0.5 text-[10px] font-bold text-white">{unreadCount}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <button onClick={onLogout} className="btn w-full bg-brand-500 text-white hover:bg-brand-700">
          <i className="fa-solid fa-right-from-bracket" /> Logout
        </button>
      </aside>
    </>
  );
}
