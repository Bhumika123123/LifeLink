/** Accept / Reject buttons for a donor request (or the final result once decided). */
export default function DecisionButtons({ donation, onDecide, busy }) {
  if (donation.status !== "Pending") {
    return (
      <span className={`text-sm font-semibold ${donation.status === "Accepted" ? "text-emerald-600" : "text-red-600"}`}>
        <i className={`fa-solid ${donation.status === "Accepted" ? "fa-circle-check" : "fa-circle-xmark"} mr-1`} />
        {donation.status}
      </span>
    );
  }
  return (
    <>
      <button className="btn-danger px-4 py-2" disabled={busy} onClick={() => onDecide(donation._id, "Rejected")}>Reject</button>
      <button className="btn-success px-4 py-2" disabled={busy} onClick={() => onDecide(donation._id, "Accepted")}>
        {busy ? <i className="fa-solid fa-spinner fa-spin" /> : <i className="fa-solid fa-check" />} Accept
      </button>
    </>
  );
}
