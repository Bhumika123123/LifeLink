import Notification from "../models/Notification.js";

/**
 * Creates one notification per user id. Failures are logged, never thrown,
 * so a notification problem can't break the main workflow (e.g. accepting a request).
 */
export default async function notify(userIds, { title, message, type = "info", link = "" }) {
  const ids = [...new Set((Array.isArray(userIds) ? userIds : [userIds]).filter(Boolean).map(String))];
  if (ids.length === 0) return;

  try {
    await Notification.insertMany(ids.map((user) => ({ user, title, message, type, link })));
  } catch (error) {
    console.error("Notification error:", error.message);
  }
}
