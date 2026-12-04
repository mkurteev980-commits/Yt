// Town kit v2 — the "town on a monster's back" look: a tall earthen pedestal with a wooden railing, a terraced hill
// packed with pastel apartment blocks (many small blue windows, white trim), a red/white radio tower on top,
// detailed suburban houses (porch, columns, picket fence), rippled desert sand, dunes, mesas and billowing dust.
// const T = makeTown2(THREE); scene.add(T.town({ seed: 3 })); T.desert(scene); const D = T.dust(scene); D.update(t, emitters)
// Everything is deterministic (seeded), so a frame at time t always looks the same.

export function makeTown2(THREE) {
  const mkRnd = (s) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  const flat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, metalness: 0, flatShading: true, ...o });
  const MATS = {}; const M = (c, o) => (MATS[c + JSON.stringify(o ?? {})] ??= flat(c, o));
  const mesh = (geo, mat, cast = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; return m; };
  const canvasTex = (w, h, draw, rep = false) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

  // ---------------- apartment facades: pastel wall, white floor bands, blue windows with white frames ----------------
  const FACADE = {};
  const facade = (wall, cols, floors, win = "#3f6fd8") => (FACADE[wall + cols + floors + win] ??= canvasTex(cols * 32, floors * 32, (g, w, h) => {
    g.fillStyle = wall; g.fillRect(0, 0, w, h);
    for (let f = 0; f < floors; f++) {
      g.fillStyle = "#f6f7fb"; g.fillRect(0, f * 32 + 29, w, 3);                               // white floor band / balcony line
      for (let c = 0; c < cols; c++) { const x = c * 32 + 7, y = f * 32 + 6;
        g.fillStyle = "#ffffff"; g.fillRect(x - 2, y - 2, 22, 22);                            // frame
        g.fillStyle = win; g.fillRect(x, y, 18, 18);
        g.fillStyle = "rgba(255,255,255,0.35)"; g.fillRect(x, y, 18, 5);                      // glint
        g.fillStyle = "#ffffff"; g.fillRect(x + 8, y, 2, 18); }
    }
    g.fillStyle = "rgba(0,0,0,0.06)"; g.fillRect(0, h - 4, w, 4);
  }));
  const APT = ["#f4f1e6", "#cfe6f7", "#f7d9e4", "#d8f0d0", "#fbeab8", "#e2dcf7", "#ffffff", "#bfe0f2"];
  const WIN = ["#3f6fd8", "#4a86e8", "#3a5fc0", "#5b8fe0"];
  // one block: cols × floors of 0.32 units; facade on the 4 sides, white roof slab with a small rooftop box
  const block = (r, cols = 3, floors = 3, depthCols = 2) => {
    const g = new THREE.Group(), w = cols * 0.32, d = depthCols * 0.32, h = floors * 0.32, wall = APT[Math.floor(r() * APT.length)], win = WIN[Math.floor(r() * WIN.length)];
    const fA = facade(wall, cols, floors, win), fB = facade(wall, depthCols, floors, win), roofM = M("#f2f2ee");
    const mats = [new THREE.MeshStandardMaterial({ map: fB, roughness: 0.9 }), new THREE.MeshStandardMaterial({ map: fB, roughness: 0.9 }), roofM, roofM,
      new THREE.MeshStandardMaterial({ map: fA, roughness: 0.9 }), new THREE.MeshStandardMaterial({ map: fA, roughness: 0.9 })];
    const b = mesh(new THREE.BoxGeometry(w, h, d), mats); b.position.y = h / 2; g.add(b);
    const slab = mesh(new THREE.BoxGeometry(w + 0.06, 0.05, d + 0.06), M("#ffffff")); slab.position.y = h + 0.025; g.add(slab);
    if (r() < 0.5) { const rb = mesh(new THREE.BoxGeometry(w * 0.35, 0.14, d * 0.4), M("#e6e6e0")); rb.position.set(w * 0.15, h + 0.12, -d * 0.1); g.add(rb); }
    if (r() < 0.35) { const ac = mesh(new THREE.BoxGeometry(0.12, 0.08, 0.1), M("#c8ccd4")); ac.position.set(-w * 0.3, h + 0.09, d * 0.2); g.add(ac); }
    return g;
  };
  const tree = (r, s = 1) => { const g = new THREE.Group();
    const trunk = mesh(new THREE.CylinderGeometry(0.03 * s, 0.04 * s, 0.22 * s, 6), M("#8a6a48")); trunk.position.y = 0.11 * s; g.add(trunk);
    const greens = ["#5cc05a", "#6fcf62", "#4fae52"];
    for (let k = 0; k < 3; k++) { const b = mesh(new THREE.IcosahedronGeometry((0.13 + r() * 0.05) * s, 1), M(greens[k])); b.position.set((r() - 0.5) * 0.12 * s, (0.3 + k * 0.06) * s, (r() - 0.5) * 0.12 * s); g.add(b); }
    return g; };

  // red/white lattice radio tower with a little lamp
  const radioTower = (h = 2.2) => { const g = new THREE.Group(), seg = 6, red = M("#d8403a"), white = M("#f4f4f4");
    for (let i = 0; i < seg; i++) { const y0 = (i / seg) * h, y1 = ((i + 1) / seg) * h, w0 = 0.22 * (1 - i / seg * 0.75), w1 = 0.22 * (1 - (i + 1) / seg * 0.75), m = i % 2 ? white : red;
      for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const a = new THREE.Vector3(sx * w0, y0, sz * w0), b = new THREE.Vector3(sx * w1, y1, sz * w1);
        const leg = mesh(new THREE.CylinderGeometry(0.014, 0.014, a.distanceTo(b), 4), m); leg.position.copy(a).add(b).multiplyScalar(0.5); leg.lookAt(b); leg.rotateX(Math.PI / 2); g.add(leg); }
      for (let k = 0; k < 4; k++) { const bar = mesh(new THREE.BoxGeometry(w1 * 2, 0.012, 0.012), m, false); bar.position.y = y1; bar.rotation.y = (k * Math.PI) / 2;
        bar.position.x = [0, w1, 0, -w1][k]; bar.position.z = [w1, 0, -w1, 0][k]; if (k % 2) bar.rotation.y = Math.PI / 2; g.add(bar); }
      // diagonal braces
      for (let k = 0; k < 4; k++) { const ang = (k * Math.PI) / 2, br = mesh(new THREE.CylinderGeometry(0.007, 0.007, Math.hypot(w0 + w1, (h / seg)) * 1.05, 3), m, false);
        br.position.set(Math.sin(ang) * (w0 + w1) / 2, (y0 + y1) / 2, Math.cos(ang) * (w0 + w1) / 2); br.rotation.y = ang; br.rotation.z = Math.atan2(w0 + w1, h / seg) * (k % 2 ? 1 : -1); g.add(br); }
    }
    const cab = mesh(new THREE.BoxGeometry(0.16, 0.12, 0.16), M("#f4f4f4")); cab.position.y = h + 0.06; g.add(cab);
    const roof = mesh(new THREE.ConeGeometry(0.13, 0.1, 4), M("#d8403a")); roof.position.y = h + 0.17; roof.rotation.y = Math.PI / 4; g.add(roof);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: "#ff5a4a" })); lamp.position.y = h + 0.25; g.add(lamp);
    return g; };

  // wooden railing along an arc (radius R, from angle a0 to a1), posts every ~0.5
  const railing = (R, a0, a1, y = 0, hgt = 0.42) => { const g = new THREE.Group(), wood = M("#9a7550"), n = Math.max(2, Math.round(((a1 - a0) * R) / 0.55));
    const pts = []; for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; pts.push([Math.cos(a) * R, Math.sin(a) * R]); }
    pts.forEach(([x, z]) => { const p = mesh(new THREE.BoxGeometry(0.06, hgt, 0.06), wood); p.position.set(x, y + hgt / 2, z); g.add(p); });
    for (let i = 0; i < n; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], len = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(z1 - z0, x1 - x0);
      for (const yy of [hgt - 0.03, hgt * 0.5]) { const rl = mesh(new THREE.BoxGeometry(len + 0.04, 0.05, 0.05), wood); rl.position.set((x0 + x1) / 2, y + yy, (z0 + z1) / 2); rl.rotation.y = -ang; g.add(rl); } }
    return g; };

  // low-poly irregular ring (for cliffs/terraces): radius jitter per vertex, flat shaded
  const rock = (rTop, rBot, h, seg, r, jit = 0.08) => { const geo = new THREE.CylinderGeometry(rTop, rBot, h, seg, 2, false), p = geo.attributes.position, j = [];
    for (let i = 0; i <= seg; i++) j.push(1 + (r() - 0.5) * jit * 2); j[seg] = j[0];
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); let a = Math.atan2(z, x); if (a < 0) a += Math.PI * 2; const k = j[Math.round((a / (Math.PI * 2)) * seg) % seg]; p.setX(i, x * k); p.setZ(i, z * k); }
    return geo.toNonIndexed(); };

  // ---------------- the town on its pedestal ----------------
  // local units: pedestal radius ~6, deck at y=0, mound up to ~y=5.5, tower to ~8. Underside hangs to y≈-1.6.
  const town = (o = {}) => {
    const r = mkRnd(o.seed ?? 7), g = new THREE.Group(), R = o.radius ?? 6;
    // pedestal: brown earth slab (tapered underside) + tan rim, deck boards on top edge
    const under = mesh(rock(R, R * 0.72, 1.4, 14, r, 0.04), M("#8c7662")); under.position.y = -0.75; g.add(under);
    const lip = mesh(rock(R + 0.05, R, 0.16, 14, r, 0.0), M("#a89276")); lip.position.y = -0.04; g.add(lip);
    const deck = mesh(new THREE.CylinderGeometry(R, R, 0.04, 40), M("#dcdcd2")); deck.position.y = 0.02; g.add(deck);
    g.add(railing(R - 0.15, 0, Math.PI * 2, 0.04, 0.45));
    // terraces: pale beige cliffs with green tops; apartments around each rim
    const tiers = o.tiers ?? [[R - 0.9, 1.5], [R - 1.8, 1.3], [R - 2.6, 1.2], [R - 3.4, 1.1], [R - 4.1, 1.0]];
    let y = 0.04; const tops = [];
    tiers.forEach(([tr, th], ti) => {
      const cliff = mesh(rock(tr, tr + 0.1, th, 11 + ti, r, 0.06), M(ti % 2 ? "#e6dcc6" : "#ece4d0")); cliff.position.y = y + th / 2; g.add(cliff);
      const grass = mesh(rock(tr + 0.02, tr + 0.02, 0.08, 11 + ti, mkRnd(ti + 3), 0.0), M("#7fd06a")); grass.position.y = y + th + 0.04; g.add(grass);
      y += th + 0.08; tops.push([tr, y]);
    });
    // apartments: ring of blocks on each tier, set back from the edge, facing outward
    tops.forEach(([tr, ty], ti) => {
      const n = Math.round(tr * (o.density ?? 3.0)), next = tops[ti + 1]?.[0] ?? 0;
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + r() * 0.3, cols = 2 + Math.floor(r() * 3), fl = 2 + Math.floor(r() * (ti < 2 ? 3 : 2)), dc = 2;
        const rad = Math.max(next + 0.45, tr - 0.55 - r() * 0.2), b = block(r, cols, fl, dc);
        b.position.set(Math.cos(a) * rad, ty, Math.sin(a) * rad); b.rotation.y = -a + Math.PI / 2; g.add(b);
        if (tr - next > 1.6 && r() < 0.8) { const b2 = block(r, 2 + Math.floor(r() * 2), fl + 1, 2), rad2 = next + 0.5 + r() * 0.3, a3 = a + 0.2;
          b2.position.set(Math.cos(a3) * rad2, ty, Math.sin(a3) * rad2); b2.rotation.y = -a3 + Math.PI / 2; g.add(b2); }
        if (r() < 0.45) { const t = tree(r, 1.3); const a2 = a + (Math.PI / n) * (0.8 + r() * 0.3); t.position.set(Math.cos(a2) * (tr - 0.25), ty, Math.sin(a2) * (tr - 0.25)); g.add(t); } }
    });
    // deck level: trees and a few small houses near the rail
    for (let i = 0; i < 18; i++) { const a = r() * Math.PI * 2, t = tree(r, 1.5); t.position.set(Math.cos(a) * (R - 0.55), 0.04, Math.sin(a) * (R - 0.55)); g.add(t); }
    // summit: radio tower + one taller block
    const top = tops[tops.length - 1][1];
    const tw = radioTower(o.towerH ?? 2.6); tw.position.set(0.2, top, -0.1); g.add(tw);
    const tall = block(r, 3, 4, 2); tall.position.set(-0.6, top, 0.4); tall.rotation.y = 0.4; g.add(tall);
    // water tower on the deck
    const wt = new THREE.Group(); wt.position.set(Math.cos(2.2) * (R - 0.5), 0.04, Math.sin(2.2) * (R - 0.5)); g.add(wt);
    for (const [lx, lz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) { const l = mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.6, 5), M("#c8c8c8")); l.position.set(lx, 0.8, lz); wt.add(l); }
    const tank = mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.8, 16), M("#3f8ee8")); tank.position.y = 2.0; wt.add(tank);
    const band = mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.1, 16), M("#ffffff")); band.position.y = 2.05; wt.add(band);
    const cap = mesh(new THREE.ConeGeometry(0.46, 0.3, 16), M("#d8403a")); cap.position.y = 2.55; wt.add(cap);
    g.userData = { radius: R, deckY: 0.04, top, tower: tw };
    if (o.scale) g.scale.setScalar(o.scale);
    return g;
  };

  // ---------------- detailed suburban house ----------------
  // ~3 wide, ~2.6 tall to the ridge. Yellow walls, teal/blue roof, porch with white posts, red door, picket fence + path.
  const winTex = canvasTex(64, 64, (g) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 64, 64); g.fillStyle = "#2a3a8a"; g.fillRect(6, 6, 52, 52); g.fillStyle = "#ffffff"; g.fillRect(30, 6, 4, 52); g.fillRect(6, 30, 52, 4); g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(6, 6, 24, 24); });
  const house = (o = {}) => {
    const g = new THREE.Group(), wall = M(o.wall ?? "#f2e27a"), roofM = M(o.roof ?? "#3ab0c8"), trim = M("#ffffff"), W = 3, D = 2.2, H = 1.3;
    const body = mesh(new THREE.BoxGeometry(W, H, D), wall); body.position.y = H / 2 + 0.15; g.add(body);
    const found = mesh(new THREE.BoxGeometry(W + 0.1, 0.15, D + 0.1), M("#bdb6aa")); found.position.y = 0.075; g.add(found);
    // gable roof: two slabs
    const pitch = 0.55, half = D / 2 + 0.25, slabL = half / Math.cos(pitch);
    for (const s of [-1, 1]) { const sl = mesh(new THREE.BoxGeometry(W + 0.4, 0.1, slabL), roofM); sl.position.set(0, H + 0.15 + Math.tan(pitch) * half / 2, (s * half) / 2); sl.rotation.x = s * pitch; g.add(sl); }
    const gableGeo = new THREE.BufferGeometry(); const gh = Math.tan(pitch) * (D / 2);
    gableGeo.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, -D / 2, 0, 0, D / 2, 0, gh, 0], 3)); gableGeo.computeVertexNormals();
    for (const s of [-1, 1]) { const gm = mesh(gableGeo, new THREE.MeshStandardMaterial({ color: o.wall ?? "#f2e27a", side: THREE.DoubleSide, flatShading: true })); gm.position.set((s * W) / 2, H + 0.15, 0); g.add(gm); }
    // dormer
    const dorm = mesh(new THREE.BoxGeometry(0.6, 0.45, 0.5), wall); dorm.position.set(0.6, H + 0.55, 0.55); g.add(dorm);
    const dr = mesh(new THREE.ConeGeometry(0.48, 0.3, 4), roofM); dr.rotation.y = Math.PI / 4; dr.position.set(0.6, H + 0.86, 0.55); g.add(dr);
    const dw = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.28), new THREE.MeshStandardMaterial({ map: winTex })); dw.position.set(0.6, H + 0.55, 0.81); g.add(dw);
    // windows + door on the front
    for (const x of [-1.0, 1.0]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.55), new THREE.MeshStandardMaterial({ map: winTex })); w.position.set(x, 0.95, D / 2 + 0.01); g.add(w);
      const sill = mesh(new THREE.BoxGeometry(0.65, 0.05, 0.08), trim); sill.position.set(x, 0.65, D / 2 + 0.04); g.add(sill); }
    const door = mesh(new THREE.BoxGeometry(0.45, 0.85, 0.05), M("#d83a3a")); door.position.set(0, 0.6, D / 2 + 0.02); g.add(door);
    const knob = mesh(new THREE.SphereGeometry(0.03, 6, 4), M("#f2d23a")); knob.position.set(0.14, 0.58, D / 2 + 0.06); g.add(knob);
    // porch: deck, posts, roof slab, rail
    const pd = mesh(new THREE.BoxGeometry(W - 0.2, 0.1, 0.8), M("#e8e4dc")); pd.position.set(0, 0.2, D / 2 + 0.4); g.add(pd);
    for (const x of [-1.35, -0.4, 0.4, 1.35]) { const p = mesh(new THREE.BoxGeometry(0.08, 0.95, 0.08), trim); p.position.set(x, 0.72, D / 2 + 0.75); g.add(p); }
    const pr = mesh(new THREE.BoxGeometry(W - 0.05, 0.08, 0.95), roofM); pr.position.set(0, 1.22, D / 2 + 0.45); pr.rotation.x = 0.12; g.add(pr);
    for (const s of [-1, 1]) { const rail = mesh(new THREE.BoxGeometry(0.9, 0.05, 0.05), trim); rail.position.set(s * 0.88, 0.55, D / 2 + 0.75); g.add(rail);
      for (let k = 0; k < 5; k++) { const b = mesh(new THREE.BoxGeometry(0.03, 0.3, 0.03), trim, false); b.position.set(s * (0.48 + k * 0.18), 0.4, D / 2 + 0.75); g.add(b); } }
    const step = mesh(new THREE.BoxGeometry(0.7, 0.1, 0.3), M("#d8d4cc")); step.position.set(0, 0.1, D / 2 + 0.95); g.add(step);
    // lawn, path, picket fence
    const lawn = mesh(new THREE.BoxGeometry(W + 2.2, 0.06, 3.6), M("#7fd06a"), false); lawn.position.set(0, -0.0, 0.9); g.add(lawn);
    const path = mesh(new THREE.BoxGeometry(0.6, 0.07, 1.6), M("#b8c4d4"), false); path.position.set(0, 0.01, D / 2 + 1.85); g.add(path);
    const fz = D / 2 + 2.55, fence = new THREE.Group(); g.add(fence);
    for (let x = -(W + 2) / 2; x <= (W + 2) / 2 + 0.01; x += 0.2) { if (Math.abs(x) < 0.4) continue;
      const pk = mesh(new THREE.BoxGeometry(0.08, 0.42, 0.04), trim); pk.position.set(x, 0.24, fz); fence.add(pk);
      const tip = mesh(new THREE.ConeGeometry(0.057, 0.07, 4), trim, false); tip.rotation.y = Math.PI / 4; tip.position.set(x, 0.48, fz); fence.add(tip); }
    for (const s of [-1, 1]) for (const yy of [0.15, 0.34]) { const rl = mesh(new THREE.BoxGeometry((W + 2) / 2 - 0.4, 0.04, 0.03), trim); rl.position.set(s * ((W + 2) / 4 + 0.2), yy, fz - 0.03); fence.add(rl); }
    // bushes + mailbox
    const r = mkRnd(o.seed ?? 5);
    for (const [x, z] of [[-1.3, D / 2 + 1.0], [1.3, D / 2 + 1.0], [-2.1, 0.3]]) { const b = mesh(new THREE.IcosahedronGeometry(0.28 + r() * 0.08, 1), M("#4fae52")); b.position.set(x, 0.25, z); g.add(b); }
    const mbP = mesh(new THREE.BoxGeometry(0.05, 0.5, 0.05), M("#7a5a3a")); mbP.position.set(0.75, 0.25, fz + 0.15); g.add(mbP);
    const mb = mesh(new THREE.BoxGeometry(0.16, 0.14, 0.26), M("#d84040")); mb.position.set(0.75, 0.55, fz + 0.15); g.add(mb);
    if (o.sign) { const sg = sign(o.sign); sg.position.set(-1.3, 0, fz + 0.35); sg.rotation.y = 0.25; g.add(sg); }
    return g;
  };
  // a little "CHEAP"-style yard sign
  const sign = (txt = "CHEAP") => { const g = new THREE.Group();
    const t = canvasTex(256, 128, (c, w, h) => { c.fillStyle = "#ffffff"; c.fillRect(0, 0, w, h); c.strokeStyle = "#d82a2a"; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10);
      c.fillStyle = "#d82a2a"; c.font = "bold 72px Anton, Impact, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(txt, w / 2, h / 2 + 4); });
    for (const x of [-0.32, 0.32]) { const p = mesh(new THREE.BoxGeometry(0.05, 0.9, 0.05), M("#8a6a48")); p.position.set(x, 0.45, 0); g.add(p); }
    const b = mesh(new THREE.BoxGeometry(0.85, 0.42, 0.04), [M("#ffffff"), M("#ffffff"), M("#ffffff"), M("#ffffff"), new THREE.MeshStandardMaterial({ map: t }), M("#ffffff")]); b.position.y = 0.72; g.add(b);
    return g; };

  // ---------------- desert: rippled sand, dunes, layered mesas ----------------
  const rippleTex = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = "#e9c69a"; g.fillRect(0, 0, w, h); const rr = mkRnd(21);
    for (let y = 0; y < h; y += 1) { // wavy stripes: light crest + dark trough, wavelength ~14 px
      for (let x = 0; x < w; x += 4) { const yy = y + Math.sin((x / w) * Math.PI * 6) * 6 + Math.sin((x / w) * Math.PI * 14 + 1) * 2; const ph = (yy / 14) % 1;
        const k = ph < 0.18 ? 0.10 : ph < 0.45 ? -0.07 : 0; if (!k) continue; g.fillStyle = k > 0 ? `rgba(255,240,215,${k * 2.4})` : `rgba(150,100,60,${-k * 2})`; g.fillRect(x, y, 4, 1); } }
    for (let i = 0; i < 6000; i++) { g.fillStyle = rr() < 0.5 ? "rgba(255,245,225,0.18)" : "rgba(160,110,70,0.12)"; g.fillRect(rr() * w, rr() * h, 1.5, 1.5); }
  }, true);
  const desert = (scene, o = {}) => {
    const S = o.size ?? 900, geo = new THREE.PlaneGeometry(S, S, 220, 220), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i);
      p.setZ(i, Math.sin(x * 0.035 + Math.sin(y * 0.02) * 2) * 2.4 + Math.sin(y * 0.06 + x * 0.015) * 1.2 + Math.max(0, Math.sin(x * 0.012 - 1) * Math.sin(y * 0.01)) * 6); }
    geo.computeVertexNormals();
    rippleTex.repeat.set(S / 9, S / 9);
    const sand = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: "#ffffff", map: rippleTex, roughness: 1 })); sand.rotation.x = -Math.PI / 2; sand.position.y = o.y ?? -1.4; sand.receiveShadow = true; scene.add(sand);
    // layered mesas / buttes in the distance, warm terracotta with lighter bands
    const r = mkRnd(o.seed ?? 31), mesas = new THREE.Group(); scene.add(mesas);
    for (let i = 0; i < (o.mesas ?? 16); i++) { const a = r() * Math.PI * 2, d = 180 + r() * 160, R0 = 14 + r() * 22, H0 = 18 + r() * 30, m = new THREE.Group();
      const layers = 3 + Math.floor(r() * 2); let y = 0;
      for (let k = 0; k < layers; k++) { const h = H0 / layers, rr = R0 * (1 - k * 0.14);
        const c = mesh(rock(rr * 0.92, rr, h, 7, r, 0.12), M(k % 2 ? "#d99a68" : "#c4784e"), false); c.position.y = y + h / 2; m.add(c); y += h; }
      m.position.set(Math.cos(a) * d, sand.position.y - 2, Math.sin(a) * d); m.rotation.y = r() * 6; mesas.add(m); }
    // a few horn/drill-shaped spires like the reference
    for (let i = 0; i < (o.spires ?? 4); i++) { const a = r() * Math.PI * 2, d = 120 + r() * 120, h = 30 + r() * 25;
      const sp = mesh(new THREE.ConeGeometry(4 + r() * 2, h, 7, 6), M("#e8dcc0"), false); sp.position.set(Math.cos(a) * d, sand.position.y + h / 2 - 2, Math.sin(a) * d); sp.rotation.z = (r() - 0.5) * 0.4; mesas.add(sp); }
    return { sand, mesas };
  };

  // ---------------- dust: billowing clouds made of soft lumpy sprites ----------------
  const puffTex = canvasTex(256, 256, (g, w, h) => { const rr = mkRnd(77);
    for (let i = 0; i < 9; i++) { const x = w / 2 + (rr() - 0.5) * w * 0.38, y = h / 2 + (rr() - 0.5) * h * 0.3, rad = w * (0.18 + rr() * 0.14);
      const gr = g.createRadialGradient(x, y - rad * 0.2, rad * 0.1, x, y, rad); gr.addColorStop(0, "rgba(255,246,232,0.95)"); gr.addColorStop(0.6, "rgba(236,214,186,0.7)"); gr.addColorStop(1, "rgba(220,190,155,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); } });
  const dust = (scene, o = {}) => {
    const N = o.count ?? 160, pool = Array.from({ length: N }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, fog: true })); s.visible = false; scene.add(s); return s; });
    const hash = (n) => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
    // emitters: [{ pos:[x,y,z], every: seconds between puffs, from: t0, to: t1, size, life, spread, rise, drift:[dx,dz] }]
    const update = (t, emitters = []) => { let k = 0;
      emitters.forEach((e, ei) => { const every = e.every ?? 0.12, life = e.life ?? 2.6, from = e.from ?? 0, to = e.to ?? 1e9;
        const firstBorn = Math.max(from, Math.floor((t - life - from) / every) * every + from);
        for (let b = firstBorn; b <= Math.min(t, to) && k < N; b += every) { const age = t - b; if (age < 0 || age > life) continue;
          const id = ei * 1000 + Math.round((b - from) / every), u = age / life, s = pool[k++], sp = e.spread ?? 2, sz = e.size ?? 3;
          const P = typeof e.pos === "function" ? e.pos(b) : e.pos, dx = (hash(id) - 0.5) * sp, dz = (hash(id + 7.3) - 0.5) * sp, out = 1 + u * (e.grow ?? 2.2);
          s.position.set(P[0] + dx * out + (e.drift?.[0] ?? 0) * age, P[1] + (e.rise ?? 1.2) * Math.sqrt(age) * sz * 0.4, P[2] + dz * out + (e.drift?.[1] ?? 0) * age);
          const sc = sz * (0.6 + hash(id + 3.1) * 0.6) * (0.5 + out * 0.6); s.scale.set(sc, sc * 0.8, 1);
          s.material.rotation = hash(id + 9) * 6; s.material.opacity = (e.alpha ?? 0.85) * Math.min(1, age / 0.15) * (1 - u) ** 1.3; s.visible = true; } });
      for (; k < N; k++) pool[k].visible = false; };
    return { update, pool };
  };

  // simple sky: pale blue gradient, lighter at the horizon
  const sky = (top = "#9fb8ee", mid = "#bccdf2", bottom = "#e8e8ee") => canvasTex(8, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(0.6, mid); gr.addColorStop(1, bottom); g.fillStyle = gr; g.fillRect(0, 0, 8, 256); });

  return { town, house, sign, tree, block, radioTower, railing, desert, dust, sky };
}
