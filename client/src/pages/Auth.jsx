/**
 * Global Authentication Context to manage user session, JWT token, and role-based access
 */

import { useNavigate } from "react-router-dom";
import SignupForm from "../components/auth/SignupForm";
import LoginForm from "../components/auth/LoginForm";
import Logo from "../components/layout/Logo";
import useApi from "../hooks/useApi";
import { hospitalApi } from "../api/services";

/**
 * Login + Sign-up flip card (from the original loginpage).
 * /register and /login both render <Auth />, only the `mode` prop changes.
 * Because the element type stays the same, React's Virtual DOM diff keeps the
 * same DOM node and just toggles the "is-flipped" class - so the CSS 3D flip animates.
 */
export default function Auth({ mode = "register" }) {
  const navigate = useNavigate();
  const flipped = mode === "login";
  const { data: stats } = useApi(() => hospitalApi.stats(), []);

  const statCards = [
    { icon: "fa-users", value: stats ? stats.donors.toLocaleString("en-IN") : "—", label: "Registered Donors" },
    { icon: "fa-hospital", value: stats ? stats.hospitals : "—", label: "Hospitals Connected" },
    { icon: "fa-bell", value: "Instant", label: "Emergency Alerts" },
    { icon: "fa-shield-heart", value: "Secure", label: "JWT-protected platform" },
  ];

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* LEFT - hero (hidden on small screens) */}
      <section className="relative hidden overflow-hidden bg-blush p-12 lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-200/50 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-brand-300/30 blur-3xl" />

        <Logo tagline="Smart Emergency Blood & Organ Donor Network" />

        <div className="relative">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-semibold text-brand-600 shadow-soft">
            <span className="h-2 w-2 animate-ping rounded-full bg-brand-500" />
            {stats ? `${stats.activeEmergencies} Active Emergency Requests` : "Live emergency requests"}
          </div>
          <h1 className="font-display text-5xl font-extrabold leading-tight xl:text-6xl">
            Save Lives,<br />
            <span className="text-brand-500">Be a Hero.</span>
          </h1>
          <p className="mt-5 max-w-md text-lg text-slate-600">
            LifeLink connects blood &amp; organ donors with patients during emergencies. Together we can save lives.
          </p>
        </div>

        <div className="relative grid grid-cols-2 gap-4">
          {statCards.map((s) => (
            <div key={s.label} className="flex items-center gap-3 rounded-2xl bg-white/75 p-4 shadow-soft backdrop-blur">
              <i className={`fa-solid ${s.icon} text-xl text-brand-500`} />
              <div>
                <p className="font-display text-lg font-bold text-navy">{s.value}</p>
                <p className="text-xs text-slate-500">{s.label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* RIGHT - flip card */}
      <section className="flex flex-col items-center justify-center bg-gradient-to-b from-white to-brand-50/50 px-4 py-10 sm:px-8">
        <div className="mb-8 lg:hidden"><Logo /></div>
        <div className="flip-scene w-full max-w-md">
          <div className={`flip-card grid ${flipped ? "is-flipped" : ""}`}>
            <div className={`flip-face card col-start-1 row-start-1 flex flex-col justify-center p-7 sm:p-9 ${flipped ? "pointer-events-none" : ""}`} aria-hidden={flipped}>
              <SignupForm onSwitch={() => navigate("/login")} />
            </div>
            <div className={`flip-face flip-back card col-start-1 row-start-1 flex flex-col justify-center p-7 sm:p-9 ${flipped ? "" : "pointer-events-none"}`} aria-hidden={!flipped}>
              <LoginForm onSwitch={() => navigate("/register")} />
            </div>
          </div>
        </div>
        <button onClick={() => navigate("/")} className="mt-6 text-sm text-slate-500 hover:text-brand-500">
          <i className="fa-solid fa-arrow-left mr-1" /> Back to home
        </button>
      </section>
    </div>
  );
}
