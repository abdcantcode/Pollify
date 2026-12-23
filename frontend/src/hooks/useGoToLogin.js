import { useAuth } from "../auth.jsx";

// marking the user as logged out makes ProtectedRoute send them to login
export function useGoToLogin() {
  const { setLoggedIn } = useAuth();
  return () => setLoggedIn(false);
}
