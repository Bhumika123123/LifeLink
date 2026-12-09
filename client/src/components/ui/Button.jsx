/**
 * Reusable button. `variant` picks one of the .btn-* classes from index.css.
 * Shows a spinner while `loading` is true (used by every form submit).
 */
export default function Button({ variant = "primary", loading = false, icon, children, className = "", ...props }) {
  return (
    <button className={`btn-${variant} ${className}`} disabled={loading || props.disabled} {...props}>
      {loading ? <i className="fa-solid fa-spinner fa-spin" /> : icon && <i className={`fa-solid ${icon}`} />}
      {children}
    </button>
  );
}
