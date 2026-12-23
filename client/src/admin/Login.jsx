import { useState } from "react";
import { doLogin } from "./adminApi.js";

export default function Login({ onDone }) {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    setError("");
    setBusy(true);
    try {
      await doLogin(username, password);
      onDone();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-sm space-y-4 p-5 pt-16">
      <h1 className="text-2xl font-bold">Admin login</h1>
      <input
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        placeholder="Username"
        autoCapitalize="none"
        className="w-full rounded-xl bg-slate-800 p-4 outline-none ring-1 ring-slate-700 focus:ring-emerald-500"
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
        className="w-full rounded-xl bg-slate-800 p-4 outline-none ring-1 ring-slate-700 focus:ring-emerald-500"
      />
      {error && <p className="text-sm text-red-400">{error}</p>}
      <button
        onClick={submit}
        disabled={busy}
        className="w-full rounded-xl bg-emerald-500 p-4 font-semibold text-slate-900 disabled:opacity-50"
      >
        {busy ? "Logging in..." : "Log in"}
      </button>
    </div>
  );
}
