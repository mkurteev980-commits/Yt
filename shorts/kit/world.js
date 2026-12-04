// Location kit for the blocky shorts: court in the mountains, downtown plaza with office towers, kitchen, bedroom.
// const W = makeWorld(THREE); const loc = W.court(); scene.add(loc.group); loc.look -> lighting preset
import { RoundedBoxGeometry } from "./RoundedBoxGeometry.js";

export function makeWorld(THREE) {
  let seed = 5; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const tex = (w, h, draw, rep = [1, 1]) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t; };
  const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0, ...o });
  const mesh = (geo, mat, cast = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; return m; };
  const rbox = (w, h, d, r = 0.04) => new RoundedBoxGeometry(w, h, d, 3, r);
  const add = (g, m, x, y, z, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m; };
  const noise = (base, cols, n, s) => (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.globalAlpha = 0.25 + rnd() * 0.4; g.fillRect(rnd() * w, rnd() * h, s * (0.5 + rnd()), s * (0.5 + rnd())); } g.globalAlpha = 1; };
  const wood = (base, dark, rep = [1, 1], plank = 0) => tex(512, 512, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 220; i++) { g.strokeStyle = rnd() < 0.5 ? dark : "rgba(255,255,255,0.12)"; g.globalAlpha = 0.25 + rnd() * 0.3; g.lineWidth = 1 + rnd() * 2; const y = rnd() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + (rnd() - 0.5) * 14, w * 0.7, y + (rnd() - 0.5) * 14, w, y + (rnd() - 0.5) * 6); g.stroke(); }
    g.globalAlpha = 1; if (plank) { g.fillStyle = "rgba(0,0,0,0.35)"; for (let y = 0; y < h; y += h / plank) g.fillRect(0, y, w, 3); }
  }, rep);
  const pine = (s = 1) => { // layered fir: dark trunk + 5 tiers of jagged cones
    const g = new THREE.Group(), m = [std({ color: "#21452e", roughness: 0.9, flatShading: true }), std({ color: "#2a5638", roughness: 0.9, flatShading: true })];
    const tr = mesh(new THREE.CylinderGeometry(0.18 * s, 0.3 * s, 3 * s, 7), std({ color: "#4a3426" })); tr.position.y = 1.5 * s; g.add(tr);
    for (let i = 0; i < 6; i++) { const r = (1.9 - i * 0.28) * s, h = 2.2 * s, c = mesh(new THREE.ConeGeometry(r, h, 9), m[i % 2]); c.position.y = (2.0 + i * 1.15) * s; c.rotation.y = rnd() * 3; g.add(c); }
    return g; };
  const leafy = (s = 1) => { const g = new THREE.Group(), lm = std({ color: "#4f8f3a", roughness: 0.9, flatShading: true });
    const tr = mesh(new THREE.CylinderGeometry(0.2 * s, 0.3 * s, 3.2 * s, 8), std({ color: "#5a3e2a" })); tr.position.y = 1.6 * s; g.add(tr);
    for (let i = 0; i < 7; i++) { const b = mesh(new THREE.IcosahedronGeometry((1.0 + rnd() * 0.6) * s, 1), lm); b.position.set((rnd() - 0.5) * 2 * s, (3.4 + rnd() * 1.6) * s, (rnd() - 0.5) * 2 * s); g.add(b); }
    return g; };

  // ---------------- nature: instanced branchy firs, wind grass, cloud puffs, mist ----------------
  const needleTex = tex(256, 256, (c, w, h) => { c.fillStyle = "#23492f"; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1600; i++) { const x = rnd() * w, y = rnd() * h, a = -0.6 + rnd() * 1.2; c.strokeStyle = ["#2f6040", "#1a3a24", "#3a7048", "#284f34"][i % 4]; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); c.stroke(); } });
  const UNIFORMS = { uTime: { value: 0 } };
  const windify = (mat, amp = 0.08) => { mat.onBeforeCompile = (sh) => { sh.uniforms.uTime = UNIFORMS.uTime;
    sh.vertexShader = "uniform float uTime;\n" + sh.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
      float ph = instanceMatrix[3].x * 0.35 + instanceMatrix[3].z * 0.27;
      transformed.x += sin(uTime * 2.1 + ph) * ${amp.toFixed(3)} * position.y; transformed.z += cos(uTime * 1.7 + ph) * ${(amp * 0.6).toFixed(3)} * position.y;`); }; return mat; };
  const forest = (g, trees) => { // trees: [{x, z, s}]
    const branchGeo = new THREE.ConeGeometry(0.34, 1, 6); branchGeo.rotateZ(-Math.PI / 2); branchGeo.translate(0.5, 0, 0); branchGeo.scale(1, 0.62, 1.15);
    const tiers = [], trunks = [];
    for (const t of trees) { const n = 10; trunks.push(t);
      for (let i = 0; i < n; i++) { const k = i / (n - 1), y = (1.5 + k * 7.4) * t.s, len = (2.4 - 2.0 * k) * t.s, cnt = Math.max(7, Math.round(15 - k * 7));
        for (let j = 0; j < cnt; j++) tiers.push({ x: t.x, y, z: t.z, a: (j / cnt) * Math.PI * 2 + rnd() * 0.4 + i, len: len * (0.85 + rnd() * 0.3), droop: 0.35 + rnd() * 0.25 }); } }
    const bm = new THREE.MeshStandardMaterial({ map: needleTex, roughness: 0.95, flatShading: true });
    const B = new THREE.InstancedMesh(branchGeo, bm, tiers.length); B.castShadow = B.receiveShadow = true;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), col = new THREE.Color();
    tiers.forEach((b, i) => { e.set(0, b.a, -b.droop, "YXZ"); q.setFromEuler(e); sc.set(b.len, b.len * 0.9, b.len * 0.9); B.setMatrixAt(i, m4.compose(v.set(b.x, b.y, b.z), q, sc));
      col.setHSL(0.36 + rnd() * 0.04, 0.35 + rnd() * 0.15, 0.55 + rnd() * 0.25); B.setColorAt(i, col); });
    g.add(B);
    const T = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.3, 1, 7), std({ color: "#4a3426", roughness: 1 }), trunks.length); T.castShadow = true;
    trunks.forEach((t, i) => T.setMatrixAt(i, m4.compose(v.set(t.x, 4.5 * t.s, t.z), q.identity(), sc.set(t.s, 9 * t.s, t.s)))); g.add(T);
    const core = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 8), std({ color: "#1d3d28", roughness: 1, flatShading: true }), trunks.length); core.castShadow = true;
    trunks.forEach((t, i) => core.setMatrixAt(i, m4.compose(v.set(t.x, 5.4 * t.s, t.z), q.identity(), sc.set(1.55 * t.s, 8.2 * t.s, 1.55 * t.s)))); g.add(core);
    const tips = new THREE.InstancedMesh(new THREE.ConeGeometry(0.35, 1.6, 6), bm, trunks.length); tips.castShadow = true;
    trunks.forEach((t, i) => tips.setMatrixAt(i, m4.compose(v.set(t.x, 9.3 * t.s, t.z), q.identity(), sc.set(t.s, t.s, t.s)))); g.add(tips);
  };
  const grass = (g, n, inZone) => { // thin bent blades, instanced, swaying in the wind
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute([-0.035, 0, 0, 0.035, 0, 0, 0.012, 0.25, 0.01, -0.012, 0.25, 0.01, 0, 0.5, 0.04], 3)); geo.setIndex([0, 1, 2, 0, 2, 3, 3, 2, 4]); geo.computeVertexNormals();
    const mat = windify(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.9, side: THREE.DoubleSide }), 0.12);
    const G = new THREE.InstancedMesh(geo, mat, n); G.receiveShadow = true;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), col = new THREE.Color();
    for (let i = 0; i < n; i++) { let x, z; do { x = (rnd() - 0.5) * 2; z = (rnd() - 0.5) * 2; [x, z] = inZone(x, z); } while (x === null);
      e.set((rnd() - 0.5) * 0.5, rnd() * 6.28, (rnd() - 0.5) * 0.5); q.setFromEuler(e); const h = 0.6 + rnd() * 0.9; sc.set(1.2, h, 1.2);
      G.setMatrixAt(i, m4.compose(v.set(x, 0, z), q, sc)); col.setHSL(0.27 + rnd() * 0.06, 0.5 + rnd() * 0.2, 0.28 + rnd() * 0.14); G.setColorAt(i, col); }
    g.add(G); return G; };
  const clouds = (g, n, y0, z0) => { const m = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, emissive: "#dfe8f4", emissiveIntensity: 0.35 });
    for (let i = 0; i < n; i++) { const c = new THREE.Group(), k = 7 + Math.floor(rnd() * 5);
      for (let j = 0; j < k; j++) { const r = 4 + rnd() * 6, b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), m); b.position.set((j - k / 2) * 4.5 + rnd() * 3, rnd() * 3 + (j % 2) * 2, rnd() * 5); b.scale.y = 0.6; c.add(b); }
      c.position.set(-200 + rnd() * 400, y0 + rnd() * 30, z0 - rnd() * 100); g.add(c); } };
  const mistTex = tex(256, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(225,235,245,0)"); gr.addColorStop(0.55, "rgba(225,235,245,0.75)"); gr.addColorStop(1, "rgba(225,235,245,0)"); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  const mist = (g, z, y, w = 600, h = 40, o = 0.8) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: mistTex, transparent: true, opacity: o, depthWrite: false, fog: false })); m.position.set(0, y, z); g.add(m); };
  const mountains = (g, n, z, col = "#5d7290") => {
    for (let i = 0; i < n; i++) { const h = 60 + rnd() * 50, r = 45 + rnd() * 30, x = -260 + i * (520 / n) + rnd() * 30;
      const m = mesh(new THREE.ConeGeometry(r, h, 6), std({ color: col, flatShading: true, roughness: 1 }), false); m.position.set(x, h / 2 - 4, z - rnd() * 60); m.rotation.y = rnd() * 3; g.add(m);
      const c = mesh(new THREE.ConeGeometry(r * 0.45, h * 0.45, 6), std({ color: "#eef3fa", flatShading: true, roughness: 1 }), false); c.position.set(m.position.x, h - h * 0.225 - 3.6, m.position.z); c.rotation.y = m.rotation.y; g.add(c); }
  };
  const sky = (stops) => tex(64, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([k, c]) => gr.addColorStop(k, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const LOOKS = {
    mountain: { bg: sky([[0, "#3d6fb0"], [0.55, "#8db4dc"], [1, "#dbe8f2"]]), fog: ["#c9d9e8", 40, 260], sun: ["#fff2dc", 2.8, [-30, 40, 22]], hemi: ["#d8e8ff", "#5a7050", 1.2], exp: 0.95 },
    city: { bg: sky([[0, "#1f4fc4"], [0.6, "#3c78e0"], [1, "#8fb6f0"]]), fog: ["#9ab8e8", 80, 340], sun: ["#fff6e6", 3.0, [-25, 45, 30]], hemi: ["#dbe8ff", "#8a8a90", 1.2], exp: 0.95 },
    toy: { bg: sky([[0, "#2f8cff"], [0.55, "#6fc0ff"], [1, "#d6f0ff"]]), fog: ["#cfeaff", 60, 240], sun: ["#fff8ec", 3.3, [-20, 40, 25]], hemi: ["#e6f4ff", "#7ad06a", 1.6], exp: 1.0 },
    toyIndoor: { bg: "#fbefff", fog: null, sun: ["#fff6ea", 2.0, [-14, 18, 16]], hemi: ["#ffffff", "#e8d8f0", 2.2], exp: 1.05 },
    indoor: { bg: "#f2f2f2", fog: null, sun: ["#fff6ea", 2.2, [-14, 18, 16]], hemi: ["#ffffff", "#b8b0a8", 1.8], exp: 1.0 },
  };

  // ---------------- court in the mountains ----------------
  const court = () => {
    const g = new THREE.Group();
    const lawn = mesh(new THREE.PlaneGeometry(500, 500), std({ map: tex(512, 512, noise("#4c9a3a", ["#58aa44", "#3e8a30", "#62b24c"], 3000, 4), [90, 90]), roughness: 0.95 }), false); lawn.rotation.x = -Math.PI / 2; g.add(lawn);
    const courtT = tex(1024, 1024, (c, w, h) => { c.fillStyle = "#b8463e"; c.fillRect(0, 0, w, h); c.fillStyle = "#2f7a63"; c.fillRect(40, 40, w - 80, h - 80);
      for (let i = 0; i < 4000; i++) { c.fillStyle = rnd() < 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)"; c.fillRect(rnd() * w, rnd() * h, 3, 3); }
      c.strokeStyle = "#f4f4f4"; c.lineWidth = 12; c.strokeRect(70, 70, w - 140, h - 140); c.beginPath(); c.moveTo(w / 2, 70); c.lineTo(w / 2, h - 70); c.stroke(); c.beginPath(); c.arc(w / 2, h / 2, 110, 0, 7); c.stroke(); });
    const ct = mesh(new THREE.PlaneGeometry(24, 24), std({ map: courtT, roughness: 0.7 }), false); ct.rotation.x = -Math.PI / 2; ct.position.y = 0.02; g.add(ct);
    // chain-link fence on three sides
    const linkT = tex(128, 128, (c) => { c.clearRect(0, 0, 128, 128); c.strokeStyle = "rgba(200,205,210,0.9)"; c.lineWidth = 3; for (let i = -128; i < 256; i += 16) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 128, 128); c.moveTo(i, 128); c.lineTo(i + 128, 0); c.stroke(); } }, [40, 6]);
    const linkM = new THREE.MeshStandardMaterial({ map: linkT, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, metalness: 0.6, roughness: 0.4 });
    const postM = std({ color: "#9aa0a8", metalness: 0.7, roughness: 0.35 });
    for (const [x, z, ry, len] of [[0, -12, 0, 24], [-12, 0, Math.PI / 2, 24], [12, 0, Math.PI / 2, 24]]) {
      const f = new THREE.Mesh(new THREE.PlaneGeometry(len, 3.6), linkM); f.position.set(x, 1.8, z); f.rotation.y = ry; g.add(f);
      for (let k = -len / 2; k <= len / 2; k += 3) { const p = mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.8, 8), postM); const dx = ry ? 0 : k, dz = ry ? k : 0; p.position.set(x + dx, 1.9, z + dz); g.add(p); }
      const rail = mesh(new THREE.CylinderGeometry(0.06, 0.06, len, 8), postM); rail.rotation.z = Math.PI / 2; rail.rotation.y = ry; rail.position.set(x, 3.7, z); g.add(rail); }
    // light poles, bench
    for (const x of [-12, 12]) { const p = mesh(new THREE.CylinderGeometry(0.12, 0.16, 9, 10), postM); p.position.set(x, 4.5, -12); g.add(p);
      const lamp = mesh(rbox(1.4, 0.4, 0.7, 0.08), std({ color: "#e8e8e8", emissive: "#fff8e0", emissiveIntensity: 0.4 })); lamp.position.set(x - Math.sign(x) * 0.4, 9.1, -11.7); g.add(lamp); }
    const bench = new THREE.Group(), bw = wood("#9a6a3e", "rgba(60,30,10,0.6)");
    for (const y of [0.9, 1.1]) { const s = mesh(rbox(3, 0.08, 0.32, 0.02), std({ map: bw })); s.position.set(0, 0.85, y - 1); bench.add(s); }
    const bb = mesh(rbox(3, 0.5, 0.08, 0.02), std({ map: bw })); bb.position.set(0, 1.3, 0.25); bench.add(bb);
    for (const x of [-1.3, 1.3]) { const l = mesh(new THREE.BoxGeometry(0.08, 0.85, 0.6), postM); l.position.set(x, 0.42, 0); bench.add(l); }
    bench.position.set(-6, 0, -11); g.add(bench);
    // forest: dense instanced firs behind the fence, a few big ones close, wind grass outside the court
    const trees = [];
    for (let i = 0; i < 140; i++) { const x = -110 + rnd() * 220, z = -16 - rnd() * 90; if (Math.abs(x) < 15 && z > -19) continue; trees.push({ x, z, s: 0.8 + rnd() * 0.9 }); }
    for (const [x, z, s2] of [[-17, -8, 1.5], [17, -6, 1.7], [-22, 4, 1.4], [21, 6, 1.5], [4, -18, 1.9], [-9, -19, 1.6]]) trees.push({ x, z, s: s2 });
    forest(g, trees);
    grass(g, 26000, (x, z) => { x *= 45; z = z * 35 - 5; return Math.abs(x) < 12.4 && Math.abs(z) < 12.4 ? [null, null] : [x, z]; });
    clouds(g, 10, 70, -160); mist(g, -110, 10, 600, 30, 0.7); mist(g, -170, 22, 700, 50, 0.6);
    mountains(g, 9, -200);
    return { group: g, look: "mountain" };
  };

  // ---------------- downtown plaza ----------------
  const city = () => {
    const g = new THREE.Group();
    const towerT = (glass, frame, cols, rows) => tex(512, 1024, (c, w, h) => {
      c.fillStyle = frame; c.fillRect(0, 0, w, h);
      const cw = w / cols, rh = h / rows;
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        const gr = c.createLinearGradient(0, y * rh, 0, (y + 1) * rh); const k = rnd();
        gr.addColorStop(0, k < 0.15 ? "#9cc4f0" : glass); gr.addColorStop(1, k < 0.1 ? "#d6e8fb" : "#2a59b8"); c.fillStyle = gr; c.fillRect(x * cw + 5, y * rh + 5, cw - 10, rh - 10);
        c.fillStyle = "rgba(255,255,255,0.12)"; c.beginPath(); c.moveTo(x * cw + 5, (y + 1) * rh - 5); c.lineTo(x * cw + cw * 0.5, y * rh + 5); c.lineTo(x * cw + cw * 0.65, y * rh + 5); c.lineTo(x * cw + cw * 0.15, (y + 1) * rh - 5); c.fill();
      } });
    const towers = [[-14, -26, 12, 44, 12], [3, -34, 16, 62, 14], [20, -24, 12, 38, 12], [-30, -44, 14, 70, 14], [34, -46, 16, 56, 14], [-2, -70, 20, 90, 16]];
    for (const [x, z, w, h, d] of towers) {
      const t = towerT("#3f7ad8", rnd() < 0.5 ? "#eef2f8" : "#dfe6f0", Math.round(w / 1.6), Math.round(h / 2.2));
      const mats = [0, 1, 2, 3, 4, 5].map((i) => i === 2 || i === 3 ? std({ color: "#dde3ec" }) : std({ map: t, roughness: 0.25, metalness: 0.2 }));
      const b = mesh(new THREE.BoxGeometry(w, h, d), mats); b.position.set(x, h / 2, z); g.add(b);
      const cap = mesh(new THREE.BoxGeometry(w + 0.6, 0.8, d + 0.6), std({ color: "#f2f4f8" })); cap.position.set(x, h + 0.4, z); g.add(cap);
      const lobby = mesh(new THREE.BoxGeometry(w * 0.8, 4, 0.3), std({ color: "#2a3448", roughness: 0.2, metalness: 0.4 })); lobby.position.set(x, 2, z + d / 2 + 0.2); g.add(lobby); }
    // paving + road + curbs
    const paveT = tex(512, 512, (c, w, h) => { for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) { const k = rnd(); c.fillStyle = k < 0.33 ? "#c9c4bc" : k < 0.66 ? "#bdb8b0" : "#d3cec6"; c.fillRect(x + 2, y + 2, 60, 60); } c.fillStyle = "rgba(0,0,0,0.04)"; for (let i = 0; i < 2000; i++) c.fillRect(rnd() * w, rnd() * h, 2, 2); }, [40, 40]);
    const pave = mesh(new THREE.PlaneGeometry(200, 200), std({ map: paveT, roughness: 0.85 }), false); pave.rotation.x = -Math.PI / 2; g.add(pave);
    const road = mesh(new THREE.PlaneGeometry(200, 10), std({ map: tex(512, 128, noise("#45484e", ["#55585e", "#3d4046"], 2000, 3), [30, 1]), roughness: 0.9 }), false); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.015, -12); g.add(road);
    for (let x = -100; x < 100; x += 5) { const l = mesh(new THREE.PlaneGeometry(2.4, 0.2), std({ color: "#f2ecd8" }), false); l.rotation.x = -Math.PI / 2; l.position.set(x, 0.02, -12); g.add(l); }
    // twin-lantern street lamps
    const iron = std({ color: "#25282d", metalness: 0.6, roughness: 0.4 }), glassL = std({ color: "#fff4d6", emissive: "#ffe6a8", emissiveIntensity: 0.5, roughness: 0.2 });
    for (const [x, z] of [[-7, -5.5], [7, -5.5], [-7, 6], [7, 6]]) { const lp = new THREE.Group();
      const pole = mesh(new THREE.CylinderGeometry(0.1, 0.14, 4.6, 10), iron); pole.position.y = 2.3; lp.add(pole);
      const arm = mesh(new THREE.BoxGeometry(1.6, 0.08, 0.08), iron); arm.position.y = 4.3; lp.add(arm);
      for (const s of [-1, 1]) { const lan = mesh(new THREE.BoxGeometry(0.4, 0.55, 0.4), glassL); lan.position.set(s * 0.8, 4.0, 0); lp.add(lan); const top = mesh(new THREE.ConeGeometry(0.34, 0.25, 4), iron); top.rotation.y = Math.PI / 4; top.position.set(s * 0.8, 4.4, 0); lp.add(top); }
      lp.position.set(x, 0, z); g.add(lp); }
    // planters with trees, benches
    const stone = std({ color: "#a8a39a", roughness: 0.9 });
    for (const [x, z] of [[-12, 0], [12, 0], [-12, 10], [12, 10]]) { const p = mesh(rbox(2.6, 0.8, 2.6, 0.06), stone); p.position.set(x, 0.4, z); g.add(p); add(g, leafy(0.9), x, 0.6, z); }
    for (let i = 0; i < 4; i++) { const c = mesh(rbox(4, 1.6, 1.8, 0.4), std({ color: ["#c0392b", "#f4f4f4", "#2f7dd6", "#f1c40f"][i], metalness: 0.3, roughness: 0.35 })); c.position.set(-30 + i * 17, 0.95, -13.5 + (i % 2) * 3); g.add(c); }
    clouds(g, 8, 110, -120);
    return { group: g, look: "city" };
  };

  // ---------------- room shell ----------------
  const room = (wallCol, floorMat, w = 14, d = 12, h = 6) => {
    const g = new THREE.Group(), wall = std({ color: wallCol, roughness: 0.95 });
    const fl = mesh(new THREE.PlaneGeometry(w, d), floorMat, false); fl.rotation.x = -Math.PI / 2; g.add(fl);
    const back = mesh(new THREE.BoxGeometry(w, h, 0.2), wall, false); back.position.set(0, h / 2, -d / 2); g.add(back);
    for (const s of [-1, 1]) { const side = mesh(new THREE.BoxGeometry(0.2, h, d), wall, false); side.position.set(s * w / 2, h / 2, 0); g.add(side); }
    const ceil = mesh(new THREE.BoxGeometry(w, 0.2, d), std({ color: "#f6f6f6" }), false); ceil.position.set(0, h, 0); g.add(ceil);
    const trim = std({ color: "#ffffff" });
    for (const [x, z, sx, sz] of [[0, -d / 2 + 0.12, w, 0.06], [-w / 2 + 0.12, 0, 0.06, d], [w / 2 - 0.12, 0, 0.06, d]]) { const b = mesh(new THREE.BoxGeometry(sx, 0.3, sz), trim, false); b.position.set(x, 0.15, z); g.add(b); const c = mesh(new THREE.BoxGeometry(sx, 0.25, sz), trim, false); c.position.set(x, h - 0.12, z); g.add(c); }
    return g;
  };
  const outsideView = () => tex(512, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#5f9be0"); gr.addColorStop(0.7, "#b8d8f4"); gr.addColorStop(0.7, "#6aa84f"); gr.addColorStop(1, "#4f8a3a"); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = "#b04a3a"; c.fillRect(330, 250, 150, 110); c.fillStyle = "#e8e8e8"; for (let x = 345; x < 470; x += 40) c.fillRect(x, 270, 22, 26);
    for (let i = 0; i < 40; i++) { c.fillStyle = ["#3f7d2f", "#4f8f3a", "#2f6a24"][i % 3]; c.beginPath(); c.arc(80 + rnd() * 160, 140 + rnd() * 150, 26 + rnd() * 20, 0, 7); c.fill(); }
    c.fillStyle = "#4a3426"; c.fillRect(150, 280, 18, 90); });
  const window_ = (g, x, y, z, ry, w = 3, h = 2.6) => { const fr = std({ color: "#ffffff" }), v = new THREE.Group();
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: outsideView() })); v.add(glass);
    for (const [bx, by, bw, bh] of [[0, h / 2, w + 0.2, 0.14], [0, -h / 2, w + 0.3, 0.2], [-w / 2, 0, 0.14, h], [w / 2, 0, 0.14, h], [0, 0, 0.1, h], [0, 0.1, w, 0.1]]) { const b = mesh(new THREE.BoxGeometry(bw, bh, 0.16), fr); b.position.set(bx, by, 0.05); v.add(b); }
    v.position.set(x, y, z); v.rotation.y = ry; g.add(v); return v; };

  // ---------------- kitchen ----------------
  const kitchen = () => {
    const g = room("#f4f3ef", std({ map: tex(512, 512, (c, w, h) => { for (let y = 0; y < h; y += 128) for (let x = 0; x < w; x += 128) { c.fillStyle = (x + y) % 256 ? "#e6e2da" : "#dcd7ce"; c.fillRect(x, y, 128, 128); c.strokeStyle = "#c9c4bb"; c.lineWidth = 3; c.strokeRect(x, y, 128, 128); } }, [6, 6]), roughness: 0.4 }));
    const mint = std({ color: "#8fb8a8", roughness: 0.35, metalness: 0.1 }), white = std({ color: "#f8f8f6", roughness: 0.5 }), counter = std({ color: "#34363a", roughness: 0.3 }), steel = std({ color: "#b8bcc2", metalness: 0.8, roughness: 0.25 });
    // upper cabinets (mint glass fronts) and lower run along the right wall
    for (let i = 0; i < 4; i++) { const c = mesh(rbox(1.5, 1.5, 0.7, 0.03), mint); c.position.set(6.6, 4.1, -4.2 + i * 1.6); c.rotation.y = -Math.PI / 2; g.add(c);
      const hd = mesh(new THREE.BoxGeometry(0.04, 0.5, 0.06), steel); hd.position.set(6.22, 3.8, -4.2 + i * 1.6 + 0.55); g.add(hd);
      const lc = mesh(rbox(1.5, 1.7, 1.2, 0.03), white); lc.position.set(6.4, 0.85, -4.2 + i * 1.6); lc.rotation.y = -Math.PI / 2; g.add(lc); }
    const top = mesh(new THREE.BoxGeometry(1.4, 0.12, 6.6), counter); top.position.set(6.3, 1.76, -1.8); g.add(top);
    const sink = mesh(new THREE.BoxGeometry(0.9, 0.05, 1.2), steel); sink.position.set(6.25, 1.83, -1.0); g.add(sink);
    const fridge = mesh(rbox(1.6, 4.2, 1.4, 0.08), std({ color: "#e8eaed", metalness: 0.4, roughness: 0.3 })); fridge.position.set(6.2, 2.1, 3.0); g.add(fridge);
    // back wall: window + shelf with plants
    window_(g, -1.5, 3.2, -5.88, 0);
    const shelf = mesh(new THREE.BoxGeometry(3, 0.1, 0.5), std({ map: wood("#b07a48", "rgba(60,30,10,0.5)") })); shelf.position.set(3.2, 3.6, -5.6); g.add(shelf);
    for (let i = 0; i < 3; i++) { const pot = mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.35, 16), std({ color: ["#e8e8e8", "#c97a4a", "#2f2f2f"][i] })); pot.position.set(2.4 + i * 0.8, 3.83, -5.6); g.add(pot);
      const pl = mesh(new THREE.IcosahedronGeometry(0.28, 1), std({ color: "#4f8f3a", flatShading: true })); pl.position.set(2.4 + i * 0.8, 4.2, -5.6); g.add(pl); }
    // dining table + chairs + pendant lamp
    const tw = wood("#8a5a36", "rgba(40,20,10,0.6)", [1, 1], 5);
    const table = mesh(rbox(5, 0.18, 2.6, 0.04), std({ map: tw, roughness: 0.55 })); table.position.set(0, 1.55, 0.5); g.add(table);
    for (const [x, z] of [[-2.2, -0.5], [2.2, -0.5], [-2.2, 1.5], [2.2, 1.5]]) { const l = mesh(new THREE.BoxGeometry(0.16, 1.5, 0.16), std({ map: tw })); l.position.set(x, 0.75, z); g.add(l); }
    for (const x of [-1.2, 1.2]) { const ch = new THREE.Group();
      const seat = mesh(rbox(1.1, 0.12, 1.0, 0.03), std({ map: tw })); seat.position.y = 0.95; ch.add(seat);
      for (let k = 0; k < 4; k++) { const sl = mesh(new THREE.BoxGeometry(0.08, 1.3, 0.06), std({ map: tw })); sl.position.set(-0.4 + k * 0.27, 1.65, -0.46); ch.add(sl); }
      const rail = mesh(new THREE.BoxGeometry(1.1, 0.12, 0.08), std({ map: tw })); rail.position.set(0, 2.3, -0.46); ch.add(rail);
      for (const [lx, lz] of [[-0.45, -0.4], [0.45, -0.4], [-0.45, 0.4], [0.45, 0.4]]) { const l = mesh(new THREE.BoxGeometry(0.08, 0.95, 0.08), std({ map: tw })); l.position.set(lx, 0.47, lz); ch.add(l); }
      ch.position.set(x, 0, -1.6); g.add(ch); }
    const mug = mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.26, 16), std({ color: "#e05a5a" })); mug.position.set(1.4, 1.77, 1.0); g.add(mug);
    const cord = mesh(new THREE.CylinderGeometry(0.015, 0.015, 2, 6), std({ color: "#222" })); cord.position.set(0, 5, 0.5); g.add(cord);
    const shadeL = mesh(new THREE.ConeGeometry(0.5, 0.45, 24, 1, true), std({ color: "#2a2a2a", side: THREE.DoubleSide })); shadeL.position.set(0, 3.9, 0.5); g.add(shadeL);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), new THREE.MeshBasicMaterial({ color: "#fff3cc" })); bulb.position.set(0, 3.72, 0.5); g.add(bulb);
    return { group: g, look: "indoor" };
  };

  // ---------------- bedroom ----------------
  const bedroom = () => {
    const g = room("#cfe0ee", std({ map: wood("#a87a50", "rgba(60,30,10,0.55)", [3, 3], 6), roughness: 0.6 }));
    window_(g, -2.6, 3.0, -5.88, 0, 3.2, 2.8);
    const curtain = mesh(new THREE.BoxGeometry(0.9, 4.2, 0.12), std({ map: tex(128, 256, (c, w, h) => { c.fillStyle = "#3f5fbf"; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { c.fillStyle = "rgba(0,0,0,0.15)"; c.fillRect(x, 0, 6, h); } }) })); curtain.position.set(-0.4, 3.0, -5.75); g.add(curtain);
    const rod = mesh(new THREE.CylinderGeometry(0.05, 0.05, 5.4), std({ color: "#2a2a2a", metalness: 0.6 })); rod.rotation.z = Math.PI / 2; rod.position.set(-2.4, 5.15, -5.7); g.add(rod);
    // bed: wooden frame with ball-top posts, mattress, green blanket, pillow
    const bw = std({ map: wood("#8a5a36", "rgba(40,20,10,0.6)"), roughness: 0.5 });
    const frame = mesh(rbox(3.4, 0.6, 5.2, 0.05), bw); frame.position.set(3.6, 0.6, -2.4); g.add(frame);
    const head = mesh(rbox(3.4, 2.2, 0.25, 0.05), bw); head.position.set(3.6, 1.6, -5.0); g.add(head);
    for (const x of [1.9, 5.3]) { const p = mesh(new THREE.CylinderGeometry(0.13, 0.15, 2.8, 12), bw); p.position.set(x, 1.4, -5.0); g.add(p); const ball = mesh(new THREE.SphereGeometry(0.22, 16, 12), bw); ball.position.set(x, 2.95, -5.0); g.add(ball); }
    const matt = mesh(rbox(3.2, 0.5, 5.0, 0.15), std({ color: "#f4f4f4" })); matt.position.set(3.6, 1.12, -2.4); g.add(matt);
    const blanket = mesh(rbox(3.3, 0.18, 3.6, 0.08), std({ map: tex(256, 256, noise("#5fd35a", ["#6ae065", "#52c04e"], 1500, 3)), roughness: 0.95 })); blanket.position.set(3.6, 1.42, -1.6); g.add(blanket);
    const pillow = mesh(rbox(2.2, 0.35, 0.9, 0.17), std({ color: "#ffffff" })); pillow.position.set(3.6, 1.5, -4.3); g.add(pillow);
    // nightstand + lamp, rug, shelf with books
    const ns = mesh(rbox(1.3, 1.3, 1.1, 0.04), std({ map: wood("#d2a86e", "rgba(90,50,20,0.4)") })); ns.position.set(0.9, 0.65, -4.9); g.add(ns);
    const drawer = mesh(new THREE.BoxGeometry(0.4, 0.06, 0.05), std({ color: "#555" })); drawer.position.set(0.9, 0.9, -4.33); g.add(drawer);
    const lb = mesh(new THREE.CylinderGeometry(0.25, 0.3, 0.5, 20), std({ color: "#f0f0f0" })); lb.position.set(0.9, 1.55, -4.9); g.add(lb);
    const ls = mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.55, 20), std({ color: "#ffffff", emissive: "#fff2d0", emissiveIntensity: 0.25 })); ls.position.set(0.9, 2.05, -4.9); g.add(ls);
    const rug = mesh(new THREE.PlaneGeometry(6, 4.4), std({ map: tex(256, 256, (c, w, h) => { c.fillStyle = "#9aa0a8"; c.fillRect(0, 0, w, h); c.strokeStyle = "#c2c6cc"; c.lineWidth = 10; c.strokeRect(14, 14, w - 28, h - 28); for (let i = 0; i < 1500; i++) { c.fillStyle = rnd() < 0.5 ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.08)"; c.fillRect(rnd() * w, rnd() * h, 2, 2); } }), roughness: 1 }), false);
    rug.rotation.x = -Math.PI / 2; rug.position.set(-0.6, 0.02, 1.0); g.add(rug);
    const shelf = mesh(new THREE.BoxGeometry(2.6, 0.1, 0.5), bw); shelf.position.set(-5.0, 3.6, -5.6); g.add(shelf);
    for (let i = 0; i < 8; i++) { const b = mesh(new THREE.BoxGeometry(0.18, 0.5 + rnd() * 0.25, 0.4), std({ color: ["#c0392b", "#2f7dd6", "#f1c40f", "#3fb24a", "#9a5ad6"][i % 5] })); b.position.set(-6.0 + i * 0.24, 3.9, -5.6); g.add(b); }
    return { group: g, look: "indoor" };
  };



  // ---------------- bright toy town: colourful houses, bunting, balloons, lollipop trees, flower beds ----------------
  const lollipop = (s = 1, col = "#3fcf4a") => { const g = new THREE.Group();
    const tr = mesh(new THREE.CylinderGeometry(0.16 * s, 0.22 * s, 2.4 * s, 10), std({ color: "#8a5a36", roughness: 0.7 })); tr.position.y = 1.2 * s; g.add(tr);
    const crown = mesh(new THREE.SphereGeometry(1.5 * s, 24, 18), std({ color: col, roughness: 0.55 })); crown.position.y = 3.3 * s; g.add(crown);
    for (let i = 0; i < 4; i++) { const b = mesh(new THREE.SphereGeometry((0.7 + rnd() * 0.3) * s, 18, 14), std({ color: col, roughness: 0.55 })); const a = rnd() * 6.28; b.position.set(Math.cos(a) * 1.1 * s, (2.8 + rnd() * 1.2) * s, Math.sin(a) * 1.1 * s); g.add(b); }
    return g; };
  const house = (w, h, d, wall, roof, trim = "#ffffff", door = "#e0463a") => { const g = new THREE.Group();
    const body = mesh(rbox(w, h, d, 0.08), std({ color: wall, roughness: 0.6 })); body.position.y = h / 2; g.add(body);
    const rf = new THREE.Shape(); rf.moveTo(-w / 2 - 0.4, 0); rf.lineTo(0, h * 0.45); rf.lineTo(w / 2 + 0.4, 0); rf.closePath();
    const r = mesh(new THREE.ExtrudeGeometry(rf, { depth: d + 0.6, bevelEnabled: false }), std({ color: roof, roughness: 0.5 })); r.position.set(0, h, -d / 2 - 0.3); g.add(r);
    const tm = std({ color: trim, roughness: 0.5 }), glass = std({ color: "#9fd8ff", roughness: 0.1, metalness: 0.2, emissive: "#5fb8ff", emissiveIntensity: 0.15 });
    const win = (x, y) => { const f = mesh(rbox(1.2, 1.3, 0.12, 0.03), tm); f.position.set(x, y, d / 2 + 0.04); g.add(f); const gl = mesh(new THREE.BoxGeometry(1.0, 1.1, 0.06), glass); gl.position.set(x, y, d / 2 + 0.09); g.add(gl);
      const bar = mesh(new THREE.BoxGeometry(0.06, 1.1, 0.07), tm); bar.position.set(x, y, d / 2 + 0.11); g.add(bar); const box = mesh(rbox(1.3, 0.25, 0.35, 0.05), std({ color: "#ff8fc0" })); box.position.set(x, y - 0.75, d / 2 + 0.2); g.add(box);
      for (let k = 0; k < 4; k++) { const fl = mesh(new THREE.SphereGeometry(0.11, 10, 8), std({ color: ["#ff5a7a", "#ffd23f", "#ffffff", "#a070ff"][k] })); fl.position.set(x - 0.45 + k * 0.3, y - 0.55, d / 2 + 0.25); g.add(fl); } };
    for (const x of [-w / 4 - 0.3, w / 4 + 0.3]) { win(x, h * 0.68); if (h > 5) win(x, h * 0.3 + 0.2); }
    const dr = mesh(rbox(1.1, 2.1, 0.15, 0.05), std({ color: door, roughness: 0.4 })); dr.position.set(h > 5 ? 0 : -w / 4 - 0.3, 1.05, d / 2 + 0.05); if (h <= 5) dr.position.x = 0; g.add(dr);
    const knob = mesh(new THREE.SphereGeometry(0.07, 10, 8), std({ color: "#ffd23f", metalness: 0.6, roughness: 0.3 })); knob.position.set(dr.position.x + 0.35, 1.05, d / 2 + 0.15); g.add(knob);
    return g; };
  const bunting = (g, a, b, sag = 0.8, n = 16) => { const cols = ["#ff4f6d", "#ffd23f", "#3fb6ff", "#5ee05a", "#b06cff", "#ff8a3a"];
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute([-0.22, 0, 0, 0.22, 0, 0, 0, -0.5, 0], 3)); geo.computeVertexNormals();
    const pts = []; for (let i = 0; i <= 40; i++) { const k = i / 40; pts.push(new THREE.Vector3(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k - Math.sin(k * Math.PI) * sag, a.z + (b.z - a.z) * k)); }
    const line = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.02, 4), std({ color: "#ffffff" })); g.add(line);
    for (let i = 1; i < n; i++) { const k = i / n, p = new THREE.Vector3(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k - Math.sin(k * Math.PI) * sag, a.z + (b.z - a.z) * k);
      const f = new THREE.Mesh(geo, std({ color: cols[i % cols.length], side: THREE.DoubleSide, roughness: 0.6 })); f.position.copy(p); f.lookAt(p.x + (b.z - a.z), p.y, p.z - (b.x - a.x)); g.add(f); } };
  const balloon = (g, x, y, z, col) => { const b = mesh(new THREE.SphereGeometry(0.45, 20, 16), std({ color: col, roughness: 0.25, metalness: 0.1 })); b.scale.y = 1.18; b.position.set(x, y, z); g.add(b);
    const s2 = mesh(new THREE.CylinderGeometry(0.006, 0.006, 2.2), std({ color: "#ffffff" })); s2.position.set(x, y - 1.6, z); g.add(s2); return b; };
  const town = () => {
    const g = new THREE.Group();
    const lawn = mesh(new THREE.PlaneGeometry(400, 400), std({ map: tex(512, 512, noise("#5ad94c", ["#66e658", "#4fcc42", "#72ee62"], 2500, 4), [80, 80]), roughness: 0.9 }), false); lawn.rotation.x = -Math.PI / 2; g.add(lawn);
    const road = mesh(new THREE.PlaneGeometry(7, 300), std({ color: "#5a5f6a", roughness: 0.85 }), false); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.02, -100); g.add(road);
    for (let z = 40; z > -240; z -= 4) { const l = mesh(new THREE.PlaneGeometry(0.22, 2), std({ color: "#ffffff" }), false); l.rotation.x = -Math.PI / 2; l.position.set(0, 0.03, z); g.add(l); }
    const walkT = tex(256, 256, (c, w, h) => { for (let y = 0; y < h; y += 64) for (let x = 0; x < w; x += 64) { c.fillStyle = (x + y) % 128 ? "#f2ede4" : "#e6e0d6"; c.fillRect(x + 2, y + 2, 60, 60); } }, [2, 80]);
    for (const s2 of [-1, 1]) { const wk = mesh(new THREE.BoxGeometry(4, 0.2, 300), std({ map: walkT, roughness: 0.8 }), false); wk.position.set(s2 * 5.5, 0.1, -100); g.add(wk);
      const curb = mesh(new THREE.BoxGeometry(0.25, 0.26, 300), std({ color: "#ffffff" }), false); curb.position.set(s2 * 3.6, 0.13, -100); g.add(curb); }
    const PAL = [["#7fc8ff", "#3f6fd8"], ["#ffb0d0", "#e0457a"], ["#fff0a0", "#ff8a3a"], ["#b8f0c0", "#2fae6a"], ["#d8c0ff", "#7a4fd8"], ["#ffd0a8", "#c0563a"]];
    let k = 0;
    for (const s2 of [-1, 1]) for (let z = 18; z > -150; z -= 11) { const [wall, roof] = PAL[k++ % PAL.length], tall = rnd() < 0.4;
      const h2 = house(7, tall ? 6.5 : 4.4, 6, wall, roof, "#ffffff", ["#e0463a", "#3fb6ff", "#ffd23f", "#5ee05a"][k % 4]); h2.position.set(s2 * 13, 0, z); h2.rotation.y = -s2 * Math.PI / 2; g.add(h2);
      for (let f = 0; f < 9; f++) { const post = mesh(rbox(0.16, 0.9, 0.08, 0.03), std({ color: "#ffffff" })); post.position.set(s2 * 8.2, 0.45, z - 4 + f); g.add(post); }
      const rail = mesh(new THREE.BoxGeometry(0.06, 0.1, 9), std({ color: "#ffffff" })); rail.position.set(s2 * 8.2, 0.7, z); g.add(rail);
      add(g, lollipop(0.8 + rnd() * 0.3, ["#3fcf4a", "#5ee05a", "#2fbf6a"][k % 3]), s2 * (9.4 + rnd()), 0, z - 5.5);
      for (let f = 0; f < 6; f++) { const fl = mesh(new THREE.SphereGeometry(0.18, 10, 8), std({ color: ["#ff5a7a", "#ffd23f", "#ffffff", "#a070ff", "#ff8a3a"][(f + k) % 5] })); fl.position.set(s2 * (8.8 + rnd() * 0.5), 0.2, z - 2 + f * 0.7); g.add(fl); } }
    // street lamps + bunting strung across the street, balloons
    const lampM = std({ color: "#2f3a5a", metalness: 0.4, roughness: 0.4 });
    for (let z = 10; z > -150; z -= 14) for (const s2 of [-1, 1]) { const p = mesh(new THREE.CylinderGeometry(0.1, 0.13, 5, 10), lampM); p.position.set(s2 * 4.2, 2.5, z); g.add(p);
      const lamp = mesh(new THREE.SphereGeometry(0.32, 16, 12), std({ color: "#fff6d8", emissive: "#ffe7a0", emissiveIntensity: 0.6 })); lamp.position.set(s2 * 4.2, 5.15, z); g.add(lamp); }
    for (let z = 10; z > -150; z -= 14) bunting(g, new THREE.Vector3(-4.2, 4.9, z), new THREE.Vector3(4.2, 4.9, z), 0.9);
    for (let z = 10; z > -150; z -= 14) bunting(g, new THREE.Vector3(-4.2, 4.9, z), new THREE.Vector3(-4.2, 4.9, z - 14), 0.7, 14);
    const BAL = ["#ff4f6d", "#ffd23f", "#3fb6ff", "#b06cff", "#5ee05a"];
    for (let i = 0; i < 14; i++) balloon(g, (rnd() < 0.5 ? -1 : 1) * (6 + rnd() * 2), 3.4 + rnd() * 1.5, 8 - rnd() * 70, BAL[i % 5]);
    clouds(g, 14, 45, -60);
    return { group: g, look: "toy" };
  };
  // ---------------- open-plan office with a skyline window wall ----------------
  const office = () => {
    const carpet = tex(512, 512, (c, w, h) => { for (let y = 0; y < h; y += 128) for (let x = 0; x < w; x += 128) { c.fillStyle = (x + y) % 256 ? "#6fd6c8" : "#5ec8ba"; c.fillRect(x, y, 128, 128); }
      for (let i = 0; i < 9000; i++) { c.fillStyle = rnd() < 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)"; c.fillRect(rnd() * w, rnd() * h, 2, 2); } }, [8, 8]);
    const g = room("#fff3dc", std({ map: carpet, roughness: 1 }), 18, 16, 6);
    // window wall (back): skyline view behind mullions
    const sky = tex(1024, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#4f86d8"); gr.addColorStop(1, "#cfe3f8"); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 26; i++) { const bw = 40 + rnd() * 70, bh = 120 + rnd() * 330, x = rnd() * w; c.fillStyle = ["#8aa2c4", "#9fb4d2", "#7890b4", "#b4c4dc"][i % 4]; c.fillRect(x, h - bh, bw, bh);
        c.fillStyle = "rgba(255,255,255,0.35)"; for (let yy = h - bh + 8; yy < h - 6; yy += 14) for (let xx = x + 5; xx < x + bw - 6; xx += 10) if (rnd() < 0.7) c.fillRect(xx, yy, 5, 7); } });
    const view = new THREE.Mesh(new THREE.PlaneGeometry(17.6, 4.4), new THREE.MeshBasicMaterial({ map: sky })); view.position.set(0, 3.1, -7.85); g.add(view);
    const mull = std({ color: "#3a3f48", metalness: 0.5, roughness: 0.4 });
    for (let x = -8.8; x <= 8.8; x += 2.2) { const m = mesh(new THREE.BoxGeometry(0.12, 4.6, 0.12), mull, false); m.position.set(x, 3.1, -7.8); g.add(m); }
    for (const y of [0.85, 5.35]) { const m = mesh(new THREE.BoxGeometry(17.8, 0.14, 0.14), mull, false); m.position.set(0, y, -7.8); g.add(m); }
    // ceiling light panels
    for (const x of [-4.5, 0, 4.5]) for (const z of [-4, 1, 5]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.0), new THREE.MeshBasicMaterial({ color: "#fffdf4", toneMapped: false })); l.rotation.x = Math.PI / 2; l.position.set(x, 5.88, z); g.add(l); }
    // cubicle desks: white top, fabric partitions, flat monitors, office chairs
    const fabrics = ["#ff9fb0", "#ffd36a", "#9fd0ff"].map((c0) => std({ map: tex(128, 128, noise(c0, ["#ffffff", c0], 500, 2)), roughness: 0.9 })), top = std({ color: "#ffffff", roughness: 0.4 }), metal = std({ color: "#c8ccd4", metalness: 0.6, roughness: 0.3 }), black = std({ color: "#7a5ad8", roughness: 0.4 });
    let fi = 0;
    const desk = (x, z, ry = 0) => { const d = new THREE.Group(), fabric = fabrics[fi++ % 3];
      const t = mesh(rbox(3.0, 0.1, 1.5, 0.02), top); t.position.y = 1.5; d.add(t);
      for (const sx of [-1.4, 1.4]) { const l = mesh(new THREE.BoxGeometry(0.08, 1.5, 1.3), metal); l.position.set(sx, 0.75, 0); d.add(l); }
      const back = mesh(rbox(3.2, 2.4, 0.12, 0.04), fabric); back.position.set(0, 1.2, -0.8); d.add(back);
      const side = mesh(rbox(0.12, 2.4, 1.6, 0.04), fabric); side.position.set(-1.6, 1.2, 0); d.add(side);
      const mon = mesh(rbox(1.3, 0.8, 0.06, 0.02), black); mon.position.set(0.2, 2.15, -0.45); d.add(mon);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.7), new THREE.MeshStandardMaterial({ color: "#9cc6ff", emissive: "#6fa8ff", emissiveIntensity: 0.6, roughness: 0.3 })); scr.position.set(0.2, 2.15, -0.415); d.add(scr);
      const st = mesh(new THREE.BoxGeometry(0.08, 0.4, 0.08), black); st.position.set(0.2, 1.72, -0.5); d.add(st);
      const kb = mesh(rbox(0.9, 0.04, 0.3, 0.01), std({ color: "#e8e8e8" })); kb.position.set(0.1, 1.57, 0.1); d.add(kb);
      const mug = mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.22, 14), std({ color: ["#e05a5a", "#3a7bd5", "#f2c94c"][Math.floor(rnd() * 3)] })); mug.position.set(-0.9, 1.66, 0.1); d.add(mug);
      const chair = new THREE.Group(); const seat = mesh(rbox(0.95, 0.15, 0.9, 0.06), black); seat.position.y = 0.95; chair.add(seat);
      const cb = mesh(rbox(0.95, 1.1, 0.14, 0.08), black); cb.position.set(0, 1.6, 0.45); chair.add(cb);
      const post = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.8), metal); post.position.y = 0.45; chair.add(post);
      for (let k = 0; k < 5; k++) { const leg = mesh(new THREE.BoxGeometry(0.06, 0.05, 0.5), metal); const a = (k / 5) * Math.PI * 2; leg.position.set(Math.sin(a) * 0.25, 0.08, Math.cos(a) * 0.25); leg.rotation.y = a; chair.add(leg); }
      chair.position.set(0.1, 0, 1.1); d.add(chair);
      d.position.set(x, 0, z); d.rotation.y = ry; g.add(d); return d; };
    const desks = [desk(-4.2, -3.6), desk(0, -3.6), desk(-4.2, 2.2), desk(4.2, 2.2)];
    // glass conference room (right back corner) with a long table and chairs
    const conf = new THREE.Group(); conf.position.set(5.4, 0, -4.9); g.add(conf);
    const glassM = new THREE.MeshStandardMaterial({ color: "#d8f2ff", transparent: true, opacity: 0.1, roughness: 0.05, metalness: 0.1, depthWrite: false });
    for (const [x, z, w2, ry] of [[-3.3, 0, 5.6, Math.PI / 2], [0, 2.8, 6.6, 0]]) { const gl = new THREE.Mesh(new THREE.PlaneGeometry(w2, 4.2), glassM); gl.position.set(x, 2.1, z); gl.rotation.y = ry; conf.add(gl);
      const fr = mesh(new THREE.BoxGeometry(ry ? 0.1 : w2, 0.12, ry ? w2 : 0.1), std({ color: "#ffffff" })); fr.position.set(x, 4.2, z); conf.add(fr); }
    const ctab = mesh(rbox(2.4, 0.16, 4.2, 0.06), std({ color: "#ffffff", roughness: 0.3 })); ctab.position.set(0.2, 1.45, -0.1); conf.add(ctab);
    const cleg = mesh(new THREE.BoxGeometry(0.4, 1.4, 3.0), std({ color: "#ff8fc0" })); cleg.position.set(0.2, 0.7, -0.1); conf.add(cleg);
    const board = mesh(rbox(2.6, 1.6, 0.08, 0.04), std({ color: "#ffffff" })); board.position.set(0.2, 2.9, -2.6); conf.add(board);
    const chart = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.3), std({ map: tex(256, 144, (c, w, h) => { c.fillStyle = "#fff"; c.fillRect(0, 0, w, h); const cols = ["#ff4f6d", "#ffd23f", "#3fb6ff", "#5ee05a"]; for (let i = 0; i < 4; i++) { c.fillStyle = cols[i]; const bh = 30 + i * 22; c.fillRect(30 + i * 52, h - 14 - bh, 36, bh); } c.strokeStyle = "#333"; c.lineWidth = 3; c.beginPath(); c.moveTo(20, h - 12); c.lineTo(w - 10, h - 12); c.stroke(); }) })); chart.position.set(0.2, 2.9, -2.55); conf.add(chart);
    // door pivots (left wall) and a wall clock — the page animates them
    const doors = [];
    // plants, water cooler, printer
    for (const [x, z] of [[-8, -6.8], [8, -6.8], [-8, 5]]) { const pot = mesh(new THREE.CylinderGeometry(0.4, 0.32, 0.8, 16), std({ color: "#f4f4f4" })); pot.position.set(x, 0.4, z); g.add(pot);
      for (let k = 0; k < 7; k++) { const lf = mesh(new THREE.IcosahedronGeometry(0.45 + rnd() * 0.2, 1), std({ color: "#3f8a3a", flatShading: true })); lf.position.set(x + (rnd() - 0.5) * 0.7, 1.2 + rnd() * 1.2, z + (rnd() - 0.5) * 0.7); g.add(lf); } }
    const cooler = mesh(rbox(0.7, 1.4, 0.7, 0.05), std({ color: "#f2f2f2" })); cooler.position.set(7.8, 0.7, 0); g.add(cooler);
    const bottle = mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.8, 20), std({ color: "#8fc8ff", transparent: true, opacity: 0.6, roughness: 0.1 })); bottle.position.set(7.8, 1.8, 0); g.add(bottle);
    // double doors on the left wall (for later: the elephants)
    const doorM = std({ color: "#c9a77a", roughness: 0.6 });
    for (const s2 of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(-8.8, 0, s2 * 1.52); g.add(piv); const d = mesh(rbox(0.12, 3.6, 1.5, 0.03), doorM); d.position.set(0, 1.8, -s2 * 0.75); piv.add(d);
      const h = mesh(new THREE.BoxGeometry(0.1, 0.5, 0.06), metal); h.position.set(0.1, 1.8, -s2 * 1.3); piv.add(h); piv.userData.s = s2; doors.push(piv); }
    const frameD = mesh(new THREE.BoxGeometry(0.2, 0.3, 3.4), std({ color: "#ffffff" })); frameD.position.set(-8.8, 3.75, 0); g.add(frameD);
    const clock = new THREE.Mesh(new THREE.CircleGeometry(0.7, 40), new THREE.MeshBasicMaterial({ color: "#ffffff" })); clock.position.set(-8.86, 4.7, -3.6); clock.rotation.y = Math.PI / 2; g.add(clock);
    const rim = mesh(new THREE.TorusGeometry(0.72, 0.07, 10, 40), std({ color: "#ff4f6d" })); rim.position.copy(clock.position); rim.rotation.y = Math.PI / 2; g.add(rim);
    return { group: g, look: "toyIndoor", desks, doors, clock, conf };
  };
  const tick = (t) => { UNIFORMS.uTime.value = t; };
  return { court, city, kitchen, bedroom, office, town, house, lollipop, bunting, balloon, LOOKS, tick };
}
