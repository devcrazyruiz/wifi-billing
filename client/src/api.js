export const getMac = () =>
  new URLSearchParams(window.location.search).get("mac") || "AA:BB:CC:DD:EE:FF";

export const formatDuration = (mins) => {
  if (mins % 1440 === 0) return `${mins / 1440} day${mins === 1440 ? "" : "s"}`;
  if (mins % 60 === 0) return `${mins / 60} hour${mins === 60 ? "" : "s"}`;
  return `${mins} min`;
};

const json = async (res) => {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
};

// Retry reads a few times so a short network drop doesn't break the flow
const retry = async (fn, tries = 4, wait = 1500) => {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch (err) {
      last = err;
      await new Promise((r) => setTimeout(r, wait));
    }
  }
  throw last;
};

const post = (url, body) =>
  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  }).then(json);

export const api = {
  packages: () => retry(() => fetch("/api/packages").then(json)),
  check: (mac) =>
    retry(() => fetch(`/api/sessions/check?mac=${encodeURIComponent(mac)}`).then(json)),
  pay: (body) => post("/api/payments/initiate", body),
  status: (id) => retry(() => fetch(`/api/payments/status/${id}`).then(json), 2),
  simulate: (id) => post(`/api/dev/simulate/${id}`),
};
