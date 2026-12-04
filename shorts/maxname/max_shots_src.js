
// ================= shots: a new angle for every phrase =================
let TIM = { lines: Array.from({ length: 30 }, (_, i) => ({ s: i * 3.3, e: i * 3.3 + 3 })), dur: 100 }, WORDS = [];
const LS = (i) => TIM.lines[i].s, LE = (i) => TIM.lines[i].e;
const norm = (w) => w.toLowerCase().replace(/[^a-z0-9-]/g, "");
const wt = (i, w, k = 0) => { const ws = WORDS.filter((x) => x.s >= LS(i) - 0.05 && x.s <= LE(i) + 0.05 && norm(x.w).startsWith(w)); return (ws[Math.min(k, ws.length - 1)] ?? { s: LS(i) }).s; };
const FX = { lines: 0, shake: 0, fish: 0.35, roll: 0, flash: 0, split: null, dust: 0, lc: [W / 2, H / 2], over: [] };
const camAt = (p, l, fov = 60, roll = 0) => { cam.position.copy(p); cam.up.set(0, 1, 0); cam.lookAt(l); cam.fov = fov; cam.updateProjectionMatrix(); FX.roll += roll; };
const front = (yaw) => V(Math.sin(yaw), 0, Math.cos(yaw)), right = (yaw) => V(Math.cos(yaw), 0, -Math.sin(yaw));
/** camera in front of a character's face: dist along facing, dy up, side to the right */
const closeUp = (F, dist = 3, dy = 0, side = 0, fov = 60, roll = 0, lookDy = 0) => { const h = headW(F), y = F.root.rotation.y;
  camAt(h.clone().add(front(y).multiplyScalar(dist)).add(right(y).multiplyScalar(side)).add(V(0, dy, 0)), h.clone().add(V(0, lookDy, 0)), fov, roll); };
const lerpV = (a, b, k) => a.clone().lerp(b, k);
const poof = (t, t0, p, s = 1) => { const a = t - t0; if (a < 0 || a > 0.5) return; const k = a / 0.5;
  for (let i = 0; i < 12; i++) { const m = PUFF[puffI++ % PUFF.length], an = i * 0.5236 + 0.3, r = (0.8 + easeOut(k) * 2.2) * s;
    m.visible = true; m.position.set(p.x + Math.cos(an) * r, p.y + 1.3 * s + Math.sin(i * 2.1) * 0.7 * s + k * 0.6, p.z + Math.sin(an) * r); m.scale.setScalar((1.2 - k * 0.9) * s * (0.8 + (i % 3) * 0.25)); m.material.opacity = 1 - k; }
  for (let i = 0; i < 6; i++) { const m = STAR[starI++ % STAR.length], an = i * 1.047; m.visible = true; m.position.set(p.x + Math.cos(an) * (0.6 + k * 2.6) * s, p.y + 1.6 * s + Math.sin(an) * k * 1.8 * s, p.z + Math.sin(an * 1.3) * k * 1.5); m.rotation.set(t * 5, t * 7, 0); }
  FX.shake = Math.max(FX.shake, 0.55 * Math.exp(-a * 6));
};
const after = (t, t0) => t >= t0 + 0.06;
const shout = (t, t0, txt, x, y, size = 80, tx = 0) => FX.over.push(() => bubble(txt, x, y, size, (t - t0) / 0.18, tx));
const steam = (t, p, n = 8) => { for (let i = 0; i < n; i++) { const m = PUFF[puffI++ % PUFF.length], k = ((t * 0.6 + i / n) % 1); m.visible = true; m.position.set(p.x + Math.sin(i * 3.1 + t) * 0.6, p.y + k * 3, p.z + Math.cos(i * 2.3) * 0.5); m.scale.setScalar(0.4 + k * 0.6); m.material.opacity = 0.6 * (1 - k); } };
const confetti = (t, t0, c) => CONF.forEach((m, i) => { const a = t - t0; if (a < 0) return; m.visible = true; const an = i * 2.399, sp = 3 + (i % 7);
  m.position.set(c.x + Math.cos(an) * sp * Math.min(a, 1.2) * 2, c.y + 6 + sp * a - 4.9 * a * a * 0.6, c.z + Math.sin(an) * sp * Math.min(a, 1.2) * 2); m.rotation.set(t * 6 + i, t * 4, i); });
const town = () => { look("day", V(-5, 0, 0), 40); };
const HOME = V(-15, 0.25, -7.4);

// shot list: [line, cut-word (null = line start), fn(t, u, d)]
const SHOTS = [
  // 0 — HOOK: dive out of the sky down to Max
  [0, null, (t, u) => { town(); const k = easeIn(Math.min(1, u * 1.15));
    place(MAX, { pos: [HOME.x, HOME.z], y: HOME.y, yaw: 0.3, ex: u > 0.75 ? "laugh" : "smile", armR: [-0.2, 2.5 + 0.3 * Math.sin(t * 14)], head: [-0.6 * k, 0, 0], talk: u > 0.6 }, t);
    const h = headW(MAX); camAt(lerpV(V(h.x + 20, 120, h.z + 30), V(h.x + 0.8, h.y + 3.4, h.z + 2.6), k), lerpV(V(h.x, 0, h.z), h, k), 75, (1 - k) * 0.9);
    FX.lines = 1.2 * (1 - k * 0.6); FX.fish = 0.6; FX.dust = 0.6; }],
  [0, "teleport", (t, u) => { town(); const t0 = wt(0, "teleport") + 0.15, g = V(-5, 0.25, 7.6);
    place(GIRL, { pos: [g.x, g.z], y: 0.25, yaw: Math.PI + 0.5, ex: "laugh", armR: [-2.4, 0.3], talk: true }, t);
    const m = after(t, t0) ? V(g.x - 1.8, 0.25, g.z - 0.6) : HOME; place(MAX, { pos: [m.x, m.z], y: m.y, yaw: after(t, t0) ? 2.2 : 0.4, ex: after(t, t0) ? "shock" : "smile", armL: [-2.6, 0.4], armR: [-2.6, -0.4] }, t);
    poof(t, t0, HOME); poof(t, t0, m); shout(t, LS(0) + 0.6, "MAX!", 760, 520, 90);
    camAt(V(-3.2 - u * 0.8, 3.0, 0.8), V(-6.2, 1.6, 7.2), 66, -0.12); FX.fish = 0.45; }],
  // 1 — split: roof / tree / car
  [1, null, (t, u) => { town(); FX.split = [
    (tt) => { const t0 = LS(1) + 0.25; place(MAX, { pos: [-15, -15.5], y: 13.05, yaw: 0.2, ex: after(tt, t0) ? "shock" : "smile", armL: [-0.3, 1.2], armR: [-0.3, 1.2] }, tt); poof(tt, t0, V(-15, 13.05, -15.5)); camAt(V(-10, 14, -6), V(-15, 13.8, -15.5), 55, 0.15); },
    (tt) => { const t0 = LS(1) + 0.7; place(MAX, { pos: [-19.5, -10.5], y: 4.6, yaw: 0.6, ex: after(tt, t0) ? "shock" : "laugh", legs: [-1.5, -1.5], armL: [-0.5, 0.6], armR: [-2.6, 0.3] }, tt); poof(tt, t0, V(-19.5, 4.6, -10.5)); camAt(V(-14, 5.5, -3), V(-19.5, 5.4, -10.5), 55, -0.12); },
    (tt) => { const t0 = LS(1) + 1.15; place(MAX, { pos: [-3, 22.2], y: 1.95, yaw: 0, ex: after(tt, t0) ? "shock" : "proud", armL: [0, 0.4], armR: [0, 0.4] }, tt); poof(tt, t0, V(-3, 1.95, 22.2)); camAt(V(3, 3.5, 30), V(-3, 3.2, 22), 55, 0.1); } ]; FX.fish = 0.3; }],
  // 2 — "My name is Max" extreme close / "Worst name in town"
  [2, null, (t, u) => { town(); place(MAX, { pos: [HOME.x, HOME.z], y: HOME.y, yaw: 0, ex: "smile", talk: true, armR: [-1.0, -0.2], head: [0.1, 0, 0] }, t); closeUp(MAX, 2.6 - u * 0.4, -0.6, 0.3, 70, 0.05, 0.2); FX.fish = 0.75;
    FX.over.push(() => label("MAX", W / 2, 360, 200 * backOut((t - wt(2, "max")) / 0.25), "#ffe14d", 22)); }],
  [2, "worst", (t, u) => { town(); place(MAX, { pos: [HOME.x, HOME.z], y: HOME.y, yaw: 0, ex: "frown", talk: true, armL: [-0.4, 0.5], armR: [-0.4, 0.5] }, t); const h = headW(MAX);
    camAt(V(h.x + 1.2, h.y + 2.6, h.z + 3.4), h, 64, 0.35); FX.fish = 0.5; }],
  // 3 — "Sounds pretty fun, right?" / "Trust me, it's chaos" (poof-poof-poof)
  [3, null, (t, u) => { town(); place(MAX, { pos: [HOME.x, HOME.z], y: HOME.y, yaw: -0.2, ex: "laugh", talk: true, armL: [-0.3, 1.4], armR: [-0.3, 1.4] }, t); closeUp(MAX, 4.5, 0.4, -1.0, 62, -0.15); FX.fish = 0.5; }],
  [3, "trust", (t, u) => { town(); const t0 = wt(3, "chaos"), spots = [V(HOME.x, HOME.y, HOME.z), V(HOME.x + 4, 0.25, HOME.z + 0.3), V(HOME.x - 3, 0.25, HOME.z + 1), V(HOME.x + 1.5, 0.25, HOME.z - 1.5)];
    const n = Math.max(0, Math.min(3, Math.floor((t - t0) / 0.22) + 1)), p = t < t0 ? spots[0] : spots[n];
    for (let i = 1; i <= 3; i++) poof(t, t0 + (i - 1) * 0.22, spots[i - 1]);
    place(MAX, { pos: [p.x, p.z], y: p.y, yaw: 0, ex: t < t0 ? "frown" : "shock", talk: t < t0, lean: t < t0 ? 0.25 : 0, armL: t < t0 ? [0, 0.1] : [-2.7, 0.4], armR: t < t0 ? [0, 0.1] : [-2.7, -0.4] }, t);
    camAt(V(HOME.x + 0.5, 2.6, HOME.z + 7.5), V(HOME.x + 0.5, 2.2, HOME.z), 66, 0.18 * Math.sin(t * 3)); FX.fish = 0.6; }],
  // 4 — kitchen: mom yells / Max pops out of the soup / "Hot soup!"
  [4, null, (t, u) => { look("room", V(KX, 0, 0), 14); lamp.position.set(KX, 5.5, -1);
    place(MOM, { pos: [KX + 2.2, -2.4], y: 0, yaw: 0.5, ex: "shock", talk: true, armL: [-2.2, 0.3], armR: [-0.6, -0.2], head: [-0.2, 0, 0] }, t); const h = headW(MOM);
    camAt(V(h.x + 1.2, h.y - 1.6, h.z + 3.2), h.clone().add(V(0, 0.5, 0)), 72, 0.2); shout(t, wt(4, "max") - 0.1, "MAX! DINNER!", 560, 420, 84); FX.fish = 0.7; steam(t, POT.position.clone().add(V(0, 1.6, 0)), 6); }],
  [4, "poof", (t, u) => { look("room", V(KX, 0, 0), 14); lamp.position.set(KX, 5.5, -1); const t0 = wt(4, "poof") + 0.05, pp = POT.position;
    if (after(t, t0)) place(MAX, { pos: [pp.x, pp.z], y: pp.y - 0.78 + Math.min(0, (t - t0) * 6 - 0.4), yaw: 0.4, ex: "shock", armL: [-2.9, 0.4], armR: [-2.9, -0.4] }, t);
    poof(t, t0, V(pp.x, pp.y + 0.6, pp.z), 1.1); steam(t, pp.clone().add(V(0, 1.6, 0)), 8);
    camAt(V(pp.x + 2.6, pp.y + 4.8, pp.z + 3.2), V(pp.x, pp.y + 1.8, pp.z), 64, -0.25); FX.fish = 0.5; }],
  [4, "hot", (t, u) => { look("room", V(KX, 0, 0), 14); lamp.position.set(KX, 5.5, -1); const t0 = wt(4, "hot", 0), pp = POT.position, jump = clamp01((t - t0 - 0.25) / 0.5);
    place(MAX, { pos: [pp.x - jump * 2.2, pp.z + jump * 1.5], y: pp.y - 0.78 + Math.sin(jump * Math.PI) * 2.6 - jump * 1.5, yaw: 0.4, ex: "shock", talk: true, armL: [-2.9, 0.6], armR: [-2.9, -0.6], legs: [Math.sin(t * 30) * 0.8, -Math.sin(t * 30) * 0.8] }, t);
    steam(t, pp.clone().add(V(0, 1.6, 0)), 10); closeUp(MAX, 3.6, 0.3, 0.6, 64, 0.1); FX.shake = 0.35; FX.over.push(() => label("HOT!", 300, 420, 150, "#ff5a1f", 20, -0.2)); }],
  // 5 — classroom
  [5, null, (t, u) => { look("room", V(CX, 0, 0), 14); lamp.position.set(CX, 6, 0);
    place(TEACHER, { pos: [CX + 2.5, -5.3], y: 0, yaw: 0, ex: "smile", talk: true, armL: [-1.3, 0.1], armR: [-0.2, 0.1] }, t);
    KIDS.forEach((K, i) => place(K, { pos: [CX + [-5, -1.5, 2][i], 2.4], y: 0, yaw: Math.PI, ex: "smile" }, t));
    camAt(V(CX - 6 + u * 1.5, 4.6, 7.5), V(CX + 1.5, 2.6, -4), 64, 0.1); FX.fish = 0.4; }],
  [5, "poof", (t, u) => { look("room", V(CX, 0, 0), 14); lamp.position.set(CX, 6, 0); const t0 = wt(5, "poof") + 0.05;
    place(TEACHER, { pos: [CX + 2.5, -5.3], y: 0, yaw: 0, ex: after(t, t0) ? "shock" : "smile", armL: [-1.3, 0.1], armR: after(t, t0) ? [-2.6, -0.3] : [-0.2, 0.1] }, t);
    if (after(t, t0)) place(MAX, { pos: [CX + 2.0, -3.4], y: 1.35, yaw: 0.1, ex: "proud", legs: [-1.5, -1.5], armL: [0.3, 0.3], armR: [0.3, 0.3], talk: true }, t);
    poof(t, t0, V(CX + 2.0, 1.6, -3.4)); camAt(V(CX + 0.5, 3.2, 1.8), V(CX + 2.2, 2.9, -4.2), 66, -0.15); FX.fish = 0.55; }],
  [5, "every", (t, u) => { look("room", V(CX, 0, 0), 14); lamp.position.set(CX, 6, 0); const days = ["MON", "TUE", "WED"];
    FX.split = [0, 1, 2].map((i) => (tt) => { place(TEACHER, { pos: [CX + 2.5, -5.3], y: 0, yaw: 0, ex: ["shock", "frown", "sad"][i], armL: [-1.3, 0.1] }, tt);
      place(MAX, { pos: [CX + 2.0, -3.4], y: 1.35, yaw: 0.1 + i * 0.2, ex: ["proud", "smile", "frown"][i], legs: [-1.5, -1.5], armL: [0.3, 0.3], armR: [-0.3 - i * 0.6, 0.3] }, tt); poof(tt, wt(5, "every") + i * 0.35, V(CX + 2.0, 1.6, -3.4), 0.9);
      camAt(V(CX + 0.4 + i * 0.8, 3.8, 4.2), V(CX + 2.3, 2.6, -4.2), 56, [0.12, -0.12, 0.2][i]); });
    FX.over.push(() => days.forEach((d, i) => { if (t > wt(5, "every") + i * 0.35) label(d, 150, 160 + i * 640, 80, "#ffe14d", 12, -0.15); })); }],
  // 6 — stadium: fly over crowd / fan screams / poof in goal
  [6, null, (t, u) => { look("day", V(0, 0, SZ), 60); camAt(V(-60 + u * 30, 26 - u * 10, SZ + 30), V(0, 2, SZ - 20), 72, -0.2 + u * 0.15); FX.lines = 0.6; FX.fish = 0.55; FX.dust = 0.5; }],
  [6, "screams", (t, u) => { look("day", V(0, 0, SZ), 60); const f = V(-30.6, 1.2, SZ + 8);
    place(FAN, { pos: [f.x, f.z], y: f.y, yaw: Math.PI / 2 - 0.4, ex: "shock", talk: true, armR: [-3.0, -0.2], armL: [-1.0, 0.6], head: [-0.25, 0, 0] }, t);
    const h = headW(FAN); camAt(V(h.x + 3.4, h.y - 1.2, h.z + 1.4), h.clone().add(V(0, 0.6, 0)), 74, 0.3); FX.shake = 0.4; FX.lines = 0.8; FX.fish = 0.8;
    shout(t, wt(6, "maximum") - 0.05, "MAXIMUM POWER!", 560, 440, 76); }],
  [6, "poof", (t, u) => { look("day", V(0, 0, SZ), 60); const t0 = wt(6, "poof") + 0.05, g = V(0, 0.05, SZ - 39);
    if (after(t, t0)) place(MAX, { pos: [g.x, g.z], y: g.y, yaw: 0, ex: "shock", armL: [-1.4, 0.8], armR: [-1.4, 0.8], legs: [0.2, -0.2] }, t); poof(t, t0, g, 1.2);
    camAt(V(4, 3.4, SZ - 26), V(0, 2.2, SZ - 40), 62, 0.12); FX.fish = 0.45; }],
  // 7 — ball to the face / we won
  [7, null, (t, u) => { look("day", V(0, 0, SZ), 60); const g = V(0, 0.05, SZ - 39), th = LS(7) + 0.5, k = clamp01((t - LS(7)) / 0.5);
    const hit = t > th; place(MAX, { pos: [g.x, g.z], y: g.y, yaw: 0, ex: hit ? "shock" : "shock", armL: [-1.4, 0.8], armR: [-1.4, 0.8], lean: hit ? -Math.min(1.4, (t - th) * 5) : 0 }, t);
    BALL.visible = true; const h = headW(MAX); BALL.position.copy(hit ? h.clone().add(V(0.4 + (t - th) * 3, 1 + (t - th) * 2, 2 - (t - th) * 0)) : lerpV(V(0, 1.5, SZ - 18), h.clone().add(V(0, 0, 0.6)), k)); BALL.rotation.set(t * 20, t * 9, 0);
    camAt(V(5.5, 2.6, SZ - 36.5), V(0, 2.0, SZ - 38.5), 60, -0.1); if (hit) { FX.shake = 0.9 * Math.exp(-(t - th) * 4); FX.over.push(() => label("BONK!", 720, 520, 140, "#ffe14d", 20, 0.2)); } FX.fish = 0.5; }],
  [7, "we", (t, u) => { look("day", V(0, 0, SZ), 60); const g = V(0, 0.05, SZ - 39);
    place(MAX, { pos: [g.x, g.z], y: g.y, yaw: 0.2, ex: "proud", talk: true, armR: [-2.9, -0.1], armL: [-0.2, 0.2], head: [0.1, 0.3, 0.2] }, t); confetti(t, wt(7, "we"), g); closeUp(MAX, 4.2, 0.6, -0.8, 62, -0.12);
    FX.over.push(() => { for (let i = 0; i < 4; i++) label("★", 380 + Math.cos(t * 4 + i * 1.57) * 120, 520 + Math.sin(t * 4 + i * 1.57) * 40, 60, "#ffe14d", 8); }); }],
  // 8 — grandpa sneeze, poof poof poof
  [8, null, (t, u) => { town(); const gp = V(PORCH.x + 1.6, 0.35, PORCH.z - 0.2), ts = wt(8, "sneezes") + 0.35, wind = clamp01((t - LS(8)) / (ts - LS(8)));
    place(GRANDPA, { pos: [gp.x, gp.z], y: gp.y, yaw: Math.PI, ex: t < ts ? "shock" : "laugh", legs: [-1.5, -1.5], head: [t < ts ? -0.5 * wind : 0.45, 0, 0], armL: [-0.4, 0.2], armR: [-0.4, 0.2] }, t);
    const h = headW(GRANDPA); camAt(V(h.x - 3.0, h.y + 0.3, h.z - 2.4), h, 64, 0.15); if (t > ts) { FX.shake = 0.6 * Math.exp(-(t - ts) * 3); steam(t * 3, h.clone().add(V(1.2, -0.3, -1.0)), 8); shout(t, ts, "AH... MAX!", 540, 420, 90); } FX.fish = 0.65; }],
  [8, "poof", (t, u) => { town(); const gp = V(PORCH.x + 1.6, 0.35, PORCH.z - 0.2), spots = [V(PORCH.x - 1.2, 0.4, PORCH.z - 0.8), V(PORCH.x + 3.8, 0.25, PORCH.z - 4.5), V(PORCH.x - 0.5, 0.25, PORCH.z - 6.5)];
    const T = [wt(8, "poof", 0), wt(8, "poof", 1), wt(8, "poof", 2)]; let n = -1; T.forEach((x, i) => { if (after(t, x)) n = i; poof(t, x, spots[i]); });
    place(GRANDPA, { pos: [gp.x, gp.z], y: gp.y, yaw: Math.PI, ex: "laugh", legs: [-1.5, -1.5], head: [0.4 * Math.sin(t * 9), 0, 0] }, t);
    if (n >= 0) { const p = spots[n]; place(MAX, { pos: [p.x, p.z], y: p.y, yaw: Math.PI + 0.3 * n, ex: "shock", armL: [-2.6, 0.4], armR: [-2.6, -0.4] }, t); }
    const c = n < 0 ? spots[0] : spots[n]; camAt(V(c.x + 3, 3.4, c.z - 7), V(c.x, 1.8, c.z), 64, [0.2, -0.25, 0.15][Math.max(0, n)]); FX.lines = 0.5; FX.fish = 0.55; }],
  // 9 — allergy season
  [9, null, (t, u) => { town(); const p = V(PORCH.x - 0.5, 0.25, PORCH.z - 6.5); place(MAX, { pos: [p.x, p.z], y: p.y, yaw: Math.PI - 0.2, ex: "frown", talk: true, armL: [0, 0.1], armR: [0, 0.1], head: [0.15, 0, 0], lean: 0.08 }, t);
    place(GRANDPA, { pos: [PORCH.x + 1.6, PORCH.z - 0.2], y: 0.35, yaw: Math.PI, ex: "laugh", legs: [-1.5, -1.5], head: [0.3 * Math.sin(t * 7), 0, 0] }, t);
    closeUp(MAX, 3.2, 0.2, 0.9, 58, 0.1); FX.dust = 1; FX.fish = 0.45; }],
  // 10 — the dog named Max / both poof to the girl
  [10, null, (t, u) => { town(); const d = V(6, 0.25, 7.6); dog({ pos: [d.x, d.z], y: d.y, yaw: -0.5, head: [0, 0] }, t);
    camAt(V(d.x - 1.4, 0.9, d.z + 2.8), V(d.x, 1.4, d.z), 70, -0.12); FX.fish = 0.7; FX.over.push(() => label("MAX", 540, 230, 150, "#ffe14d", 18)); }],
  [10, "every", (t, u) => { town(); const g = V(16, 0.25, 7.8), t0 = wt(10, "show") - 0.05; place(GIRL, { pos: [g.x, g.z], y: g.y, yaw: -Math.PI / 2 - 0.3, ex: "laugh", talk: true, armR: [-2.4, 0.3] }, t);
    shout(t, wt(10, "calls") - 0.1, "MAX!", 760, 480, 100);
    if (after(t, t0)) { dog({ pos: [g.x - 2, g.z + 0.6], y: g.y, yaw: Math.PI / 2 }, t); place(MAX, { pos: [g.x - 2.4, g.z - 1.0], y: g.y, yaw: Math.PI / 2, ex: "proud", armL: [0, 0.2], armR: [0, 0.2] }, t); }
    else { dog({ pos: [6, 7.6], y: 0.25, yaw: -0.5 }, t); }
    poof(t, t0, V(g.x - 2, g.y, g.z + 0.6), 0.8); poof(t, t0, V(g.x - 2.4, g.y, g.z - 1)); camAt(V(g.x + 0.5, 3.4, 13.6), V(g.x - 1.2, 1.6, g.z), 70, 0.1); FX.fish = 0.4; }],
  // 11 — treat for the dog, nothing for Max
  [11, null, (t, u) => { town(); const g = V(16, 0.25, 7.8); place(GIRL, { pos: [g.x, g.z], y: g.y, yaw: -Math.PI / 2 - 0.2, ex: "laugh", armR: [-1.2, 0.1] }, t);
    dog({ pos: [g.x - 2, g.z + 0.6], y: g.y, yaw: Math.PI / 2, head: [-0.4, 0] }, t, 2); BONE.visible = true; BONE.position.copy(headW(GIRL)).add(V(-1.2, -1.4, 0.4)); BONE.rotation.set(0, 0.3, 0.2);
    camAt(V(g.x - 3.5, 1.4, g.z + 3.6), V(g.x - 1.5, 1.4, g.z + 0.4), 66, -0.1); FX.fish = 0.5; FX.over.push(() => label("♥", 330, 760, 120, "#ff5a8a", 14)); }],
  [11, "i", (t, u) => { town(); const g = V(16, 0.25, 7.8); place(MAX, { pos: [g.x - 2.4, g.z - 1.0], y: g.y, yaw: Math.PI / 2 - 0.3, ex: "frown", talk: true, armL: [-1.4, 0.2], armR: [-1.4, -0.2] }, t);
    closeUp(MAX, 3.2, -0.3, 0.4, 62, 0.3); FX.fish = 0.6; }],
  // 12 — idea / write the sign / BARTHOLOMEW
  [12, null, (t, u) => { town(); place(MAX, { pos: [HOME.x, HOME.z], y: HOME.y, yaw: 0, ex: "laugh", talk: true, armR: [-2.9, -0.2], head: [-0.15, 0, 0] }, t); closeUp(MAX, 3.6, 0.5, 0.5, 62, -0.08);
    FX.over.push(() => { const p = backOut((t - LS(12) - 0.2) / 0.3); if (p > 0) { label("💡", 760, 420, 160 * p, "#ffe14d", 0); } }); FX.fish = 0.5; }],
  [12, "changed", (t, u) => { town(); place(MAX, { pos: [HOME.x, HOME.z], y: HOME.y, yaw: 0, ex: "proud", armL: [-1.1, -0.3], armR: [-1.2, 0.25 + 0.2 * Math.sin(t * 25)], head: [0.5, 0, 0] }, t);
    SIGN.visible = true; SIGN.material[4].map = SIGN_B; const h = headW(MAX); SIGN.position.copy(h).add(V(0, -1.2, 1.15)); SIGN.rotation.set(-1.1, 0, 0);
    camAt(h.clone().add(V(0.3, 2.8, 2.6)), h.clone().add(V(0, -1.2, 1.1)), 56, 0.05); FX.fish = 0.35; }],
  [12, "bartholomew", (t, u) => { town(); place(MAX, { pos: [HOME.x, HOME.z], y: HOME.y, yaw: 0, ex: "laugh", armL: [-1.5, -0.1], armR: [-1.5, 0.1] }, t);
    SIGN.visible = true; SIGN.material[4].map = SIGN_B; const h = headW(MAX); SIGN.position.copy(h).add(V(0, -1.35, 1.25)); SIGN.rotation.set(0.05, 0, 0);
    camAt(h.clone().add(V(0.6, -1.9, 4.4 - u * 0.6)), h.clone().add(V(0, 0.3, 0)), 72, -0.15); FX.fish = 0.7; FX.over.push(() => { for (let i = 0; i < 6; i++) label("✦", 540 + Math.cos(t * 3 + i) * 420, 900 + Math.sin(t * 2.3 + i * 2) * 500, 50, "#ffe14d", 6); }); }],
  // 13 — split: nothing happens (empty pot / empty desk / empty goal)
  [13, null, (t, u) => { FX.split = [
    (tt) => { look("room", V(KX, 0, 0), 14); lamp.position.set(KX, 5.5, -1); const pp = POT.position; steam(tt, pp.clone().add(V(0, 1.6, 0)), 6); place(MOM, { pos: [KX + 2.2, -2.4], y: 0, yaw: 0.5, ex: "shock", talk: true, armL: [-2.2, 0.3] }, tt); camAt(V(pp.x - 1.5, pp.y + 3.4, pp.z + 5), V(pp.x - 1, pp.y + 1.5, pp.z), 56, 0.1); },
    (tt) => { look("room", V(CX, 0, 0), 14); lamp.position.set(CX, 6, 0); place(TEACHER, { pos: [CX + 2.5, -5.3], y: 0, yaw: 0, ex: "smile", talk: true, armL: [-1.3, 0.1] }, tt); camAt(V(CX + 0.6, 3.2, 1.8), V(CX + 2.2, 2.8, -4.2), 58, -0.1); },
    (tt) => { look("day", V(0, 0, SZ), 60); BALL.visible = true; BALL.position.set(2 - (tt - LS(13)) * 2.5, 0.55, SZ - 36); BALL.rotation.set(0, 0, (tt - LS(13)) * 4); camAt(V(5, 3, SZ - 26), V(0, 2, SZ - 40), 56, 0.1); } ];
    FX.over.push(() => ["NO POOFS", "NO SOUP", "NO BALL"].forEach((s, i) => { const k = (t - [wt(13, "poofs"), wt(13, "soup"), wt(13, "ball")][i]) / 0.2; if (k > 0) { label("✓", 140, 640 * i + 120, 120 * backOut(k), "#5ad646", 16); } })); }],
  // 14 — silence: grey street, tumbleweed / three weeks
  [14, null, (t, u) => { look("grey", V(-5, 0, 0), 40); place(MAX, { pos: [HOME.x + 2, HOME.z + 1.2], y: -0.6, yaw: 0.3, ex: "sad", legs: [-1.5, -1.5], armL: [-0.6, 0.15], armR: [-0.6, -0.15], head: [0.2, 0, 0] }, t);
    TUMBLE.visible = true; TUMBLE.position.set(-30 + (t - LS(14)) * 9, 0.9 + Math.abs(Math.sin(t * 5)) * 0.6, 2); TUMBLE.rotation.set(0, 0, -t * 6);
    camAt(V(-6, 1.2, 9), V(-13, 1.0, -5), 52, 0); FX.fish = 0.25;
    FX.over.push(() => { octx.save(); octx.translate(780, 380); octx.rotate(0.08); octx.fillStyle = "#1a1a1a"; octx.beginPath(); octx.roundRect(-120, -210, 240, 420, 36); octx.fill(); octx.fillStyle = "#e8edf2"; octx.beginPath(); octx.roundRect(-104, -180, 208, 360, 18); octx.fill(); octx.restore();
      label("0", 790, 340, 120, "#e8322e", 12); label("calls", 790, 440, 46, "#ffffff", 10); }); }],
  [14, "three", (t, u) => { look("grey", V(-5, 0, 0), 40); const wk = Math.min(3, 1 + Math.floor((t - wt(14, "three")) / 0.45));
    place(MAX, { pos: [HOME.x + 2, HOME.z + 1.2], y: -0.6, yaw: 0.3, ex: "sad", legs: [-1.5, -1.5], armL: [-0.6, 0.15], armR: [-0.6, -0.15], head: [0.35, 0, 0] }, t); closeUp(MAX, 4, 1.4, -1.2, 56, 0.08);
    FX.over.push(() => { octx.save(); octx.translate(W / 2, 400); octx.fillStyle = "#ffffff"; octx.strokeStyle = "#101010"; octx.lineWidth = 10; octx.beginPath(); octx.roundRect(-190, -150, 380, 300, 30); octx.fill(); octx.stroke(); octx.fillStyle = "#e8322e"; octx.fillRect(-185, -145, 370, 80); octx.restore();
      label("WEEK", W / 2, 292, 60, "#ffffff", 10); label(String(wk), W / 2, 440, 150, "#101010", 0); }); }],
  // 15 — not even Mom: she points
  [15, null, (t, u) => { look("room", V(KX, 0, 0), 14); lamp.position.set(KX, 5.5, 1); place(MAX, { pos: [KX, 3.3], y: 0.0, yaw: Math.PI, ex: "sad", armL: [-1.2, 0.1], armR: [-1.2, -0.1] }, t);
    place(MOM, { pos: [KX + 3.4, 0.8], y: 0, yaw: -Math.PI / 2 - 0.6, ex: "proud", armR: [-1.6, 0.1], armL: [0, 0.1] }, t); camAt(V(KX - 6.5, 3.8, -0.5), V(KX + 1.4, 2.0, 1.8), 60, 0.12); FX.fish = 0.4; }],
  [15, "pointed", (t, u) => { look("room", V(KX, 0, 0), 14); lamp.position.set(KX, 5.5, 1); place(MOM, { pos: [KX + 3.4, 0.8], y: 0, yaw: -Math.PI / 2 - 0.6, ex: "proud", armR: [-1.6, 0.1] }, t);
    closeUp(MOM, 3.4, -0.4, -1.4, 62, -0.2); FX.over.push(() => label("👉", 780, 980, 150, "#ffffff", 0)); FX.fish = 0.55; }],
  // 16 — sad window / who knew / everybody nods
  [16, null, (t, u) => { town(); place(MAX, { pos: [HOME.x, HOME.z - 1], y: HOME.y, yaw: 0.6, ex: "sad", talk: true, head: [0.25, 0, 0], armL: [0, 0.08], armR: [0, 0.08] }, t); closeUp(MAX, 3, 0, -1.4, 56, -0.08); FX.fish = 0.4; }],
  [16, "who", (t, u) => { town(); place(MAX, { pos: [HOME.x, HOME.z - 1], y: HOME.y, yaw: 0, ex: "smile", talk: true, armL: [-0.5, 1.3], armR: [-0.5, 1.3], head: [0, 0, 0.2] }, t); closeUp(MAX, 4.2, 0.5, 0, 62, 0.12); FX.fish = 0.55; }],
  [16, "okay", (t, u) => { town(); const L = [MOM, TEACHER, GRANDPA, FAN, GIRL]; L.forEach((F, i) => place(F, { pos: [-9 + i * 2.2, 8.2], y: 0.25, yaw: Math.PI, ex: "proud", head: [0.25 * Math.max(0, Math.sin(t * 9 + i)), 0, 0] }, t));
    dog({ pos: [2.6, 8.4], y: 0.25, yaw: Math.PI, head: [0.3 * Math.max(0, Math.sin(t * 9)), 0] }, t); camAt(V(-3.4, 1.6, 3.4), V(-3.4, 2.0, 8.2), 76, 0); FX.fish = 0.85; }],
  // 17 — rip sign back to MAX / night bedroom, sits up
  [17, null, (t, u) => { town(); place(MAX, { pos: [HOME.x, HOME.z], y: HOME.y, yaw: 0, ex: "laugh", armL: [-1.5, -0.1], armR: [-1.5, 0.1], talk: true }, t);
    SIGN.visible = true; SIGN.material[4].map = t > LS(17) + 0.4 ? SIGN_M : SIGN_B; const h = headW(MAX); SIGN.position.copy(h).add(V(0, -1.35, 1.25)); SIGN.rotation.set(0.05, 0, 0); if (t > LS(17) + 0.4 && t < LS(17) + 0.7) FX.shake = 0.4;
    camAt(h.clone().add(V(-0.8, -0.6, 4.4)), h.clone().add(V(0, -0.6, 0)), 62, 0.1); FX.fish = 0.5; }],
  [17, "night", (t, u) => { look("night", V(BX, 0, 0), 14); lamp.position.set(BX + 0.2, 3, -4); const sit = t > wt(17, "strange") - 0.1;
    if (sit) place(MAX, { pos: [BX - 3, -2.4], y: 0.62, yaw: 0, ex: "shock", legs: [-1.5, -1.5], armL: [-0.3, 0.3], armR: [-0.3, 0.3] }, t);
    else { place(MAX, { pos: [BX - 3, -0.9], y: 1.75, yaw: 0, ex: "smile", armL: [0, 0.1], armR: [0, 0.1] }, t); MAX.root.rotation.x = -Math.PI / 2; }
    camAt(V(BX + 2.5, 4.5, 3.5), V(BX - 3, 1.8, -2.4), 58, 0.1); if (sit) FX.shake = 0.3 * Math.exp(-(t - wt(17, "strange")) * 4); FX.fish = 0.45; }],
  // 18 — the tiny voice
  [18, null, (t, u) => { look("night", V(BX, 0, 0), 14); lamp.position.set(BX - 2, 3.4, 0.5); place(MAX, { pos: [BX - 3, -2.4], y: 0.62, yaw: 0, ex: "shock", legs: [-1.5, -1.5], head: [0, 0.35 * Math.sin(t * 1.6), 0] }, t);
    closeUp(MAX, 2.6 - u * 1.0, 0.1, 0.3, 56, 0.05); FX.fish = 0.45; FX.over.push(() => { const a = clamp01((t - wt(18, "max")) / 0.3); if (a > 0) { octx.globalAlpha = a; label("max...", 540 + Math.sin(t * 3) * 40, 520, 90, "#c9b8ff", 10); octx.globalAlpha = 1; } }); }],
  // 19 — poof → void, glass, something enormous
  [19, null, (t, u) => { look("void", V(PX, 0, 0), 20); glow.position.set(PX, 10, 22); const t0 = LS(19); FX.flash = Math.max(0, 1 - (t - t0) / 0.25);
    place(MAX, { pos: [PX, 2], y: Math.max(0, 3 - (t - t0) * 10), yaw: 0, ex: "shock", armL: [-2.6, 0.5], armR: [-2.6, -0.5] }, t); poof(t, t0 + 0.05, V(PX, 0, 2));
    camAt(V(PX + 2.5, 1.2, 9), V(PX, 2.0, 2), 66, 0.15); FX.fish = 0.55; }],
  [19, "glass", (t, u) => { look("void", V(PX, 0, 0), 20); glow.position.set(PX, 10, 22); place(MAX, { pos: [PX, 4.9], y: 0, yaw: 0, ex: "shock", armL: [-2.0, 0.4], armR: [-2.0, -0.4], lean: 0.12 }, t);
    camAt(V(PX + 0.6, 2.4, 10.5), V(PX, 2.4, 4.9), 52, -0.05); FX.fish = 0.4; }],
  [19, "enormous", (t, u) => { look("void", V(PX, 0, 0), 20); glow.position.set(PX, 9, 24); glow.intensity = 70; place(VIEWER, { pos: [PX, 34], y: -26, yaw: Math.PI, ex: "proud", head: [0.1, 0, 0] }, t);
    place(MAX, { pos: [PX, 4.9], y: 0, yaw: 0, ex: "shock", armL: [-2.0, 0.4], armR: [-2.0, -0.4] }, t); camAt(V(PX - 0.8, 1.0, 2.4), V(PX, 9.5, 30), 74, 0.06); FX.fish = 0.7; }],
  // 20 — giant face lit by a screen / wait / that's you
  [20, null, (t, u) => { look("void", V(PX, 0, 0), 20); glow.position.set(PX, 9, 24); glow.intensity = 70; place(VIEWER, { pos: [PX, 34], y: -26, yaw: Math.PI, ex: "proud", head: [0.1, 0.1 * Math.sin(t), 0] }, t);
    camAt(V(PX, 6.5 + u, 8 - u * 2), V(PX, 8, 30), 60, 0); FX.fish = 0.5; FX.dust = 0.4; }],
  [20, "wait", (t, u) => { look("void", V(PX, 0, 0), 20); glow.position.set(PX, 8, 20); place(MAX, { pos: [PX, 3], y: 0, yaw: 0, ex: "smile", armR: [-1.6, -0.6], head: [0, 0, 0.25] }, t); closeUp(MAX, 3, 0.2, 0.5, 56, 0.12); FX.fish = 0.45; }],
  [20, "you", (t, u) => { look("void", V(PX, 0, 0), 20); glow.position.set(PX, 8, 20); place(MAX, { pos: [PX, 3], y: 0, yaw: 0, ex: "shock", talk: true, armR: [-1.6, 0.0], lean: 0.1 }, t);
    closeUp(MAX, 3.2 - u * 1.2, -0.3, 0, 74, 0); FX.shake = 0.5 * Math.exp(-(t - wt(20, "you")) * 4); FX.lines = 1; FX.fish = 0.9; }],
  // 21 — that counts / sorry
  [21, null, (t, u) => { look("void", V(PX, 0, 0), 20); glow.position.set(PX, 8, 20); place(MAX, { pos: [PX, 3], y: 0, yaw: 0.2, ex: "proud", talk: true, armL: [-0.8, 0.6], armR: [-0.8, 0.6] }, t); closeUp(MAX, 4, 0.6, -0.8, 60, -0.1); FX.fish = 0.5; }],
  [21, "sorry", (t, u) => { look("void", V(PX, 0, 0), 20); glow.position.set(PX, 8, 20); place(MAX, { pos: [PX, 3], y: 0, yaw: 0, ex: "laugh", talk: true, armL: [-2.7, 0.4], armR: [-2.7, -0.4], head: [0, 0, -0.2] }, t);
    closeUp(MAX, 2.8, 0, 0, 70, 0.2); FX.fish = 0.75; FX.over.push(() => label("SORRY!", 540, 420, 130 * backOut((t - wt(21, "sorry")) / 0.2), "#ff8ad0", 16, -0.1)); }],
  // 22 — life in the phone: apps / warm battery / Wi-Fi
  [22, null, (t, u) => { look("void", V(PX, 0, -4), 24); glow.position.set(PX, 10, 10); const x = PX - 4 + u * 5;
    place(MAX, { pos: [x, -4], y: 0, yaw: Math.PI / 2, ex: "smile", talk: true, legs: [Math.sin(t * 10) * 0.6, -Math.sin(t * 10) * 0.6], armL: [-Math.sin(t * 10) * 0.6, 0.06], armR: [Math.sin(t * 10) * 0.6, 0.06] }, t);
    camAt(V(PX + 3, 5, 8), V(PX - 1, 4.5, -8), 70, -0.1); FX.fish = 0.6; }],
  [22, "warm", (t, u) => { look("void", V(PX, 0, -4), 24); glow.position.set(PX - 6, 6, 4); place(MAX, { pos: [PX - 6.3, -3.0], y: 0.3, yaw: Math.PI / 2, ex: "laugh", legs: [-1.5, -1.5], armL: [-2.9, 0.3], armR: [-2.9, -0.3] }, t);
    camAt(V(PX - 3.4, 2.8, 2.2), V(PX - 6.2, 1.8, -3), 60, 0.15); FX.fish = 0.5; }],
  [22, "wi-fi", (t, u) => { look("void", V(PX, 0, -4), 24); glow.position.set(PX + 7, 8, -4); place(MAX, { pos: [PX + 7, -6], y: 0, yaw: 0, ex: "laugh", talk: true, armL: [-2.9, 0.5], armR: [-2.9, -0.5], hop: Math.abs(Math.sin(t * 8)) * 0.4 }, t);
    camAt(V(PX + 5.5, 1.0, 1), V(PX + 7, 5, -7), 74, -0.12); FX.fish = 0.8; }],
  // 23 — ate an app, sorry again
  [23, null, (t, u) => { look("void", V(PX, 0, -4), 24); glow.position.set(PX, 8, 6); const a = APPS[5], bite = clamp01((t - LS(23) - 0.6) / 0.8);
    place(MAX, { pos: [PX, -2], y: 0, yaw: 0, ex: bite > 0.95 ? "laugh" : "smile", talk: true, armL: [-1.7, -0.3], armR: [-1.7, 0.3] }, t); const h = headW(MAX);
    a.position.copy(h).add(V(0, -0.9 + bite * 0.5, 0.9 - bite * 0.3)); a.scale.setScalar(Math.max(0.01, 0.45 * (1 - bite))); a.rotation.set(0, 0, 0);
    closeUp(MAX, 3.4, 0.2, 0.4, 62, 0.1); FX.fish = 0.55; FX.over.push(() => { if (t > wt(23, "sorry")) label("SORRY AGAIN!", 540, 420, 100, "#ff8ad0", 14, 0.08); }); }],
  // 24 — the giant thumb / don't scroll
  [24, null, (t, u) => { look("void", V(PX, 0, 0), 20); glow.position.set(PX, 10, 10); const k = easeOut((t - LS(24)) / 1.2);
    THUMB.visible = true; THUMB.position.set(PX + 1.5, 34 - k * 15, 1); THUMB.rotation.set(0.25, 0, 0.1); place(MAX, { pos: [PX, 2], y: 0, yaw: 0, ex: "shock", armL: [-2.6, 0.4], armR: [-2.6, -0.4] }, t);
    camAt(V(PX + 1, 0.8, 9), V(PX + 0.5, 9, 0), 76, 0.2); FX.fish = 0.85; }],
  [24, "no", (t, u) => { look("void", V(PX, 0, 0), 20); glow.position.set(PX, 10, 10); THUMB.visible = true; THUMB.position.set(PX + 1.5, 19 - u * 2, 1); THUMB.rotation.set(0.25, 0, 0.1);
    place(MAX, { pos: [PX, 2], y: 0, yaw: 0, ex: "shock", talk: true, armL: [-2.9, 0.5 + 0.3 * Math.sin(t * 20)], armR: [-2.9, -0.5 - 0.3 * Math.sin(t * 20)] }, t);
    closeUp(MAX, 2.8, 0.2, 0, 74, 0.2 * Math.sin(t * 10)); FX.shake = 0.6; FX.lines = 1.2; FX.fish = 0.9; FX.over.push(() => { if (t > wt(24, "don")) label("DON'T SCROLL!", 540, 420, 110, "#ff3b3b", 16, -0.06); }); }],
  // 25 — thumb leaves; relief
  [25, null, (t, u) => { look("void", V(PX, 0, 0), 20); glow.position.set(PX, 10, 10); THUMB.visible = true; THUMB.position.set(PX + 1.5, 17 + easeIn(u * 1.3) * 25, 1); THUMB.rotation.set(0.25, 0, 0.1);
    place(MAX, { pos: [PX, 2], y: 0, yaw: 0, ex: u > 0.4 ? "laugh" : "smile", talk: true, armR: [-2.7, -1.0 + 0.15 * Math.sin(t * 8)], armL: [0, 0.1], head: [0, 0, 0.15] }, t); closeUp(MAX, 4, 0.8, 0.5, 60, -0.06); FX.fish = 0.5; }],
  // 26 — here's the thing / home / one way out
  [26, null, (t, u) => { look("void", V(PX, 0, 0), 20); glow.position.set(PX, 8, 10); place(MAX, { pos: [PX, 2], y: 0, yaw: 0, ex: "smile", talk: true, armL: [-0.9, 0.3], armR: [-0.9, 0.3] }, t); closeUp(MAX, 3.0, 0, -0.5, 58, 0.08); FX.fish = 0.5; }],
  [26, "home", (t, u) => { look("void", V(PX, 0, -4), 24); glow.position.set(PX, 8, 6); const a = APPS[3]; a.position.set(PX - 1.6, 3.6, -3.8); a.scale.setScalar(1);
    place(MAX, { pos: [PX + 0.8, -2], y: 0, yaw: -0.6, ex: "sad", talk: true, armL: [-1.5, 0.2] }, t); camAt(V(PX + 3.4, 3.6, 3), V(PX - 0.5, 3, -3.5), 58, -0.1); FX.fish = 0.4; }],
  [26, "one", (t, u) => { look("void", V(PX, 0, 0), 20); glow.position.set(PX, 8, 10); place(MAX, { pos: [PX, 2], y: 0, yaw: 0, ex: "proud", talk: true, armR: [-2.9, -0.1] }, t); closeUp(MAX, 3.6, -0.5, 0.4, 66, 0.15);
    FX.over.push(() => label("1", 770, 520, 220 * backOut((t - wt(26, "one")) / 0.2), "#ffe14d", 20)); FX.fish = 0.6; }],
  // 27 — somebody has to say it / split: everybody says Bartholomew
  [27, null, (t, u) => { look("void", V(PX, 0, 0), 20); glow.position.set(PX, 8, 10); place(MAX, { pos: [PX, 2], y: 0, yaw: 0.25, ex: "smile", talk: true, armL: [-1.2, -0.3], armR: [-0.2, 0.3] }, t); closeUp(MAX, 3.4, 0.4, 1.0, 60, -0.12); FX.fish = 0.5; }],
  [27, "back", (t, u) => { FX.split = [
    (tt) => { look("room", V(KX, 0, 0), 14); lamp.position.set(KX, 5.5, -1); place(MOM, { pos: [KX + 2.2, -2.4], y: 0, yaw: 0.5, ex: "shock", talk: true, armL: [-2.2, 0.3] }, tt); closeUp(MOM, 3.4, 0, 0.5, 56, 0.1); },
    (tt) => { town(); place(GRANDPA, { pos: [PORCH.x + 1.6, PORCH.z - 0.2], y: 0.35, yaw: Math.PI, ex: "shock", talk: true, legs: [-1.5, -1.5] }, tt); closeUp(GRANDPA, 3.4, 0, -0.5, 56, -0.1); },
    (tt) => { look("room", V(CX, 0, 0), 14); lamp.position.set(CX, 6, 0); place(TEACHER, { pos: [CX + 2.5, -5.3], y: 0, yaw: 0, ex: "smile", talk: true, armL: [-1.3, 0.1] }, tt); closeUp(TEACHER, 3.4, 0, 0.4, 56, 0.1); } ];
    FX.over.push(() => [0, 1, 2].forEach((i) => bubble("BARTHOLOMEW?", 600, 640 * i + 160, 70, (t - wt(27, "bartholomew") + 0.4 - i * 0.2) / 0.18))); }],
  // 28 — it has to be you / 3-2-1
  [28, null, (t, u) => { look("void", V(PX, 0, 0), 20); glow.position.set(PX, 8, 10); place(MAX, { pos: [PX, 2], y: 0, yaw: 0, ex: "proud", talk: true, armR: [-1.6, 0.0] }, t); closeUp(MAX, 3.6, 0, 0, 66, 0.1); FX.fish = 0.6; }],
  [28, "ready", (t, u) => { look("void", V(PX, 0, 0), 20); glow.position.set(PX, 8, 10); const n = t > wt(28, "one") ? 1 : t > wt(28, "two") ? 2 : t > wt(28, "three") ? 3 : 0;
    place(MAX, { pos: [PX, 2], y: 0, yaw: 0, ex: n ? "shock" : "smile", talk: true, lean: 0.12 }, t); closeUp(MAX, 3.2 - (3 - n) * 0.45, 0, 0, 70, 0); if (n) FX.shake = 0.3;
    FX.over.push(() => { if (n) label(String(n), 540, 470, 300 * backOut((t - wt(28, ["three", "two", "one"][3 - n])) / 0.15), "#ffe14d", 24); }); FX.fish = 0.85; }],
  // 29 — say my name (→ loops into the hook's white dive)
  [29, null, (t, u) => { look("void", V(PX, 0, 0), 20); glow.position.set(PX, 8, 10); place(MAX, { pos: [PX, 2], y: 0, yaw: 0, ex: "smile", talk: t < LE(29), head: [0.08, 0, 0] }, t);
    closeUp(MAX, 1.9 - u * 0.4, -0.25, 0, 72, 0); FX.fish = 1.0; FX.flash = clamp01((t - TIM.dur + 0.35) / 0.3); }],
];

// ---------------- timeline ----------------
let CUTS = [];
const buildCuts = () => { CUTS = SHOTS.map(([L, w, f]) => ({ t: (w ? wt(L, w) : LS(L)) - 0.06, f })).sort((a, b) => a.t - b.t); CUTS[0].t = 0; window.MIDS = CUTS.map((c, i) => +((c.t + (CUTS[i + 1]?.t ?? TIM.dur)) / 2).toFixed(2)); };
const KEY = { max: "#ffe14d", poof: "#ffffff", soup: "#ff8a1f", hot: "#ff5a1f", bartholomew: "#c9a6ff", you: "#ffe14d", sorry: "#ff8ad0", scroll: "#ff3b3b", dog: "#ffe14d", teleport: "#4fd8ff", chaos: "#ff5a5a", treat: "#ffe14d", nothing: "#ff5a5a",
  name: "#ffe14d", phone: "#4fd8ff", "wi-fi": "#7fffd0", thumb: "#ffb38a", glass: "#9fd0ff", darkness: "#9f9fff", enormous: "#ff5a5a", three: "#ffe14d", two: "#ffe14d", one: "#ffe14d", silence: "#bbbbbb", grandpa: "#e0bf86", mom: "#ff8a8a" };
const drawCaption = (t) => { const w = [...WORDS].reverse().find((x) => t >= x.s - 0.02); if (!w || t > w.e + 0.35) return;
  const txt = w.w.replace(/[.,!?]/g, "").toLowerCase(), key = norm(txt), p = clamp01((t - w.s) / 0.09), s = lerp(1.25, 1, easeOut(p));
  octx.save(); octx.translate(W / 2, H * 0.66); octx.scale(s, s); octx.font = "700 96px Fredoka"; octx.textAlign = "center"; octx.textBaseline = "middle"; octx.lineJoin = "round";
  octx.shadowColor = "rgba(0,0,0,0.5)"; octx.shadowBlur = 10; octx.shadowOffsetY = 6; octx.lineWidth = 18; octx.strokeStyle = "#101010"; octx.strokeText(txt, 0, 0);
  octx.shadowColor = "transparent"; octx.fillStyle = KEY[key] ?? "#fffbe8"; octx.fillText(txt, 0, 0); octx.restore(); };
const resetFrame = () => { hideAll(); FX.lines = 0; FX.shake = 0; FX.fish = 0.35; FX.roll = 0; FX.flash = 0; FX.split = null; FX.dust = 0; FX.over.length = 0; puffI = 0; starI = 0;
  PUFF.forEach((m) => (m.visible = false)); STAR.forEach((m) => (m.visible = false)); CONF.forEach((m) => (m.visible = false)); BALL.visible = TUMBLE.visible = BONE.visible = SIGN.visible = THUMB.visible = false;
  APPS.forEach((a) => { a.position.copy(a.userData.base); a.scale.setScalar(1); a.rotation.set(0, Math.sin(a.userData.base.x) * 0.1, 0); }); };
let FRAME = 0;
const finishCam = (t) => { const sh = FX.shake; if (sh > 0) { cam.position.add(V(Math.sin(t * 91) * 0.12 * sh, Math.sin(t * 77 + 1) * 0.12 * sh, 0)); }
  cam.rotateZ(FX.roll + (sh > 0 ? Math.sin(t * 63) * 0.03 * sh : 0)); };
const renderView = (t) => { scene.updateMatrixWorld(true); finishCam(t); grade.uniforms.k.value = FX.fish; grade.uniforms.sat.value = SAT; grade.uniforms.flash.value = FX.flash; composer.render(); };
window.render = (t) => {
  FRAME = Math.round(t * 30); resetFrame(); waveBob(t);
  let i = 0; while (i + 1 < CUTS.length && t >= CUTS[i + 1].t) i++; const c = CUTS[i], c1 = CUTS[i + 1]?.t ?? TIM.dur, u = clamp01((t - c.t) / (c1 - c.t));
  c.f(t, u, c1 - c.t);
  if (FX.split) { const panels = FX.split, over = [...FX.over], lines = FX.lines; octx.fillStyle = "#000"; octx.fillRect(0, 0, W, H);
    panels.forEach((pf, k) => { resetFrame(); FX.fish = 0.3; pf(t); renderView(t); octx.drawImage(renderer.domElement, 0, (H - 640) / 2, W, 640, 0, k * 640, W, 640); });
    octx.fillStyle = "#ffffff"; octx.fillRect(0, 636, W, 8); octx.fillRect(0, 1276, W, 8); FX.over = over; FX.lines = lines;
  } else { renderView(t); octx.drawImage(renderer.domElement, 0, 0); }
  if (FX.dust) dust(t, FX.dust); speedLines(FX.lines, FX.lc[0], FX.lc[1], FRAME); FX.over.forEach((f) => f()); drawCaption(t);
  return true;
};
const waveBob = (t) => { CLOUDS.forEach((c, i) => (c.position.x += 0)); POT.children.forEach((b) => { if (b.userData.ph != null) b.position.y = 1.28 + Math.abs(Math.sin(t * 6 + b.userData.ph)) * 0.08; });
  STAD.children.forEach((b) => { if (b.userData.bob != null) b.position.y += 0; }); WIFI.scale.setScalar(1 + Math.sin(t * 4) * 0.05); };
Promise.all([document.fonts.load("700 96px Fredoka"), fetch("voice/timing.json").then((r) => r.json()).catch(() => null), fetch("voice/words.json").then((r) => r.json()).catch(() => [])]).then(([, tm, w]) => {
  if (tm) TIM = tm; WORDS = w; buildCuts(); window.DUR = TIM.dur; window.render(parseFloat(new URLSearchParams(location.search).get("t") ?? "0.5")); document.title = "READY"; window.READY = true; });
</script>
</body>
</html>
