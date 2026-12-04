const pages = await (await fetch("http://127.0.0.1:9334/json")).json();
const ws = new WebSocket(pages.find((p) => p.type === "page").webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = {}; ws.onmessage = (e) => { const m = JSON.parse(e.data); if (pend[m.id]) { pend[m.id](m); delete pend[m.id]; } };
const call = (method, params = {}) => new Promise((r) => { const i = ++id; pend[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
await call("Page.navigate", { url: process.argv[2] });
for (let i = 0; i < 200; i++) { const m = await call("Runtime.evaluate", { expression: "!!window.READY", returnByValue: true }); if (m.result?.result?.value) break; await new Promise((r) => setTimeout(r, 250)); }
const m = await call("Runtime.evaluate", { expression: "JSON.stringify(window.MIDS)", returnByValue: true }); console.log(m.result.result.value); process.exit(0);
