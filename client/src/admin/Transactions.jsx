import { useEffect, useState } from "react";
import { adminFetch, when } from "./adminApi.js";

const color = {
  success: "text-emerald-400",
  pending: "text-amber-300",
  failed: "text-red-400",
};

export default function Transactions() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminFetch("/api/admin/transactions").then(setRows).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="text-red-400">{error}</p>;
  if (!rows) return <p className="text-slate-400">Loading...</p>;
  if (rows.length === 0) return <p className="text-slate-400">No payments yet.</p>;

  return (
    <div className="space-y-2">
      {rows.map((t) => (
        <div key={t._id} className="rounded-xl bg-slate-800 p-3">
          <div className="flex justify-between">
            <p className="font-semibold">KES {t.amount}</p>
            <p className={`text-sm ${color[t.status]}`}>{t.status}</p>
          </div>
          <p className="text-sm text-slate-400">
            {t.package?.name || "Package"} - {t.phone}
          </p>
          <p className="text-xs text-slate-500">
            {when(t.createdAt)} {t.mpesaReceipt && `- ${t.mpesaReceipt}`}
          </p>
        </div>
      ))}
    </div>
  );
}
