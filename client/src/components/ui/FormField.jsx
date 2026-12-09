/**
 * Controlled form inputs. The parent owns the value in state and passes
 * `value` + `onChange` down as props - React is the single source of truth.
 */
function Field({ label, name, error, required, hint, children }) {
  return (
    <div>
      {label && (
        <label htmlFor={name} className="label">
          {label} {required && <span className="text-brand-500">*</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="mt-1 text-xs font-medium text-red-600">
          <i className="fa-solid fa-circle-exclamation mr-1" />
          {error}
        </p>
      ) : (
        hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>
      )}
    </div>
  );
}

export function Input({ label, name, error, required, hint, icon, className = "", ...props }) {
  return (
    <Field label={label} name={name} error={error} required={required} hint={hint}>
      <div className="relative">
        {icon && <i className={`fa-solid ${icon} pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-slate-400`} />}
        <input id={name} name={name} className={`input ${icon ? "pl-10" : ""} ${error ? "input-error" : ""} ${className}`} aria-invalid={Boolean(error)} {...props} />
      </div>
    </Field>
  );
}

export function Select({ label, name, error, required, hint, options = [], placeholder = "Select an option", className = "", ...props }) {
  return (
    <Field label={label} name={name} error={error} required={required} hint={hint}>
      <select id={name} name={name} className={`input ${error ? "input-error" : ""} ${className}`} aria-invalid={Boolean(error)} {...props}>
        <option value="">{placeholder}</option>
        {options.map((opt) => {
          const { value, label: text } = typeof opt === "string" ? { value: opt, label: opt } : opt;
          return (
            <option key={value} value={value}>
              {text}
            </option>
          );
        })}
      </select>
    </Field>
  );
}

export function TextArea({ label, name, error, required, hint, className = "", ...props }) {
  return (
    <Field label={label} name={name} error={error} required={required} hint={hint}>
      <textarea id={name} name={name} rows={4} className={`input resize-y ${error ? "input-error" : ""} ${className}`} aria-invalid={Boolean(error)} {...props} />
    </Field>
  );
}
