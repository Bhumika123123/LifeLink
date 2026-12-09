import EmergencyRequestCard from "./EmergencyRequestCard";

/**
 * Renders a list of requests with keys.
 * PROP DRILLING (list example): MyRequests -> EmergencyRequestList -> EmergencyRequestCard.
 * `renderActions` and `linkBase` are passed through this component untouched.
 */
export default function EmergencyRequestList({ requests, linkBase, renderActions, showPatient, renderHighlight }) {
  return (
    <div className="grid gap-4">
      {requests.map((r) => (
        <EmergencyRequestCard
          key={r._id} // stable key from MongoDB, so React can track each card between renders
          request={r}
          to={linkBase ? `${linkBase}/${r._id}` : undefined}
          actions={renderActions?.(r)}
          showPatient={showPatient}
          highlight={renderHighlight?.(r)}
        />
      ))}
    </div>
  );
}
