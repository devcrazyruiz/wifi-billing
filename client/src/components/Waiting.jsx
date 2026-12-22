import { useEffect } from "react";
import { api } from "../api.js";

export default function Waiting({ txId, onSuccess, onFail }) {
  useEffect(() => {
    let stopped = false;
    let timer;
    const started = Date.now();

    const tick = async () => {
      try {
        const s = await api.status(txId);
        if (stopped) return;
        if (s.status === "success") return onSuccess();
        if (s.status === "failed") return onFail(s.resultDesc || "Payment failed");
      } catch {
        // network blip, try again
      }
      if (Date.now() - started > 90000) return onFail("Payment timed out");
      timer = setTimeout(tick, 3000);
    };

    timer = setTimeout(tick, 3000);
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [txId]);

  return (
    <div className="space-y-4 text-center">
      <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-slate-700 border-t-emerald-400" />
      <p className="text-lg font-semibold">Check your phone</p>
      <p className="text-slate-400">Enter your M-Pesa PIN to complete the payment.</p>

      {import.meta.env.DEV && (
        <button
          onClick={() => api.simulate(txId)}
          className="mt-6 w-full rounded-xl border border-dashed border-amber-400 p-3 text-sm text-amber-300"
        >
          Dev only: simulate successful payment
        </button>
      )}
    </div>
  );
}
