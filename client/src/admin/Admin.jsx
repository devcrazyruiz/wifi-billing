import { useEffect, useState } from "react";
import { getToken, clearToken } from "./adminApi.js";
import Login from "./Login.jsx";
import Dashboard from "./Dashboard.jsx";

export default function Admin() {
  const [loggedIn, setLoggedIn] = useState(!!getToken());

  useEffect(() => {
    const out = () => setLoggedIn(false);
    window.addEventListener("admin-logout", out);
    return () => window.removeEventListener("admin-logout", out);
  }, []);

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      {loggedIn ? (
        <Dashboard
          onLogout={() => {
            clearToken();
            setLoggedIn(false);
          }}
        />
      ) : (
        <Login onDone={() => setLoggedIn(true)} />
      )}
    </div>
  );
}
