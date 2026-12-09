import { Link } from "react-router-dom";

/** LifeLink logo - the tilted heart drop from the original navbar. */
export default function Logo({ to = "/", light = false, tagline = "Donate. Help. Save Lives." }) {
  return (
    <Link to={to} className="flex items-center gap-3">
      <span className="logo-drop grid h-11 w-11 place-items-center bg-brand-500 text-white shadow-lg shadow-brand-500/30">
        <i className="fa-solid fa-heart text-lg" />
      </span>
      <span className="leading-tight">
        <span className="block font-display text-2xl font-extrabold text-brand-500">LifeLink</span>
        {tagline && <span className={`block text-[11px] ${light ? "text-white/80" : "text-slate-500"}`}>{tagline}</span>}
      </span>
    </Link>
  );
}
