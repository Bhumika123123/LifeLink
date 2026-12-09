import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authApi } from "../api/services";
import { TOKEN_KEY } from "../api/axios";

/**
 * AuthContext - global state for the logged-in user.
 * Any component can call useAuth() instead of receiving `user` through props.
 *
 * JWT flow:
 *   login/register -> server returns { token, user }
 *   token saved in localStorage -> Axios interceptor sends it on every request
 *   page reload -> GET /api/auth/me restores the user from the token
 */
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [initializing, setInitializing] = useState(true); // true while we check a saved token

  const saveSession = useCallback(({ token: newToken, user: newUser }) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    setToken(newToken);
    setUser(newUser);
    return newUser;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  // Runs once on mount (empty dependency array): restore the session from a saved token.
  useEffect(() => {
    let cancelled = false;
    if (!token) {
      setInitializing(false);
      return;
    }
    authApi
      .me()
      .then(({ user: me }) => !cancelled && setUser(me))
      .catch(() => !cancelled && logout())
      .finally(() => !cancelled && setInitializing(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The Axios interceptor fires this event on a 401 -> log out everywhere.
  useEffect(() => {
    window.addEventListener("lifelink:unauthorized", logout);
    return () => window.removeEventListener("lifelink:unauthorized", logout);
  }, [logout]);

  const login = useCallback(async (credentials) => saveSession(await authApi.login(credentials)), [saveSession]);
  const register = useCallback(async (data) => saveSession(await authApi.register(data)), [saveSession]);
  const registerHospital = useCallback(async (data) => saveSession(await authApi.registerHospital(data)), [saveSession]);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(user),
      initializing,
      login,
      register,
      registerHospital,
      logout,
      setUser, // used after profile / avatar updates
    }),
    [user, token, initializing, login, register, registerHospital, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
