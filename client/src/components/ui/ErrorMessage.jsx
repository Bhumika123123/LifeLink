/** Error state with an optional "Try again" button that re-runs the API call. */
export default function ErrorMessage({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="flex flex-col items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5 text-red-800 sm:flex-row sm:items-center">
      <i className="fa-solid fa-triangle-exclamation text-xl" />
      <p className="flex-1 text-sm font-medium">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="btn border border-red-300 bg-white px-4 py-2 text-red-700 hover:bg-red-100">
          <i className="fa-solid fa-rotate-right" /> Try again
        </button>
      )}
    </div>
  );
}
