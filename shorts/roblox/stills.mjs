// node stills.mjs <url> <outDir> t1 t2 ... — renders single frames to PNG through the same CDP page as capture.mjs
import fs from "node:fs";
const [, , url, outDir, ...ts] = process.argv;
let pages;
for (let i = 0; i < 60; i++) { try { pages = await (await fetch("http://127.0.0.1:9334/json")).json(); if (pages.find((p) => p.type === "page")) break; } catch {} await new Promise((r) => setTimeout(r, 250)); }
const ws = new WebSocket(pages.find((p) => p.type === "page").webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = {}; ws.onmessage = (e) => { const m = JSON.parse(e.data); if (pend[m.id]) { pend[m.id](m); delete pend[m.id]; } };
const call = (method, params = {}) => new Promise((r) => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
await call("Runtime.enable");
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (m.method === "Runtime.exceptionThrown") console.log("EXC", JSON.stringify(m.params.exceptionDetails).slice(0, 600)); if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") console.log("ERR", JSON.stringify(m.params.args).slice(0, 400)); });
await call("Page.navigate", { url });
let ok = false; for (let i = 0; i < 160; i++) { const m = await call("Runtime.evaluate", { expression: "!!window.READY", returnByValue: true }); if (m.result.result.value) { ok = true; break; } await new Promise((r) => setTimeout(r, 250)); }
if (!ok) { console.log("not ready"); process.exit(1); }
for (const t of ts) {
  const t0 = Date.now();
  const m = await call("Runtime.evaluate", { expression: `render(${t}); document.getElementById('out').toDataURL('image/jpeg', 0.9)`, returnByValue: true });
  if (!m.result.result.value) { console.log(JSON.stringify(m).slice(0, 500)); continue; }
  fs.writeFileSync(`${outDir}/t${String(t).padStart(6, "0")}.jpg`, Buffer.from(m.result.result.value.split(",")[1], "base64"));
  console.log("t", t, Date.now() - t0, "ms");
}
process.exit(0);
