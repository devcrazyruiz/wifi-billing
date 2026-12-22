import { useEffect, useState } from "react";
import { api, formatDuration } from "../api.js";

export default function Packages({ onSelect }) {
  const [packages, setPackages] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.packages().then(setPackages).catch(() => setError("Could not load packages"));
  }, []);

  if (error) return <p className="text-red-400">{error}</p>;
  if (!packages) return <p className="text-slate-400">Loading packages...</p>;
  if (packages.length === 0) return <p className="text-slate-400">No packages available.</p>;

  return (
    <div className="space-y-3">
      <p className="text-slate-300">Choose a package</p>
      {packages.map((p) => (
        <button
          key={p._id}
          onClick={() => onSelect(p)}
          className="flex w-full items-center justify-between rounded-xl bg-slate-800 p-4 text-left active:bg-slate-700"
        >
          <div>
            <p className="font-semibold">{p.name}</p>
            <p className="text-sm text-slate-400">{formatDuration(p.durationMinutes)}</p>
          </div>
          <p className="text-lg font-bold text-emerald-400">KES {p.price}</p>
        </button>
      ))}
    </div>
  );
}
