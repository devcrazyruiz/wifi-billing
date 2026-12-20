const base = "http://localhost:5000/api";

const pkgs = await (await fetch(`${base}/packages`)).json();
const res = await fetch(`${base}/payments/initiate`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    phone: "0708374149",
    packageId: pkgs[0]._id,
    macAddress: "AA:BB:CC:DD:EE:FF",
  }),
});
const out = await res.json();
console.log(res.status, out);

for (let i = 0; i < 20; i++) {
  await new Promise((r) => setTimeout(r, 3000));
  const s = await (await fetch(`${base}/payments/status/${out.transactionId}`)).json();
  console.log(`${(i + 1) * 3}s:`, s.status, s.resultDesc || "");
  if (s.status !== "pending") break;
}
