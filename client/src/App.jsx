import { useEffect, useState } from "react";
import { api, getMac } from "./api.js";
import Packages from "./components/Packages.jsx";
import PayForm from "./components/PayForm.jsx";
import Waiting from "./components/Waiting.jsx";
import Connected from "./components/Connected.jsx";

export default function App() {
  const mac = getMac();
  const [screen, setScreen] = useState("loading");
  const [selected, setSelected] = useState(null);
  const [txId, setTxId] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [message, setMessage] = useState("");

  const refreshSession = async () => {
    try {
      const s = await api.check(mac);
      if (s.active) {
        setSecondsLeft(s.secondsLeft);
        setScreen("connected");
        return true;
      }
    } catch {
      // ignore, fall through to packages
    }
    return false;
  };

  useEffect(() => {
    refreshSession().then((ok) => {
      if (!ok) setScreen("packages");
    });
  }, []);

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <div className="mx-auto max-w-md p-5">
        <h1 className="mb-6 text-2xl font-bold">WiFi Portal</h1>

        {screen === "loading" && <p className="text-slate-400">Loading...</p>}

        {screen === "packages" && (
          <Packages
            onSelect={(p) => {
              setSelected(p);
              setScreen("pay");
            }}
          />
        )}

        {screen === "pay" && (
          <PayForm
            pkg={selected}
            mac={mac}
            onBack={() => setScreen("packages")}
            onStarted={(id) => {
              setTxId(id);
              setScreen("waiting");
            }}
          />
        )}

        {screen === "waiting" && (
          <Waiting
            txId={txId}
            onSuccess={async () => {
              const ok = await refreshSession();
              if (!ok) {
                setMessage("Payment received, but we could not activate your device.");
                setScreen("failed");
              }
            }}
            onFail={(msg) => {
              setMessage(msg);
              setScreen("failed");
            }}
          />
        )}

        {screen === "connected" && (
          <Connected
            secondsLeft={secondsLeft}
            onExpired={() => setScreen("packages")}
          />
        )}

        {screen === "failed" && (
          <div className="space-y-4 text-center">
            <p className="text-5xl">⚠️</p>
            <p className="text-red-400">{message}</p>
            <button
              onClick={() => setScreen("packages")}
              className="w-full rounded-xl bg-slate-800 p-4"
            >
              Try again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
