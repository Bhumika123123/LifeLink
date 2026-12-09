/** Loading state - a beating heart, in keeping with the LifeLink theme. */
export default function Loader({ label = "Loading...", fullScreen = false }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 text-slate-500 ${fullScreen ? "min-h-screen bg-blush" : "py-16"}`}>
      <span className="grid h-14 w-14 animate-heartbeat place-items-center rounded-full bg-brand-500 text-2xl text-white shadow-lg shadow-brand-500/30">
        <i className="fa-solid fa-heart" />
      </span>
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}

export function Skeleton({ className = "" }) {
  return <div className={`animate-pulse rounded-xl bg-brand-50 ${className}`} />;
}
