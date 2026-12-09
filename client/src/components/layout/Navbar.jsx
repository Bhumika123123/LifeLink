import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import Logo from "./Logo";
import { useAuth } from "../../context/AuthContext";
import { ROLE_META } from "../../utils/constants";

const LINKS = [
  { href: "/#home", label: "Home" },
  { href: "/#about", label: "About" },
  { href: "/#how", label: "How It Works" },
];

/** Public site navbar (navy, like the original home page). Collapses into a menu on mobile. */
export default function Navbar() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  // Close the mobile menu whenever the route changes.
  useEffect(() => setOpen(false), [location.pathname, location.hash]);

  return (
    <header className="sticky top-0 z-50 border-b border-brand-700/40 bg-navy/95 backdrop-blur">
      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">
        <Logo light />

        <div className="hidden items-center gap-8 md:flex">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="text-sm font-medium text-white/80 transition hover:text-white">
              {l.label}
            </a>
          ))}
          {user ? (
            <Link to={ROLE_META[user.role].home} className="btn-primary">
              <i className="fa-solid fa-gauge-high" /> My Dashboard
            </Link>
          ) : (
            <div className="flex items-center gap-3">
              <NavLink to="/login" className="text-sm font-semibold text-white hover:text-brand-200">Login</NavLink>
              <Link to="/register" className="btn-primary">❤️ Sign Up</Link>
            </div>
          )}
        </div>

        <button className="grid h-10 w-10 place-items-center rounded-lg text-white md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">
          <i className={`fa-solid ${open ? "fa-xmark" : "fa-bars"} text-xl`} />
        </button>
      </nav>

      {/* Mobile menu - conditional rendering */}
      {open && (
        <div className="space-y-1 border-t border-white/10 px-5 pb-5 pt-2 md:hidden">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="block rounded-lg px-3 py-2.5 text-white/90 hover:bg-white/10">{l.label}</a>
          ))}
          {user ? (
            <Link to={ROLE_META[user.role].home} className="btn-primary mt-2 w-full">My Dashboard</Link>
          ) : (
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Link to="/login" className="btn border border-white/30 text-white">Login</Link>
              <Link to="/register" className="btn-primary">Sign Up</Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
