import "dotenv/config";

const base = "http://localhost:5000/api";

const bad = await fetch(`${base}/admin/stats`);
console.log("Stats without login:", bad.status, "(expect 401)");

const login = await fetch(`${base}/admin/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    username: process.env.ADMIN_USERNAME,
    password: process.env.ADMIN_PASSWORD,
  }),
});
const { token } = await login.json();
console.log("Login:", login.status, token ? "(got token)" : "(no token)");

const stats = await fetch(`${base}/admin/stats`, {
  headers: { Authorization: `Bearer ${token}` },
});
console.log("Stats with login:", stats.status, await stats.json());
