// node probe.mjs <url> <outDir> t1 t2 ... — one page load, renders each time t to <outDir>/p_<t>.jpg
import fs from "node:fs";
const [, , url, outDir, ...ts] = process.argv;
let pages; for (let i = 0; i < 80; i++) { try { pages = await (await fetch("http://127.0.0.1:9334/json")).json(); if (pages.find((p) => p.type === "page")) break; } catch {} await new Promise((r) => setTimeout(r, 250)); }
const ws = new WebSocket(pages.find((p) => p.type === "page").webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = {}; ws.onmessage = (e) => { const m = JSON.parse(e.data); if (pend[m.id]) { pend[m.id](m); delete pend[m.id]; } if (m.method === "Runtime.exceptionThrown") console.log("EXC", JSON.stringify(m.params.exceptionDetails).slice(0, 600)); };
const call = (method, params = {}) => new Promise((r) => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
await call("Runtime.enable"); await call("Page.navigate", { url });
let ok = false; for (let i = 0; i < 240; i++) { const m = await call("Runtime.evaluate", { expression: "!!window.READY", returnByValue: true }); if (m.result?.result?.value) { ok = true; break; } await new Promise((r) => setTimeout(r, 250)); }
if (!ok) { console.log("not ready"); process.exit(1); }
for (const t of ts) { const t0 = Date.now(); const m = await call("Runtime.evaluate", { expression: `render(${t}); document.getElementById('out').toDataURL('image/jpeg', 0.9)`, returnByValue: true });
  if (m.result.exceptionDetails) { console.log("ERR", t, JSON.stringify(m.result.exceptionDetails).slice(0, 600)); continue; }
  fs.writeFileSync(`${outDir}/p_${t}.jpg`, Buffer.from(m.result.result.value.split(",")[1], "base64")); console.log(t, Date.now() - t0, "ms"); }
process.exit(0);
