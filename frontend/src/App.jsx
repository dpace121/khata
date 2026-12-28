import { useEffect, useState } from "react";
import { api, clearToken, getToken, setToken, setUnauthorizedHandler } from "./lib/api";
import AuthScreen from "./components/AuthScreen";
import Dashboard from "./components/Dashboard";

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(Boolean(getToken()));

  const logout = () => {
    clearToken();
    setUser(null);
  };

  useEffect(() => {
    setUnauthorizedHandler(logout);
    if (!getToken()) return;
    api
      .me()
      .then(setUser)
      .catch(logout)
      .finally(() => setChecking(false));
  }, []);

  const handleAuth = async (token) => {
    setToken(token);
    setUser(await api.me());
  };

  if (checking) {
    return <p className="p-8 text-muted">Opening your khata…</p>;
  }

  return user ? <Dashboard user={user} onLogout={logout} /> : <AuthScreen onAuth={handleAuth} />;
}
