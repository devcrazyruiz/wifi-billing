import { useEffect, useState } from "react";
import { adminFetch } from "./adminApi.js";

const input =
  "w-full rounded-xl bg-slate-900 p-3 outline-none ring-1 ring-slate-700 focus:ring-emerald-500";

export default function PackagesAdmin() {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", price: "", durationMinutes: "" });

  const load = () =>
    adminFetch("/api/packages?all=true").then(setRows).catch((e) => setError(e.message));

  useEffect(() => {
    load();
  }, []);

  const add = async () => {
    setError("");
    try {
      await adminFetch("/api/packages", {
        method: "POST",
        body: JSON.stringify({
          name: form.name,
          price: Number(form.price),
          durationMinutes: Number(form.durationMinutes),
        }),
      });
      setForm({ name: "", price: "", durationMinutes: "" });
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  const toggle = async (p) => {
    await adminFetch(`/api/packages/${p._id}`, {
      method: "PUT",
      body: JSON.stringify({ isActive: !p.isActive }),
    }).catch((e) => setError(e.message));
    load();
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.name}"?`)) return;
    await adminFetch(`/api/packages/${p._id}`, { method: "DELETE" }).catch((e) =>
      setError(e.message)
    );
    load();
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2 rounded-xl bg-slate-800 p-3">
        <p className="font-semibold">Add package</p>
        <input
          placeholder="Name, e.g. 1 Hour"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className={input}
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            placeholder="Price (KES)"
            inputMode="numeric"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            className={input}
          />
          <input
            placeholder="Minutes"
            inputMode="numeric"
            value={form.durationMinutes}
            onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
            className={input}
          />
        </div>
        <button onClick={add} className="w-full rounded-xl bg-emerald-500 p-3 font-semibold text-slate-900">
          Add
        </button>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}
      {!rows && <p className="text-slate-400">Loading...</p>}

      {rows?.map((p) => (
        <div key={p._id} className="rounded-xl bg-slate-800 p-3">
          <div className="flex justify-between">
            <p className="font-semibold">{p.name}</p>
            <p className="font-bold text-emerald-400">KES {p.price}</p>
          </div>
          <p className="text-sm text-slate-400">{p.durationMinutes} minutes</p>
          <div className="mt-2 flex gap-2">
            <button
              onClick={() => toggle(p)}
              className="flex-1 rounded-lg bg-slate-700 p-2 text-sm"
            >
              {p.isActive ? "Hide from portal" : "Show on portal"}
            </button>
            <button
              onClick={() => remove(p)}
              className="rounded-lg bg-red-500/20 p-2 px-4 text-sm text-red-300"
            >
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
