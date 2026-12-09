import { Link } from "react-router-dom";
import useApi from "../hooks/useApi";
import { hospitalApi } from "../api/services";
import { useAuth } from "../context/AuthContext";
import { ROLE_META } from "../utils/constants";

// Content from the original home.html, now rendered from arrays with .map()
const FEATURES = [
  { icon: "👤", title: "Easy Registration", text: "Donors can create an account and provide their donation and health information." },
  { icon: "🏥", title: "Hospital Connection", text: "Donation requests are sent straight to registered hospitals that require assistance." },
  { icon: "📋", title: "Donation Requests", text: "Patients raise emergencies; compatible donors are matched and notified instantly." },
  { icon: "❤️", title: "Save Lives", text: "Every successful connection between a donor and a recipient can make a difference." },
];

const STEPS = [
  { no: "01", title: "Register", text: "Create your LifeLink account as a donor, patient or hospital." },
  { no: "02", title: "Connect", text: "Raise an emergency, or find requests that match your blood group and city." },
  { no: "03", title: "Help Save a Life", text: "Work with the hospital and medical professionals to complete the donation." },
];

const ROLES = [
  { icon: "fa-user", title: "Donors", text: "See emergencies you are compatible with, accept them in one tap, or offer a donation to a hospital.", tone: "from-brand-500 to-brand-700" },
  { icon: "fa-user-injured", title: "Patients", text: "Raise blood or organ emergencies, track their status and get notified the moment a donor accepts.", tone: "from-navy to-navy-light" },
  { icon: "fa-hospital", title: "Hospitals", text: "Review donor requests, accept or reject them, and complete patient emergencies at your hospital.", tone: "from-rose-500 to-brand-600" },
];

function Stat({ value, label }) {
  return (
    <div className="text-center">
      <p className="font-display text-3xl font-extrabold text-white sm:text-4xl">{value}</p>
      <p className="mt-1 text-xs uppercase tracking-wider text-white/70 sm:text-sm">{label}</p>
    </div>
  );
}

export default function Home() {
  const { user } = useAuth();
  const { data: stats, loading } = useApi(() => hospitalApi.stats(), []);
  const show = (n) => (loading ? "…" : stats ? n.toLocaleString("en-IN") : "—");
  const primaryCta = user ? ROLE_META[user.role].home : "/register";

  return (
    <>
      {/* ================= HERO ================= */}
      <section id="home" className="relative overflow-hidden bg-blush">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-brand-200/60 blur-3xl" />
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
          <div className="animate-fade-up">
            <p className="section-eyebrow">Welcome to LifeLink</p>
            <h1 className="mt-4 font-display text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
              One Donation.<br />
              <span className="text-brand-500">One Hope.</span><br />
              One Life Saved.
            </h1>
            <p className="mt-6 max-w-xl text-lg text-slate-600">
              LifeLink connects generous donors with patients and hospitals who need life-saving blood, organs, and tissues.
              Together, we can make healthcare more connected and compassionate.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={primaryCta} className="btn-primary px-7 py-3.5 text-base">
                ❤️ {user ? "Go to Dashboard" : "Become a Donor"}
              </Link>
              <a href="#about" className="btn-outline px-7 py-3.5 text-base">Learn More</a>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div className="card relative z-10 p-8 text-center shadow-card">
              <div className="mx-auto grid h-24 w-24 animate-heartbeat place-items-center rounded-full bg-brand-gradient text-4xl text-white shadow-xl shadow-brand-500/30">
                <i className="fa-solid fa-heart" />
              </div>
              <h2 className="mt-6 text-2xl font-bold">Give the Gift of Life</h2>
              <p className="mt-2 text-slate-500">Your decision to donate can give someone another chance at life.</p>
              <p className="mt-4 font-semibold text-brand-500">Every donor matters. Every life matters.</p>
              <div className="mt-6 grid grid-cols-3 gap-2 text-xs">
                {["🩸 Blood", "🫀 Organs", "🧬 Tissue"].map((t) => (
                  <span key={t} className="rounded-full bg-brand-50 px-2 py-1.5 font-semibold text-brand-600">{t}</span>
                ))}
              </div>
            </div>
            <div className="absolute -bottom-12 -left-6 z-20 hidden items-center gap-3 rounded-2xl bg-white p-4 shadow-xl sm:flex">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-emerald-50 text-emerald-600"><i className="fa-solid fa-circle-check" /></span>
              <div>
                <p className="text-sm font-bold text-navy">{show(stats?.livesHelped ?? 0)} donations</p>
                <p className="text-xs text-slate-500">completed through LifeLink</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= LIVE STATS (from MongoDB) ================= */}
      <section className="bg-navy">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-5 py-10 sm:grid-cols-4 lg:px-8">
          <Stat value={show(stats?.donors ?? 0)} label="Registered donors" />
          <Stat value={show(stats?.hospitals ?? 0)} label="Hospitals connected" />
          <Stat value={show(stats?.activeEmergencies ?? 0)} label="Active emergencies" />
          <Stat value={show(stats?.todayEmergencies ?? 0)} label="Requests today" />
        </div>
      </section>

      {/* ================= ABOUT ================= */}
      <section id="about" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-20 lg:px-8">
        <div className="text-center">
          <p className="section-eyebrow">About LifeLink</p>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Connecting People. <span className="text-brand-500">Saving Lives.</span></h2>
        </div>
        <div className="mt-12 grid items-center gap-10 lg:grid-cols-2">
          <div className="space-y-4 text-slate-600">
            <h3 className="text-2xl font-bold">What is LifeLink?</h3>
            <p>LifeLink is a platform designed to make the donation process easier, more organized, and more accessible.</p>
            <p>Our platform brings together three important participants: <strong className="text-navy">Donors, Patients, and Hospitals.</strong></p>
            <p>Donors register their information and indicate what they are willing to donate. Hospitals and patients submit requests for the donations they need — and LifeLink connects people who are willing to help with those who need support.</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="card p-6 transition hover:-translate-y-1 hover:shadow-card">
              <div className="text-4xl">🩸</div>
              <h4 className="mt-3 text-lg font-bold">Blood Donation</h4>
              <p className="mt-1 text-sm text-slate-500">Help patients who require blood during emergencies and medical procedures.</p>
            </div>
            <div className="card p-6 transition hover:-translate-y-1 hover:shadow-card">
              <div className="text-4xl">🫀</div>
              <h4 className="mt-3 text-lg font-bold">Organ &amp; Tissue</h4>
              <p className="mt-1 text-sm text-slate-500">Support organ and tissue donation through appropriate medical channels.</p>
            </div>
          </div>
        </div>

        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {ROLES.map((r) => (
            <div key={r.title} className={`rounded-3xl bg-gradient-to-br ${r.tone} p-7 text-white shadow-card`}>
              <i className={`fa-solid ${r.icon} text-3xl opacity-90`} />
              <h4 className="mt-4 text-xl font-bold text-white">For {r.title}</h4>
              <p className="mt-2 text-sm text-white/85">{r.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ================= WHY ================= */}
      <section className="bg-brand-50/60">
        <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
          <div className="text-center">
            <p className="section-eyebrow">Why LifeLink?</p>
            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Making Donation <span className="text-brand-500">Simple &amp; Connected</span></h2>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f) => (
              <div key={f.title} className="card p-6 text-center transition hover:-translate-y-1 hover:shadow-card">
                <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brand-50 text-3xl">{f.icon}</div>
                <h3 className="mt-4 text-lg font-bold">{f.title}</h3>
                <p className="mt-2 text-sm text-slate-500">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= HOW IT WORKS ================= */}
      <section id="how" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-20 lg:px-8">
        <div className="text-center">
          <p className="section-eyebrow">How It Works</p>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Three Simple Steps</h2>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {STEPS.map((s) => (
            <div key={s.no} className="card relative overflow-hidden p-7">
              <span className="absolute -right-2 -top-4 font-display text-8xl font-extrabold text-brand-50">{s.no}</span>
              <span className="relative grid h-12 w-12 place-items-center rounded-xl bg-brand-500 font-display font-bold text-white">{s.no}</span>
              <h3 className="relative mt-5 text-xl font-bold">{s.title}</h3>
              <p className="relative mt-2 text-sm text-slate-500">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ================= CTA ================= */}
      <section className="px-5 pb-20 lg:px-8">
        <div className="mx-auto max-w-5xl overflow-hidden rounded-[2rem] bg-brand-gradient px-8 py-14 text-center text-white shadow-2xl shadow-brand-500/30">
          <div className="text-5xl">❤️</div>
          <h2 className="mt-4 text-3xl font-bold text-white sm:text-4xl">Ready to Make a Difference?</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/85">Join LifeLink today and become part of a community working together to give hope and save lives.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to={primaryCta} className="btn bg-white px-7 py-3.5 text-base text-brand-600 hover:bg-brand-50">{user ? "Open Dashboard" : "Sign Up Now ❤️"}</Link>
            {!user && <Link to="/register/hospital" className="btn border-2 border-white/60 px-7 py-3.5 text-base text-white hover:bg-white/10">Register a Hospital</Link>}
          </div>
        </div>
      </section>
    </>
  );
}
