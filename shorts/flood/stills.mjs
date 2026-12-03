// node stills.mjs <baseUrl> <outDir> shot1 shot2 ... — headless Chrome on :9334, saves <shot>.jpg from the output canvas
import fs from "node:fs";
const [, , base, outDir, ...shots] = process.argv;
let pages; for (let i = 0; i < 80; i++) { try { pages = await (await fetch("http://127.0.0.1:9334/json")).json(); if (pages.find((p) => p.type === "page")) break; } catch {} await new Promise((r) => setTimeout(r, 250)); }
const ws = new WebSocket(pages.find((p) => p.type === "page").webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = {}; ws.onmessage = (e) => { const m = JSON.parse(e.data); if (pend[m.id]) { pend[m.id](m); delete pend[m.id]; } if (m.method === "Runtime.consoleAPICalled" || m.method === "Runtime.exceptionThrown") console.log(JSON.stringify(m.params).slice(0, 400)); };
const call = (method, params = {}) => new Promise((r) => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
await call("Runtime.enable");
for (const s of shots) {
  await call("Page.navigate", { url: `${base}?shot=${s}` });
  let ok = false; for (let i = 0; i < 240; i++) { const m = await call("Runtime.evaluate", { expression: "!!window.READY", returnByValue: true }); if (m.result?.result?.value) { ok = true; break; } await new Promise((r) => setTimeout(r, 250)); }
  if (!ok) { console.log("timeout", s); continue; }
  const m = await call("Runtime.evaluate", { expression: "render(0.5); document.getElementById('out').toDataURL('image/jpeg', 0.92)", returnByValue: true });
  fs.writeFileSync(`${outDir}/${s}.jpg`, Buffer.from(m.result.result.value.split(",")[1], "base64")); console.log("saved", s);
}
process.exit(0);
