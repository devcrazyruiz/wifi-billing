import { useState } from "react";
import { api, formatDuration } from "../api.js";

export default function PayForm({ pkg, mac, onStarted, onBack }) {
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    setError("");
    if (!/^(\+?254|0)[17]\d{8}$/.test(phone.replace(/\s/g, ""))) {
      return setError("Enter a valid Safaricom number, e.g. 0712345678");
    }
    setBusy(true);
    try {
      const out = await api.pay({ phone, packageId: pkg._id, macAddress: mac });
      onStarted(out.transactionId);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-slate-800 p-4">
        <p className="font-semibold">{pkg.name}</p>
        <p className="text-slate-400">
          {formatDuration(pkg.durationMinutes)} - KES {pkg.price}
        </p>
      </div>

      <label className="block text-sm text-slate-300">M-Pesa phone number</label>
      <input
        type="tel"
        inputMode="numeric"
        placeholder="0712345678"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        className="w-full rounded-xl bg-slate-800 p-4 text-lg outline-none ring-1 ring-slate-700 focus:ring-emerald-500"
      />

      {error && <p className="text-sm text-red-400">{error}</p>}

      <button
        onClick={submit}
        disabled={busy}
        className="w-full rounded-xl bg-emerald-500 p-4 font-semibold text-slate-900 disabled:opacity-50"
      >
        {busy ? "Sending request..." : `Pay KES ${pkg.price}`}
      </button>
      <button onClick={onBack} className="w-full p-2 text-slate-400">
        Back
      </button>
    </div>
  );
}
