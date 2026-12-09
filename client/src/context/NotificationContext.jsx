import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { notificationApi } from "../api/services";
import { useAuth } from "./AuthContext";

/**
 * NotificationContext - the bell icon, the Notifications page and the
 * sidebar badge all share this one state instead of prop drilling it.
 * Polls the API every 20 seconds while a user is logged in.
 */
const NotificationContext = createContext(null);
const POLL_MS = 20000;

export function NotificationProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const data = await notificationApi.list();
      setNotifications(data.notifications);
      setUnreadCount(data.unreadCount);
    } catch {
      /* silent - the bell simply keeps its last value */
    }
  }, []);

  // Re-runs whenever login state changes (dependency array = [isAuthenticated, refresh]).
  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadCount(0);
      return undefined;
    }
    setLoading(true);
    refresh().finally(() => setLoading(false));
    const timer = setInterval(refresh, POLL_MS);
    return () => clearInterval(timer); // cleanup when the user logs out / component unmounts
  }, [isAuthenticated, refresh]);

  const markRead = useCallback(async (id) => {
    setNotifications((list) => list.map((n) => (n._id === id ? { ...n, read: true } : n)));
    setUnreadCount((c) => Math.max(0, c - 1));
    await notificationApi.markRead(id).catch(() => {});
  }, []);

  const markAllRead = useCallback(async () => {
    setNotifications((list) => list.map((n) => ({ ...n, read: true })));
    setUnreadCount(0);
    await notificationApi.markAllRead().catch(() => {});
  }, []);

  const value = useMemo(
    () => ({ notifications, unreadCount, loading, refresh, markRead, markAllRead }),
    [notifications, unreadCount, loading, refresh, markRead, markAllRead]
  );

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useNotifications = () => useContext(NotificationContext);
