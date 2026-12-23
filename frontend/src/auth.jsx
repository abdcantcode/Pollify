import { createContext, useContext, useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { request } from "./api.js";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [loggedIn, setLoggedIn] = useState(null); // null = still checking

  useEffect(() => {
    // the cookie is httpOnly, so ask the backend with a protected request
    request("/polls/my")
      .then(() => setLoggedIn(true))
      .catch(() => setLoggedIn(false));
  }, []);

  return <AuthContext.Provider value={{ loggedIn, setLoggedIn }}>{children}</AuthContext.Provider>;
}

// pages that need a login
export function ProtectedRoute() {
  const { loggedIn } = useAuth();
  const location = useLocation();

  if (loggedIn === null) return <p className="muted">Loading...</p>;
  if (!loggedIn) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

// login and register, only for logged out users
export function GuestRoute() {
  const { loggedIn } = useAuth();
  const location = useLocation();

  if (loggedIn === null) return <p className="muted">Loading...</p>;
  if (loggedIn) return <Navigate to={location.state?.from || "/polls/my"} replace />;
  return <Outlet />;
}
