// Toy-style animals for the blocky shorts: elephant, rhino, monkey; plus a toy car. Own designs, rounded "vinyl toy" look.
// const Z = makeAnimals(THREE); const e = Z.elephant(); scene.add(e.root); Z.poseElephant(e, {...}, t)
import { RoundedBoxGeometry } from "./RoundedBoxGeometry.js";

export function makeAnimals(THREE) {
  const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0, ...o });
  const mesh = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; return m; };
  const rbox = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 4, r);
  const tex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const FACE = new Map();
  /** big cartoon eyes on a transparent decal; mood: open | sleep | happy | shock */
  const eyes = (mood, iris = "#2a1a10") => { const k = mood + iris; if (FACE.has(k)) return FACE.get(k);
    const t = tex(512, 256, (g) => { g.lineCap = "round"; g.strokeStyle = "#141014"; g.lineWidth = 14;
      for (const x of [140, 372]) {
        if (mood === "sleep") { g.beginPath(); g.arc(x, 110, 46, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
        else if (mood === "happy") { g.beginPath(); g.arc(x, 150, 46, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); }
        else { const r = mood === "shock" ? 74 : 62; g.fillStyle = "#fff"; g.beginPath(); g.ellipse(x, 128, r * 0.85, r, 0, 0, 7); g.fill(); g.stroke();
          g.fillStyle = iris; g.beginPath(); g.arc(x + 6, 136, mood === "shock" ? 18 : 30, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x - 6, 122, 10, 0, 7); g.fill(); } } });
    FACE.set(k, t); return t; };
  const decal = (w, h, map) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }));
  const leg = (parent, mat, x, z, h, r, foot) => { const g = new THREE.Group(); g.position.set(x, h, z); parent.add(g);
    const l = mesh(rbox(r, h, r, r * 0.3), mat); l.position.y = -h / 2; g.add(l); if (foot) { const f = mesh(rbox(r * 1.06, 0.14, r * 1.06, 0.05), foot); f.position.y = -h + 0.07; g.add(f); } return g; };

  // ---------------- elephant ----------------
  const elephant = (o = {}) => {
    const col = o.color ?? "#9fb4d8", skin = std({ color: col, roughness: 0.55 }), inner = std({ color: o.ear ?? "#f2a8c4", roughness: 0.6 }), ivory = std({ color: "#fff8e8", roughness: 0.35 }), toe = std({ color: "#eef2fa" });
    const E = { root: new THREE.Group(), legs: [] }, r = E.root;
    const body = mesh(rbox(2.4, 2.0, 3.4, 0.6), skin); body.position.y = 2.6; r.add(body);
    for (const [x, z] of [[-0.75, 1.15], [0.75, 1.15], [-0.75, -1.15], [0.75, -1.15]]) E.legs.push(leg(r, skin, x, z, 1.8, 0.75, toe));
    const head = new THREE.Group(); head.position.set(0, 3.4, 1.9); r.add(head); E.head = head;
    head.add(mesh(rbox(1.9, 1.8, 1.5, 0.55), skin));
    E.eyes = decal(1.3, 0.65, eyes("open")); E.eyes.position.set(0, 0.25, 0.77); head.add(E.eyes);
    E.ears = [-1, 1].map((s) => { const ear = new THREE.Group(); ear.position.set(s * 0.9, 0.2, -0.1); head.add(ear);
      const e = mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.14, 28), skin); e.rotation.z = Math.PI / 2; e.scale.set(1, 1, 1.15); e.position.set(s * 0.12, 0, -0.35); ear.add(e);
      const ei = mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.05, 28), inner); ei.rotation.z = Math.PI / 2; ei.position.set(s * 0.21, 0, -0.35); ear.add(ei); return ear; });
    // trunk: chain of shrinking segments
    E.trunk = []; let parent = head, y0 = -0.3, z0 = 0.75;
    for (let i = 0; i < 6; i++) { const seg = new THREE.Group(); seg.position.set(0, y0, z0); parent.add(seg); const rr = 0.34 - i * 0.035;
      const m = mesh(new THREE.CylinderGeometry(rr, rr + 0.03, 0.42, 14), skin); m.position.y = -0.2; seg.add(m); E.trunk.push(seg); parent = seg; y0 = -0.38; z0 = 0; }
    for (const s of [-1, 1]) { const tk = mesh(new THREE.ConeGeometry(0.12, 0.7, 12), ivory); tk.position.set(s * 0.5, -0.65, 0.6); tk.rotation.x = 2.2; head.add(tk); }
    const tail = mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.9, 8), skin); tail.position.set(0, 2.6, -1.95); tail.rotation.x = -0.4; r.add(tail);
    if (o.hat) { const h = mesh(new THREE.ConeGeometry(0.45, 0.9, 20), std({ color: o.hat })); h.position.set(0.3, 1.25, -0.1); h.rotation.z = -0.25; head.add(h); }
    return E;
  };
  const poseElephant = (E, p, t) => { const w = p.walk ?? 0, ph = (p.ph ?? 0) + t * 3.2;
    E.root.position.set(p.pos[0], p.y ?? 0, p.pos[1]); E.root.rotation.y = p.yaw ?? 0; E.root.scale.setScalar(p.scale ?? 1);
    E.legs.forEach((l, i) => { l.rotation.x = Math.sin(ph + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.35 * w; });
    E.root.children[0].position.y = 2.6 + Math.abs(Math.sin(ph)) * 0.08 * w;
    E.trunk.forEach((s, i) => { s.rotation.x = -0.12 * i * (p.trunkUp ?? 0) * 1.6 + Math.sin(t * 2.2 + i * 0.6 + (p.ph ?? 0)) * 0.08 + (p.trunkUp ? -0.15 : 0.05); });
    E.ears.forEach((e, i) => { e.rotation.y = (i ? -1 : 1) * (0.15 + Math.sin(t * 3 + (p.ph ?? 0)) * 0.12); });
    E.head.rotation.set(p.nod ?? 0, p.turn ?? 0, 0); E.eyes.material.map = eyes(p.mood ?? "open"); };

  // ---------------- rhino ----------------
  const rhino = (o = {}) => {
    const skin = std({ color: o.color ?? "#b8aab4", roughness: 0.55 }), horn = std({ color: "#fff3dc", roughness: 0.35 }), toe = std({ color: "#7a6a74" });
    const R = { root: new THREE.Group(), legs: [] }, r = R.root;
    const body = mesh(rbox(2.2, 1.7, 3.2, 0.55), skin); body.position.y = 2.0; r.add(body); R.body = body;
    for (const [x, z] of [[-0.7, 1.0], [0.7, 1.0], [-0.7, -1.0], [0.7, -1.0]]) R.legs.push(leg(r, skin, x, z, 1.25, 0.6, toe));
    const head = new THREE.Group(); head.position.set(0, 2.25, 1.85); r.add(head); R.head = head;
    head.add(mesh(rbox(1.4, 1.2, 1.5, 0.42), skin));
    const snout = mesh(rbox(1.1, 0.8, 0.6, 0.3), skin); snout.position.set(0, -0.2, 0.85); head.add(snout);
    const h1 = mesh(new THREE.ConeGeometry(0.22, 0.95, 16), horn); h1.position.set(0, 0.45, 1.05); h1.rotation.x = 0.35; head.add(h1);
    const h2 = mesh(new THREE.ConeGeometry(0.14, 0.45, 14), horn); h2.position.set(0, 0.5, 0.55); h2.rotation.x = 0.2; head.add(h2);
    for (const s of [-1, 1]) { const ear = mesh(new THREE.ConeGeometry(0.16, 0.42, 10), skin); ear.position.set(s * 0.52, 0.72, -0.35); ear.rotation.z = -s * 0.4; head.add(ear); }
    R.eyes = decal(1.0, 0.5, eyes("open")); R.eyes.position.set(0, 0.25, 0.76); head.add(R.eyes);
    if (o.tie) { const tie = mesh(rbox(0.3, 0.9, 0.06, 0.05), std({ color: o.tie })); tie.position.set(0, -0.75, 0.6); tie.rotation.x = 0.15; head.add(tie); }
    if (o.glasses) { const gm = std({ color: "#141414", roughness: 0.2 }); for (const s of [-1, 1]) { const l = mesh(new THREE.TorusGeometry(0.16, 0.04, 8, 18), gm); l.position.set(s * 0.25, 0.25, 0.79); head.add(l); } }
    return R;
  };
  const poseRhino = (R, p, t) => { const w = p.walk ?? 0, ph = (p.ph ?? 0) + t * 3.6;
    R.root.position.set(p.pos[0], p.y ?? 0, p.pos[1]); R.root.rotation.y = p.yaw ?? 0; R.root.scale.setScalar(p.scale ?? 1);
    R.legs.forEach((l, i) => { l.rotation.x = (p.sit ? -1.2 * (i < 2 ? 1 : 0) : Math.sin(ph + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.4 * w); });
    R.body.rotation.x = p.sit ? -0.35 : 0; R.head.rotation.set((p.nod ?? 0) + Math.sin(t * 1.5 + (p.ph ?? 0)) * 0.04, p.turn ?? 0, 0); R.eyes.material.map = eyes(p.mood ?? "open"); };

  // ---------------- monkey ----------------
  const MON = { fur: std({ color: "#9a5f34", roughness: 0.75 }), face: std({ color: "#f3cfa2", roughness: 0.6 }), dark: std({ color: "#6a3f22", roughness: 0.7 }) };
  const monkeyFace = (mood) => { const k = "m" + mood; if (FACE.has(k)) return FACE.get(k);
    const t = tex(512, 512, (g) => { g.lineCap = "round"; g.strokeStyle = "#141014"; g.lineWidth = 16;
      for (const x of [170, 342]) { if (mood === "happy") { g.beginPath(); g.arc(x, 220, 44, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); }
        else { g.fillStyle = "#fff"; g.beginPath(); g.ellipse(x, 200, 56, 66, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#2a1408"; g.beginPath(); g.arc(x + 4, 212, 30, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x - 8, 196, 10, 0, 7); g.fill(); } }
      g.fillStyle = "#5a2e18"; for (const x of [236, 276]) { g.beginPath(); g.ellipse(x, 318, 10, 7, 0, 0, 7); g.fill(); }
      g.fillStyle = "#3a1018"; g.beginPath(); g.moveTo(150, 360); g.quadraticCurveTo(256, 380, 362, 360); g.quadraticCurveTo(256, 470, 150, 360); g.fill();
      g.save(); g.clip(); g.fillStyle = "#fff"; g.fillRect(150, 350, 212, 24); g.fillStyle = "#e86a7a"; g.beginPath(); g.ellipse(256, 450, 60, 34, 0, 0, 7); g.fill(); g.restore(); });
    FACE.set(k, t); return t; };
  const monkey = (o = {}) => {
    const M = { root: new THREE.Group() }, r = M.root, f = MON.fur;
    const body = mesh(rbox(0.8, 0.9, 0.55, 0.25), f); body.position.y = 1.15; r.add(body);
    const belly = mesh(rbox(0.56, 0.62, 0.1, 0.1), MON.face); belly.position.set(0, 1.12, 0.26); r.add(belly);
    M.legs = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 0.22, 0.72, 0); r.add(g); const l = mesh(rbox(0.28, 0.66, 0.3, 0.12), f); l.position.y = -0.33; g.add(l);
      const ft = mesh(rbox(0.3, 0.12, 0.42, 0.06), MON.face); ft.position.set(0, -0.66, 0.06); g.add(ft); return g; });
    M.arms = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 0.5, 1.5, 0); r.add(g); const a = mesh(rbox(0.24, 0.95, 0.24, 0.11), f); a.position.y = -0.45; g.add(a);
      const h = mesh(new THREE.SphereGeometry(0.15, 14, 10), MON.face); h.position.y = -0.95; g.add(h); return g; });
    const head = new THREE.Group(); head.position.y = 2.02; r.add(head); M.head = head;
    head.add(mesh(rbox(0.92, 0.82, 0.8, 0.36), f));
    const plate = mesh(new THREE.SphereGeometry(0.42, 24, 16), MON.face); plate.scale.set(1.0, 0.85, 0.42); plate.position.set(0, -0.06, 0.3); head.add(plate);
    M.face = decal(0.78, 0.78, monkeyFace("open")); M.face.position.set(0, -0.02, 0.48); head.add(M.face);
    for (const s of [-1, 1]) { const e = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 18), f); e.rotation.z = Math.PI / 2; e.position.set(s * 0.5, 0.05, 0); head.add(e);
      const ei = mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.09, 18), MON.face); ei.rotation.z = Math.PI / 2; ei.position.set(s * 0.52, 0.05, 0.01); head.add(ei); }
    const pts = []; for (let i = 0; i <= 12; i++) { const k = i / 12; pts.push(new THREE.Vector3(0, 0.9 + Math.sin(k * 3.6) * 0.5, -0.3 - k * 0.6 + Math.sin(k * 6) * 0.05)); }
    const tail = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.06, 6), f); r.add(tail);
    if (o.tie) { const tie = mesh(rbox(0.2, 0.62, 0.04, 0.03), std({ color: o.tie, roughness: 0.4 })); tie.position.set(0, 1.18, 0.33); r.add(tie); M.tie = tie;
      const knot = mesh(rbox(0.16, 0.14, 0.06, 0.03), std({ color: o.tie })); knot.position.set(0, 1.52, 0.32); r.add(knot); M.knot = knot; }
    if (o.shades) { const gm = std({ color: "#121212", roughness: 0.1, metalness: 0.5 }); const sh = mesh(rbox(0.74, 0.16, 0.06, 0.04), gm); sh.position.set(0, 0.08, 0.5); head.add(sh); M.shades = sh; }
    return M;
  };
  /** p: pos, yaw, y, act: run|sit|wave|drink|idle|drive, ph, mood */
  const poseMonkey = (M, p, t) => { const ph = (p.ph ?? 0), a = p.act ?? "idle", u = t * 1 + ph;
    M.root.position.set(p.pos[0], (p.y ?? 0), p.pos[1]); M.root.rotation.set(0, p.yaw ?? 0, 0); M.root.scale.setScalar(p.scale ?? 1);
    let la = [0, 0.2], ra = [0, 0.2], ll = 0, rl = 0, hop = 0, hr = [0, 0, 0];
    if (a === "run") { const w = Math.sin(u * 15); ll = w * 0.8; rl = -w * 0.8; la = [-w * 1.0, 0.3]; ra = [w * 1.0, 0.3]; hop = Math.abs(Math.cos(u * 15)) * 0.25; }
    else if (a === "wave") { ra = [-0.2, 2.6 + Math.sin(u * 12) * 0.35]; la = [0, 0.25]; hop = Math.abs(Math.sin(u * 6)) * 0.05; hr = [0, 0, Math.sin(u * 6) * 0.12]; }
    else if (a === "drink") { const s = Math.max(0, Math.sin(u * 2.4)); ra = [-1.6 - s * 0.6, -0.3]; hr = [-0.25 * s, 0, 0]; }
    else if (a === "drive") { la = [-1.3, 0.1 + Math.sin(u * 5) * 0.15]; ra = [-1.3, 0.1 - Math.sin(u * 5) * 0.15]; ll = rl = -1.4; hr = [0, Math.sin(u * 2) * 0.2, 0]; }
    else if (a === "sit") { ll = rl = -1.5; la = [-0.6, 0.2]; ra = [-0.6, 0.2]; }
    else if (a === "grab") { la = [-2.6, 0.2]; ra = [-2.6, 0.2]; ll = -0.6; rl = 0.4; }
    else if (a === "strut") { const w = Math.sin(u * 7); ll = w * 0.5; rl = -w * 0.5; la = [0, 0.15]; ra = [-0.4, 0.6]; hop = Math.abs(Math.cos(u * 7)) * 0.08; hr = [-0.1, 0, w * 0.1]; }
    else { la = [Math.sin(u * 2) * 0.1, 0.25]; ra = [-Math.sin(u * 2) * 0.1, 0.25]; hr = [0, Math.sin(u * 1.3) * 0.2, 0]; }
    M.arms[0].rotation.set(la[0], 0, -la[1]); M.arms[1].rotation.set(ra[0], 0, ra[1]); M.legs[0].rotation.x = ll; M.legs[1].rotation.x = rl;
    M.root.position.y += hop; M.head.rotation.set(...hr); M.face.material.map = monkeyFace(p.mood ?? (a === "wave" || a === "run" ? "happy" : "open")); };

  // ---------------- toy car ----------------
  const car = (col = "#ff4f6d") => { const g = new THREE.Group(), paint = std({ color: col, roughness: 0.25, metalness: 0.2 }), dark = std({ color: "#1c1e22", roughness: 0.6 }), glass = std({ color: "#bfe6ff", roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.55 }), chrome = std({ color: "#f2f2f2", metalness: 0.8, roughness: 0.2 });
    const body = mesh(rbox(2.0, 0.8, 3.6, 0.32), paint); body.position.y = 0.75; g.add(body);
    const cab = mesh(rbox(1.7, 0.75, 1.7, 0.28), glass); cab.position.set(0, 1.45, -0.2); g.add(cab);
    const roof = mesh(rbox(1.75, 0.14, 1.6, 0.06), paint); roof.position.set(0, 1.86, -0.2); g.add(roof);
    g.userData.wheels = [];
    for (const [x, z] of [[-1, 1.15], [1, 1.15], [-1, -1.15], [1, -1.15]]) { const w = mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.3, 20), dark); w.rotation.z = Math.PI / 2; w.position.set(x, 0.42, z); g.add(w); g.userData.wheels.push(w);
      const hub = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.32, 14), chrome); hub.rotation.z = Math.PI / 2; hub.position.set(x, 0.42, z); g.add(hub); }
    for (const s of [-1, 1]) { const hl = mesh(new THREE.SphereGeometry(0.16, 12, 10), std({ color: "#fff8d0", emissive: "#fff2a0", emissiveIntensity: 0.6 })); hl.position.set(s * 0.6, 0.85, 1.8); g.add(hl); }
    return g; };
  return { elephant, poseElephant, rhino, poseRhino, monkey, poseMonkey, car, eyes };
}
