import { useEffect, useState } from "react";
import { adminFetch } from "./adminApi.js";

const Card = ({ label, value, accent }) => (
  <div className="rounded-xl bg-slate-800 p-4">
    <p className="text-sm text-slate-400">{label}</p>
    <p className={`mt-1 text-2xl font-bold ${accent || ""}`}>{value}</p>
  </div>
);

export default function Overview() {
  const [s, setS] = useState(null);
  const [error, setError] = useState("");

  const load = () =>
    adminFetch("/api/admin/stats").then(setS).catch((e) => setError(e.message));

  useEffect(() => {
    load();
  }, []);

  if (error) return <p className="text-red-400">{error}</p>;
  if (!s) return <p className="text-slate-400">Loading...</p>;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <Card label="Revenue today" value={`KES ${s.revenueToday}`} accent="text-emerald-400" />
        <Card label="Payments today" value={s.paymentsToday} />
        <Card label="Total revenue" value={`KES ${s.revenueTotal}`} accent="text-emerald-400" />
        <Card label="Total payments" value={s.paymentsTotal} />
        <Card label="Active sessions" value={s.activeSessions} />
        <Card label="Pending payments" value={s.pendingPayments} />
      </div>
      <button onClick={load} className="w-full rounded-xl bg-slate-800 p-3 text-slate-300">
        Refresh
      </button>
    </div>
  );
}
