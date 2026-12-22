import { useEffect, useState } from "react";

const pad = (n) => String(n).padStart(2, "0");
const clock = (s) =>
  `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;

export default function Connected({ secondsLeft, onExpired }) {
  const [left, setLeft] = useState(secondsLeft);

  useEffect(() => {
    const t = setInterval(() => setLeft((l) => l - 1), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (left <= 0) onExpired();
  }, [left]);

  return (
    <div className="space-y-3 text-center">
      <p className="text-5xl">✅</p>
      <p className="text-xl font-semibold">You are online</p>
      <p className="font-mono text-4xl text-emerald-400">{clock(Math.max(left, 0))}</p>
      <p className="text-slate-400">Time remaining</p>
    </div>
  );
}
