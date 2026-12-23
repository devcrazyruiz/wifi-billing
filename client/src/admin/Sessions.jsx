import { useEffect, useState } from "react";
import { adminFetch } from "./adminApi.js";

const left = (d) => {
  const m = Math.max(0, Math.round((new Date(d) - Date.now()) / 60000));
  return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m left` : `${m}m left`;
};

export default function Sessions() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminFetch("/api/admin/sessions").then(setRows).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="text-red-400">{error}</p>;
  if (!rows) return <p className="text-slate-400">Loading...</p>;
  if (rows.length === 0) return <p className="text-slate-400">No active sessions.</p>;

  return (
    <div className="space-y-2">
      {rows.map((s) => (
        <div key={s._id} className="rounded-xl bg-slate-800 p-3">
          <div className="flex justify-between">
            <p className="font-mono text-sm">{s.macAddress}</p>
            <p className="text-sm text-emerald-400">{left(s.expiresAt)}</p>
          </div>
          <p className="text-sm text-slate-400">
            {s.package?.name || "Package"} - {s.phone}
          </p>
        </div>
      ))}
    </div>
  );
}
