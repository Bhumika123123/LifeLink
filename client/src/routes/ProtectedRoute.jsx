import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Loader from "../components/ui/Loader";
import { ROLE_META } from "../utils/constants";

/**
 * Protected route + role-based navigation.
 *  - not logged in        -> /login (remembering where they wanted to go)
 *  - logged in, wrong role -> their own dashboard
 *  - otherwise            -> render the nested routes
 */
export default function ProtectedRoute({ roles }) {
  const { user, initializing } = useAuth();
  const location = useLocation();

  if (initializing) return <Loader fullScreen label="Checking your session..." />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to={ROLE_META[user.role].home} replace />;

  return <Outlet />;
}

/** Login / register pages: already-logged-in users go straight to their dashboard. */
export function GuestRoute() {
  const { user, initializing } = useAuth();
  if (initializing) return <Loader fullScreen />;
  return user ? <Navigate to={ROLE_META[user.role].home} replace /> : <Outlet />;
}

/** /dashboard -> /patient, /donor or /hospital depending on the role in the JWT user. */
export function RoleRedirect() {
  const { user, initializing } = useAuth();
  if (initializing) return <Loader fullScreen />;
  return <Navigate to={user ? ROLE_META[user.role].home : "/login"} replace />;
}
