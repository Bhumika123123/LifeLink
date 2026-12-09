import { ROLE_META } from "../../utils/constants";

/**
 * Donor / Patient / Hospital picker from the original login card.
 * Controlled component: `value` comes from the parent's state, `onChange` updates it.
 */
export default function RoleSelector({ value, onChange, roles = ["donor", "patient", "hospital"] }) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {roles.map((role) => {
        const active = value === role;
        return (
          <button
            key={role}
            type="button"
            onClick={() => onChange(role)}
            aria-pressed={active}
            className={`flex flex-col items-center gap-1.5 rounded-xl border-2 px-2 py-3 text-sm font-semibold transition ${
              active ? "border-brand-500 bg-brand-50 text-brand-600 shadow-md shadow-brand-500/10" : "border-slate-200 text-slate-500 hover:border-brand-300"
            }`}
          >
            <i className={`fa-solid ${ROLE_META[role].icon} text-lg`} />
            {ROLE_META[role].label}
          </button>
        );
      })}
    </div>
  );
}
