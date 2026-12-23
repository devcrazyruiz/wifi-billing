import { useState } from "react";
import Overview from "./Overview.jsx";
import Transactions from "./Transactions.jsx";
import Sessions from "./Sessions.jsx";
import PackagesAdmin from "./PackagesAdmin.jsx";

const tabs = [
  ["overview", "Overview"],
  ["payments", "Payments"],
  ["sessions", "Sessions"],
  ["packages", "Packages"],
];

export default function Dashboard({ onLogout }) {
  const [tab, setTab] = useState("overview");

  return (
    <div className="mx-auto max-w-lg p-4">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">WiFi Admin</h1>
        <button onClick={onLogout} className="text-sm text-slate-400">
          Log out
        </button>
      </div>

      <div className="mb-4 grid grid-cols-4 gap-1 rounded-xl bg-slate-800 p-1">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`rounded-lg p-2 text-xs ${
              tab === id ? "bg-emerald-500 font-semibold text-slate-900" : "text-slate-300"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "overview" && <Overview />}
      {tab === "payments" && <Transactions />}
      {tab === "sessions" && <Sessions />}
      {tab === "packages" && <PackagesAdmin />}
    </div>
  );
}
