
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
const TM = V(4, 0.25, 7.2);
const giant = (t, p = {}) => monster(t, p);
const crowdUp = (t, ex = "shock") => { place(MOM, { pos: [0.6, 6.4], y: 0.25, yaw: Math.PI - 0.3, ex, head: [-0.6, 0, 0], armL: [-0.3, 0.3], armR: [-2.4, -0.2] }, t);
  place(GIRL, { pos: [7.4, 6.2], y: 0.25, yaw: Math.PI + 0.4, ex, head: [-0.6, 0, 0], armL: [-2.6, 0.3], armR: [-2.6, -0.3] }, t);
  place(FAN, { pos: [-1.8, 7.6], y: 0.25, yaw: Math.PI - 0.6, ex, head: [-0.5, 0, 0] }, t); };
const gearUp = (t) => { const LT = 1.55;
  place(MOM, { pos: [4, 6.2], y: 0.25 + 1.6, yaw: Math.PI - 0.2, ex: "proud", armL: [0, 0.3], armR: [0, 0.3], legs: [0.04 * Math.sin(t * 8), -0.04 * Math.sin(t * 8)] }, t); HEELS[0].visible = HEELS[1].visible = true;
  HEELS[0].position.set(4 - 0.25, 0.25 + 0.8, 6.2); HEELS[1].position.set(4 + 0.25, 0.25 + 0.8, 6.2);
  place(FAN, { pos: [-6, 6.4], y: 0.25, yaw: Math.PI + 0.3, ex: "proud", armR: [-0.3, -0.2] }, t); const fh = headW(FAN); HATS.forEach((h, i) => { h.visible = true; h.position.copy(fh).add(V(0.05 * Math.sin(t * 5 + i), 0.95 + i * 0.85, 0)); });
  place(GRANDPA, { pos: [8, 3.5], y: 3.4, yaw: Math.PI - 0.5, ex: "shock", armL: [-2.6, 0.5], armR: [-2.6, -0.5], tilt: 0.08 * Math.sin(t * 5) }, t); LADS[0].visible = true; LADS[0].position.set(8, 0, 3.0); LADS[0].rotation.set(0.04 * Math.sin(t * 5), 0.5, 0.06 * Math.sin(t * 5));
  place(GIRL, { pos: [-1, 7.2], y: 0.25 + 1.6, yaw: Math.PI, ex: "laugh" }, t); HEELS[2].visible = HEELS[3].visible = true; HEELS[2].position.set(-1.25, 0.25 + 0.8, 7.2); HEELS[3].position.set(-0.75, 0.25 + 0.8, 7.2);
  place(TEACHER, { pos: [-8, 3], y: 2.8, yaw: Math.PI / 2, ex: "smile" }, t); LADS[1].visible = true; LADS[1].position.set(-8, 0, 2.6); LADS[1].rotation.set(0, Math.PI / 2, 0);
  place(LEO, { pos: [-2, 3], y: 0, yaw: 0.1, scale: LT, ex: "frown", head: [0.25, 0, 0] }, t); };
const party = (t, withLeo, turn = 0) => { const c = V(CL.x + 2, CL.y, CL.z + 4);
  TALLFOLK.forEach((F, i) => { const a = i * 1.257 + 0.4, r = 7.5; place(F, { pos: [c.x + Math.cos(a) * r, c.z + Math.sin(a) * r], y: c.y, yaw: Math.atan2(-Math.cos(a), -Math.sin(a)) + turn * (i % 2 ? 1 : -1) * 0.6 + (turn ? 0.9 : 0), scale: 1.5 + (i % 3) * 0.15, ex: turn ? "shock" : "laugh", armR: [-1.9 + 0.3 * Math.sin(t * 6 + i), -0.2], talk: !turn && i % 2 === 0 }, t); });
  if (withLeo) place(LEO, { pos: [c.x + 1.5, c.z + 8.8], y: c.y, yaw: Math.PI + 0.2 + (turn ? 1.2 : 0), scale: 1.55, ex: turn ? "shock" : "laugh", armR: [-1.5, -0.2] }, t); };
const SHOTS = [
  // 0 — dive out of the sky over the town, the giant towering behind
  [0, null, (t, u) => { town(); giant(t); const k = easeIn(Math.min(1, u * 1.1));
    place(TALLMAN, { pos: [TM.x, TM.z], y: TM.y, yaw: 0.2, scale: [1, 1.3, 1], ex: "smile" }, t); crowdUp(t, "smile");
    camAt(lerpV(V(30, 140, 70), V(TM.x + 6, 6, TM.z + 12), k), lerpV(V(0, 20, -40), V(TM.x - 1, 3, TM.z - 4), k), 76, (1 - k) * 0.8);
    FX.lines = 1.2 * (1 - k * 0.5); FX.fish = 0.6; FX.dust = 0.5;
    FX.over.push(() => { const p = backOut((t - wt(0, "sunday")) / 0.25); if (p > 0 && t < wt(0, "giant") + 0.1) { octx.save(); octx.translate(W / 2, 400); octx.rotate(-0.06); octx.scale(p, p);
      octx.fillStyle = "#ffffff"; octx.strokeStyle = "#101010"; octx.lineWidth = 12; octx.beginPath(); octx.roundRect(-230, -150, 460, 300, 34); octx.fill(); octx.stroke(); octx.fillStyle = "#e8322e"; octx.fillRect(-224, -144, 448, 90); octx.restore();
      label("SUNDAY", W / 2, 300, 72, "#ffffff", 10, -0.06); label("☠", W / 2, 440, 130, "#101010", 0); } }); }],
  [0, "giant", (t, u) => { town(); giant(t, { head: [0.45, 0, 0], roar: clamp01((t - wt(0, "giant") - 0.2) / 0.3) * 0.9, angry: 1, look: [0, -0.4] });
    camAt(V(14 + u, 1.2, 4), V(0, 46 + u * 4, -78), 76, -0.1); FX.fish = 0.75; FX.shake = 0.35 * Math.exp(-(t - wt(0, "giant")) * 3) + 0.06; FX.dust = 0.4; }],
  [0, "tallest", (t, u, d) => { town(); giant(t); const k = clamp01(u * 1.6), lift = clamp01((u - 0.55) / 0.45);
    place(TALLMAN, { pos: [TM.x, TM.z], y: TM.y + easeIn(lift) * 30, yaw: Math.PI - 0.3, scale: [1, 1.3, 1], ex: u > 0.45 ? "shock" : "smile", armL: u > 0.5 ? [-2.7, 0.4] : [0, 0.1], armR: u > 0.5 ? [-2.7, -0.4] : [0, 0.1], legs: lift > 0 ? [Math.sin(t * 25) * 0.7, -Math.sin(t * 25) * 0.7] : [0, 0] }, t);
    crowdUp(t, u > 0.45 ? "shock" : "smile"); HAND.visible = true; curlHand(clamp01((u - 0.4) / 0.15)); HAND.scale.setScalar(0.85);
    HAND.position.set(TM.x - 0.4, lerp(36, 4.6, easeOut(k)) + easeIn(lift) * 30, TM.z - 2.2); HAND.rotation.set(0.25, 0, 0);
    camAt(V(TM.x + 4.5, 1.6, TM.z - 7), V(TM.x - 0.5, 4.5 + lift * 12, TM.z), 72, 0.12); if (u > 0.45) FX.shake = 0.35; FX.fish = 0.55; }],
  // 1 — nobody knows where: three quick full-frame shrugs
  ...[["nobody", MOM, 1], ["knows", GRANDPA, -1], ["where", FAN, 1]].map(([w, F, side], i) => [1, i ? w : null, (t, u) => { town();
    place(F, { pos: [-2, 7.0], y: 0.25, yaw: Math.PI, ex: "frown", armL: [-0.35, 1.35], armR: [-0.35, 1.35], head: [0, 0, 0.25 * side] }, t); closeUp(F, 3.6 - u * 0.5, 0.3, 0.5 * side, 58, 0.14 * side); FX.fish = 0.6;
    FX.over.push(() => { const p = backOut((t - (i ? wt(1, w) : LS(1))) / 0.2); if (p > 0) label("?", side > 0 ? 830 : 250, 430, 220 * p, "#ffe14d", 18, 0.2 * side); }); }]),
  // 2 — I'm Leo / the shortest kid in town
  [2, null, (t, u) => { town(); place(LEO, { pos: [2, -7.0], y: 0.25, yaw: 0, scale: 0.75, ex: "laugh", talk: true, armR: [-2.6, -0.2 + 0.25 * Math.sin(t * 12)] }, t); closeUp(LEO, 2.2 - u * 0.3, -0.5, 0.25, 72, 0.06, 0.15); FX.fish = 0.8;
    FX.over.push(() => label("LEO", W / 2, 330, 200 * backOut((t - wt(2, "leo")) / 0.25), "#ff8a1f", 22)); }],
  [2, "shortest", (t, u) => { town(); const row = [[GIRL, 1.15], [KIDS[0], 1.1], [KIDS[2], 1.02], [KIDS[1], 0.95], [LEO, 0.72]];
    row.forEach(([F, sc], i) => place(F, { pos: [0.4 + i * 2.2, -8.1], y: 0.25, yaw: 0, scale: sc, ex: F === LEO ? "proud" : "smile", armL: [0, 0.08], armR: [0, 0.08] }, t));
    camAt(V(lerp(0.5, 9.2, ease(u)), 2.0, -1.0), V(lerp(0.6, 9.2, ease(u)), 1.7, -8.1), 58, 0.06); FX.fish = 0.45;
    FX.over.push(() => { if (u > 0.55) { const p = toScr(headW(LEO)); label("⬇", p[0], p[1] - 230, 110, "#ffe14d", 14); label("SHORTEST", p[0], p[1] - 360, 80, "#ffe14d", 14, -0.08); } }); }],
  // 3 — little brother
  [3, null, (t, u) => { town(); place(LEO, { pos: [1.4, -7.0], y: 0.25, yaw: 0.25, scale: 0.75, ex: "smile", talk: true, armR: [-0.4, -0.6] }, t);
    place(BRO, { pos: [3.0, -6.6], y: 0.25, yaw: -0.2, scale: 0.55, ex: "laugh", armR: [-2.6, -0.2 + 0.3 * Math.sin(t * 13)] }, t);
    camAt(V(2.6, 1.0, -2.2), V(2.2, 1.3, -6.8), 64, 0.08); FX.fish = 0.55; FX.over.push(() => { const p = backOut((t - wt(3, "brother")) / 0.25); if (p > 0) { const q = toScr(headW(BRO)); label("BROTHER", q[0], q[1] - 260, 90 * p, "#5ad646", 14, -0.06); } }); }],
  [3, "he", (t, u) => { town(); place(BRO, { pos: [3.0, -6.6], y: 0.25, yaw: -0.1, scale: 0.55, ex: "laugh", talk: false, head: [-0.3, 0, 0] }, t);
    place(LEO, { pos: [1.9, -7.2], y: 0.25, yaw: 0.6, scale: 0.75, ex: "proud", armR: [-1.6, -0.9] }, t); const h = headW(BRO); camAt(h.clone().add(V(0.4, -0.25, 1.6)), h.clone().add(V(0, 0.35, 0)), 74, -0.12); FX.fish = 0.85;
    FX.over.push(() => label("EVEN SHORTER", W / 2, 360, 96 * backOut((t - wt(3, "shorter")) / 0.2), "#4fd8ff", 14, 0.05)); }],
  // 4 — tired of being short / buys vitamins
  [4, null, (t, u) => { town(); place(LEO, { pos: [5, -8.0], y: 0.45 + 0.05 * Math.sin(t * 10), yaw: Math.PI, scale: 0.75, ex: "frown", armL: [-3.0, 0.1], armR: [-3.0, -0.1], head: [-0.5, 0, 0] }, t);
    camAt(V(8.6, 1.5, -6.6), V(5, 1.7, -8.4), 60, 0.25); FX.fish = 0.5; }],
  [4, "so", (t, u) => { town(); place(FAN, { pos: [MKT.x + 0.4, MKT.z - 1.8], y: 0.25, yaw: 0, ex: "laugh", talk: true, armL: [-1.4, 0.2] }, t);
    place(LEO, { pos: [MKT.x - 0.6, MKT.z + 2.0], y: 0.25, yaw: Math.PI - 0.4, scale: 0.75, ex: "laugh", armR: [-2.9, -0.1] }, t);
    BOTTLE.visible = true; const h = headW(LEO); BOTTLE.position.copy(h).add(V(-0.35, 0.9, 0.2)); BOTTLE.rotation.set(0, 0.6 + t * 0.6, 0.1);
    camAt(h.clone().add(V(-1.6, 0.5, -2.8)), h.clone().add(V(0, 0.5, 0)), 64, -0.15); FX.fish = 0.6;
    FX.over.push(() => { for (let i = 0; i < 6; i++) label("✦", 540 + Math.cos(t * 3 + i) * 330, 620 + Math.sin(t * 2.4 + i * 2) * 360, 50, "#ffe14d", 6); }); }],
  // 5 — one a week / took all twelve
  [5, null, (t, u) => { town(); place(LEO, { pos: [MKT.x - 0.6, MKT.z + 2.0], y: 0.25, yaw: Math.PI - 0.4, scale: 0.75, ex: "smile", talk: true, armR: [-1.8, -0.4] }, t);
    BOTTLE.visible = true; const h = headW(LEO), y = LEO.root.rotation.y; BOTTLE.position.copy(h).add(front(y).multiplyScalar(0.55)).add(right(y).multiplyScalar(-0.35)).add(V(0, -0.15, 0)); BOTTLE.rotation.set(0, y + Math.PI * 0.5, 0);
    closeUp(LEO, 2.0, 0.1, -0.25, 50, 0.1, -0.1); FX.fish = 0.45; FX.over.push(() => label("1 / WEEK", W / 2, 380, 110 * backOut((t - LS(5) - 0.1) / 0.2), "#3aa03a", 14, -0.06)); }],
  [5, "i", (t, u) => { town(); const t0 = wt(5, "i"), k = clamp01((t - t0) / 1.0);
    place(LEO, { pos: [MKT.x - 0.6, MKT.z + 2.0], y: 0.25, yaw: Math.PI - 0.4, scale: 0.75, ex: "laugh", armR: [-2.9, 0.3], head: [-0.6, 0, 0] }, t);
    BOTTLE.visible = true; const h = headW(LEO); BOTTLE.position.copy(h).add(V(0.15, 0.7, -0.15)); BOTTLE.rotation.set(0, 0, 2.4);
    PILLS.forEach((p, i) => { const a = clamp01(k * 1.6 - i * 0.05); p.visible = a > 0 && a < 1; p.position.copy(BOTTLE.position).lerp(h.clone().add(V(0, -0.1, -0.35)), a); p.position.y += Math.sin(a * Math.PI) * 0.4; p.rotation.set(t * 9 + i, t * 7, 0); });
    closeUp(LEO, 2.6, 0.2, -0.4, 66, 0.2); FX.shake = k > 0.5 ? 0.25 : 0; FX.fish = 0.7;
    FX.over.push(() => label("x" + Math.max(1, Math.min(12, Math.floor(k * 13))), 800, 420, 150, "#ff3b6b", 18, 0.15)); }],
  // 6 — feet out the window / saturday night
  [6, null, (t, u) => { look("night", V(-15, 0, -12), 30); lamp.position.set(-17, 8, -12); lamp.intensity = 25; FEET.visible = true; LITWIN.visible = true; FEET.rotation.y = Math.sin(t * 2) * 0.04;
    camAt(V(-9 + u, 2.2, -2), V(-16, 7.8, -13), 62, -0.12); FX.fish = 0.6; FX.over.push(() => { if (t > wt(6, "window")) label("BOING!", 760, 420, 120, "#ffe14d", 16, 0.2); }); }],
  [6, "it", (t, u) => { look("night", V(-5, 0, -40), 60); monster(t, { pos: [30, -170], scale: 2.6, look: [0, -0.1], irisCol: ["#ffd21f", "#ffd21f"] }); FEET.visible = true; LITWIN.visible = true;
    camAt(V(-6, 6, 4), V(10, 26, -170), 56, 0.06); FX.fish = 0.45;
    FX.over.push(() => { const p = backOut((t - wt(6, "saturday")) / 0.25); if (p > 0) { octx.save(); octx.translate(W / 2, 520); octx.rotate(-0.05); octx.scale(p, p); octx.fillStyle = "#ffffff"; octx.strokeStyle = "#101010"; octx.lineWidth = 12; octx.beginPath(); octx.roundRect(-230, -150, 460, 300, 34); octx.fill(); octx.stroke(); octx.fillStyle = "#2f6fe0"; octx.fillRect(-224, -144, 448, 90); octx.restore();
      label("SATURDAY", W / 2, 420, 66, "#ffffff", 10, -0.05); label("NIGHT", W / 2, 560, 96, "#101010", 0, -0.05); } }); }],
  // 7 — the whole town goes tall: heels, hats, ladders
  [7, null, (t, u) => { town(); const LT = 1.55; place(LEO, { pos: [-2, 3], y: 0, yaw: 0.1, scale: LT, ex: "frown", head: [0.25, 0, 0], armL: [0, 0.1], armR: [0, 0.1] }, t);
    gearUp(t); camAt(V(9 - u * 3, 1.5, 15), V(-1, 3.5, 2), 72, 0.12); FX.fish = 0.75; }],
  [7, "heels", (t, u) => { town(); gearUp(t); const f = V(4, 0.25, 6.2); camAt(V(f.x + 1.6, 0.9, f.z + 3.2), V(f.x, 1.6, f.z), 66, -0.15); FX.fish = 0.6; }],
  [7, "hats", (t, u) => { town(); gearUp(t); closeUp(FAN, 4.2, 1.0, 0.6, 62, 0.15, 1.0); FX.fish = 0.6; }],
  [7, "ladders", (t, u) => { town(); gearUp(t); const h = headW(GRANDPA); camAt(h.clone().add(V(-3.2, -3.2, 2.2)), h.clone().add(V(0, -1.2, 0)), 70, -0.2 + 0.08 * Math.sin(t * 6)); FX.fish = 0.7; }],
  // 8 — hiding behind the church, knees in ears
  [8, null, (t, u) => { town(); place(LEO, { pos: [3.2, -49.2], y: -1.4, yaw: 0, scale: 1.55, ex: "frown", legs: [-1.8, -1.8], armL: [-1.4, 0.3], armR: [-1.4, -0.3], lean: 0.25 }, t);
    monster(t, { pos: [0, -150], y: -60, scale: 3 }); camAt(V(7.5, 3.0, -40), V(1.5, 3.5, -53), 64, 0.1); FX.fish = 0.45; }],
  [8, "knees", (t, u) => { town(); place(LEO, { pos: [3.2, -49.2], y: -1.4, yaw: 0, scale: 1.55, ex: "frown", legs: [-1.8, -1.8], armL: [-1.4, 0.3], armR: [-1.4, -0.3], lean: 0.25, head: [0.15, 0.25 * Math.sin(t * 9), 0] }, t);
    closeUp(LEO, 4.2, 0.6, 0.9, 62, -0.1); FX.fish = 0.6; FX.over.push(() => label("💦", 360, 640, 100, "#ffffff", 0)); }],
  // 9 — twelve o'clock / monster over the hills / traffic-light eyes
  [9, null, (t, u) => { town(); camAt(V(3, 9, -44), V(0, 11, -54), 50, 0.08); const k = backOut((t - LS(9)) / 0.25); FX.shake = 0.35 * Math.exp(-(t - LS(9)) * 3);
    FX.over.push(() => { octx.save(); octx.translate(W / 2, 470); octx.scale(k, k); octx.fillStyle = "rgba(10,12,28,0.8)"; octx.beginPath(); octx.roundRect(-250, -110, 500, 220, 40); octx.fill(); octx.restore(); label("12:00", W / 2, 475, 170 * k, "#ff3b3b", 20); label("DONG!", 300, 760, 90, "#ffe14d", 14, -0.2); }); }],
  [9, "monster", (t, u) => { town(); const k = easeOut((t - wt(9, "monster")) / 1.8); monster(t, { pos: [0, -150], y: -62 + k * 62, scale: 3, walk: false, angry: 1, look: [0, -0.3] });
    place(LEO, { pos: [3.2, -49.2], y: -1.4, yaw: 0, scale: 1.55, ex: "shock", legs: [-1.8, -1.8], armL: [-1.4, 0.3], armR: [-1.4, -0.3], head: [-0.4, 0, 0] }, t);
    camAt(V(9, 1.2, -36), V(0, 30, -140), 70, -0.1); FX.shake = 0.25; FX.fish = 0.7; FX.dust = 0.5; }],
  [9, "eyes", (t, u) => { town(); monster(t, { pos: [0, -150], scale: 3, angry: 1, look: [0, -0.4], irisCol: ["#ff2a2a", "#3aff5a"] }); MON.root.updateMatrixWorld(true);
    const e = MON.eyes[0].getWorldPosition(new THREE.Vector3()).add(MON.eyes[1].getWorldPosition(new THREE.Vector3())).multiplyScalar(0.5);
    camAt(e.clone().add(V(0, -2, 32 - u * 8)), e, 44, 0.06); bloom.strength = 0.6; FX.fish = 0.5;
    FX.over.push(() => { octx.save(); octx.translate(900, 560); octx.fillStyle = "#1a1a1a"; octx.beginPath(); octx.roundRect(-60, -160, 120, 320, 30); octx.fill(); ["#ff3b3b", "#ffd21f", "#3aff5a"].forEach((c, i) => { octx.fillStyle = c; octx.globalAlpha = i === Math.floor(t * 4) % 3 ? 1 : 0.3; octx.beginPath(); octx.arc(0, -95 + i * 95, 38, 0, 7); octx.fill(); }); octx.restore(); }); }],
  // 10 — mom runs in front, tiptoes
  [10, null, (t, u) => { town(); monster(t, { pos: [0, -110], scale: 3, angry: 1, look: [0.2, -0.6], head: [0.55, 0, 0] }); const k = ease(u * 1.2);
    place(LEO, { pos: [3.2, -49.2], y: -1.4, yaw: 0, scale: 1.55, ex: "shock", legs: [-1.8, -1.8], armL: [-1.4, 0.3], armR: [-1.4, -0.3] }, t);
    const m = V(lerp(12, 3.4, k), 0, lerp(-42, -51.6, k)); place(MOM, { pos: [m.x, m.z], y: 0, yaw: Math.atan2(3.4 - 12, -51.6 + 42), ex: "shock", legs: k < 1 ? [Math.sin(t * 16) * 0.8, -Math.sin(t * 16) * 0.8] : [0, 0], armL: [Math.sin(t * 16) * 0.8, 0.1], armR: [-Math.sin(t * 16) * 0.8, 0.1] }, t);
    camAt(V(m.x - 4.2, 2.2, m.z - 4.0), V(m.x, 1.8, m.z), 64, 0.15); FX.lines = 0.6; FX.fish = 0.6; }],
  [10, "stood", (t, u) => { town(); monster(t, { pos: [0, -110], scale: 3, angry: 1, look: [0.2, -0.6], head: [0.55, 0, 0] });
    place(MOM, { pos: [3.4, -51.6], y: 0.3 + 0.04 * Math.sin(t * 14), yaw: Math.PI, ex: "proud", armL: [-3.0, 0.2], armR: [-3.0, -0.2], head: [-0.35, 0, 0] }, t);
    closeUp(MOM, 4.2, -0.9, 1.0, 66, 0.15, 0.4); FX.fish = 0.7; }],
  // 11 — trying to be taller than me (the heart of it)
  [11, null, (t, u) => { town(); monster(t, { pos: [0, -110], scale: 3, angry: 0.5, look: [0.15, -0.8], head: [0.65, 0, 0] });
    place(LEO, { pos: [3.2, -49.2], y: -1.4, yaw: 0, scale: 1.55, ex: "sad", legs: [-1.8, -1.8], armL: [-1.4, 0.3], armR: [-1.4, -0.3], head: [-0.3, 0, 0] }, t);
    place(MOM, { pos: [3.4, -51.6], y: 0.3, yaw: Math.PI, ex: "proud", armL: [-3.0, 0.2], armR: [-3.0, -0.2], head: [-0.35, 0, 0] }, t);
    camAt(V(7 + u * 2, 18 - u * 4, -32), V(3.3, 1.8, -50.5), 46, 0); FX.fish = 0.35; }],
  [11, "taller", (t, u) => { town(); place(LEO, { pos: [3.2, -49.2], y: -1.4, yaw: 0, scale: 1.55, ex: "sad", legs: [-1.8, -1.8], armL: [-1.4, 0.3], armR: [-1.4, -0.3], head: [-0.2, 0, 0] }, t);
    place(MOM, { pos: [3.4, -51.6], y: 0.3, yaw: Math.PI, ex: "sad", armL: [-3.0, 0.2], armR: [-3.0, -0.2], head: [-0.3, 0, 0] }, t); closeUp(MOM, 2.8 - u * 0.5, -0.3, -0.7, 54, -0.05, 0.2); FX.fish = 0.4; }],
  // 12 — claw goes past her, picks Leo like a french fry
  [12, null, (t, u) => { town(); monster(t, { pos: [0, -100], scale: 3, angry: 0.3, look: [0.1, -0.8], head: [0.7, 0, 0], arms: [[-0.6, 0.1], [0, 0.12]] }); const k = ease(u);
    place(LEO, { pos: [3.2, -49.2], y: -1.4, yaw: 0, scale: 1.55, ex: "shock", legs: [-1.8, -1.8], armL: [-1.4, 0.3], armR: [-1.4, -0.3], head: [-0.5, 0, 0] }, t);
    place(MOM, { pos: [3.4, -51.6], y: 0.3, yaw: Math.PI, ex: "shock", armL: [-3.0, 0.4], armR: [-3.0, -0.4], head: [-0.5, 0, 0], lean: -0.1 }, t);
    HAND.visible = true; HAND.scale.setScalar(1.3); curlHand(0.1); HAND.position.set(3.4 + Math.sin(k * 3) * 0.3, lerp(26, 8.5, k), lerp(-70, -50.8, k)); HAND.rotation.set(0.35, Math.PI, 0);
    camAt(V(8, 1.4, -40), V(3.4, 7, -53), 72, 0.15); FX.shake = 0.3; FX.fish = 0.65; }],
  [12, "picked", (t, u) => { town(); const k = clamp01(u * 1.3); HAND.visible = true; HAND.scale.setScalar(1.3); curlHand(0.9); HAND.position.set(3.2, 7.5 + easeIn(k) * 40, -47.5); HAND.rotation.set(0.1, Math.PI, 0);
    place(LEO, { pos: [3.2, -49.0], y: 0.4 + easeIn(k) * 40, yaw: 0, scale: 1.55, ex: "shock", armL: [-2.9, 0.5], armR: [-2.9, -0.5], legs: [Math.sin(t * 22) * 0.8, -Math.sin(t * 22) * 0.8] }, t);
    place(MOM, { pos: [3.4, -51.6], y: 0, yaw: Math.PI, ex: "shock", armL: [-2.6, 0.4], armR: [-2.6, -0.4], head: [-0.6, 0, 0] }, t);
    const h = headW(LEO); camAt(V(10, h.y - 2, -40), h, 68, -0.15); FX.lines = 1; FX.fish = 0.7; FX.over.push(() => label("🍟", 790, 450, 170 * backOut((t - wt(12, "french")) / 0.2), "#ffffff", 0)); }],
  // 13 — up in the clouds / giant hoops
  [13, null, (t, u) => { look("day", CL, 60); const k = ease(u); HAND.visible = true; HAND.scale.setScalar(1.3); curlHand(0.9 - k * 0.9); const lp = V(CL.x + 4, CL.y + lerp(8, 0, k), CL.z + 14);
    HAND.position.copy(lp).add(V(0, 7.5, 1.5)); HAND.rotation.set(0.1, Math.PI, 0); place(LEO, { pos: [lp.x, lp.z], y: lp.y, yaw: 0.3, scale: 1.55, ex: k > 0.8 ? "shock" : "shock", armL: [-1.2, 0.4], armR: [-1.2, -0.4] }, t);
    camAt(V(CL.x + 16, CL.y + 3 + k * 4, CL.z + 34), V(lp.x, lp.y + 3, lp.z), 66, 0.1); FX.fish = 0.55; FX.dust = 0.6; }],
  [13, "basketball", (t, u) => { look("day", CL, 60); const lp = V(CL.x - 10, CL.y, CL.z - 4); place(LEO, { pos: [lp.x, lp.z], y: lp.y, yaw: Math.PI + 0.4, scale: 1.55, ex: "laugh", head: [-0.6, 0, 0], armL: [-0.4, 0.4], armR: [-0.4, 0.4] }, t);
    camAt(V(lp.x + 2.5, lp.y + 1.2, lp.z + 6), V(CL.x - 14, CL.y + 17, CL.z - 12), 76, -0.12); FX.fish = 0.85; }],
  // 14 — no ducking / 300 tall people eating cake
  [14, null, (t, u) => { look("day", CL, 60); const k = ease(u); const p = V(CL.x + 12, CL.y, CL.z - 10 + lerp(-5, 5, k));
    place(LEO, { pos: [p.x, p.z], y: p.y, yaw: 0, scale: 1.55, ex: "laugh", legs: [Math.sin(t * 9) * 0.6, -Math.sin(t * 9) * 0.6], armL: [-Math.sin(t * 9) * 0.6, 0.08], armR: [Math.sin(t * 9) * 0.6, 0.08] }, t);
    camAt(V(CL.x + 18, CL.y + 2.5, CL.z + 2), V(CL.x + 12, CL.y + 6, CL.z - 10), 66, 0.1); FX.fish = 0.6; FX.over.push(() => label("✓", 300, 520, 160, "#5ad646", 16)); }],
  [14, "three", (t, u) => { look("day", CL, 60); party(t, false); monPose(MON, t, { pos: [CL.x, CL.z - 34], y: CL.y - 12, scale: 2.2, angry: -0.4, look: [0, -0.6], head: [0.4, 0, 0], roar: 0.05 });
    camAt(V(CL.x + 14 - u * 4, CL.y + 9, CL.z + 26), V(CL.x + 2, CL.y + 4, CL.z + 2), 62, -0.06); FX.fish = 0.55; FX.over.push(() => label("300", 820, 420, 140 * backOut((t - wt(14, "three")) / 0.2), "#ffe14d", 16, 0.12)); }],
  // 15 — the first place I ever fit
  [15, null, (t, u) => { look("day", CL, 60); party(t, true); closeUp(LEO, 3.4 - u * 0.8, 0.3, 0.6, 52, -0.04); FX.fish = 0.4; FX.dust = 0.8; }],
  // 16 — the baby walks in: tiny / pink / big eyes
  [16, null, (t, u) => { look("day", CL, 60); party(t, true, -0.8); const k = ease(u); monPose(BABY, t, { pos: [CL.x + 12, CL.z - 10 + k * 8], y: CL.y, scale: 0.28, walk: true, look: [0, -0.1], cute: true, roar: 0.3 });
    camAt(V(CL.x + 4, CL.y + 3, CL.z + 14), V(CL.x + 10, CL.y + 2.5, CL.z - 4), 60, 0.06); FX.fish = 0.5; }],
  ...[["tiny", 0], ["pink", 1], ["big", 2]].map(([w, i]) => [16, w, (t, u) => { look("day", CL, 60); party(t, true, -0.8); monPose(BABY, t, { pos: [CL.x + 12, CL.z - 2], y: CL.y, scale: 0.28, look: [0, 0], cute: true, roar: 0.3, head: [0.05, 0.2 * Math.sin(t * 2), 0.1] });
    BABY.root.updateMatrixWorld(true); const e = BABY.head.getWorldPosition(new THREE.Vector3()); const D = [9, 5.5, 2.6][i], dy = [-2.5, -0.5, 0][i], fov = [70, 58, 50][i];
    camAt(e.clone().add(V([1.5, -1.2, 0.3][i], dy, D)), e.clone().add(V(0, [-2.6, -0.6, 0.2][i], 0)), fov, [0.18, -0.12, 0][i]); FX.fish = [0.75, 0.5, 0.8][i];
    if (i === 2) FX.over.push(() => { for (let q = 0; q < 5; q++) label("♥", 540 + Math.cos(t * 3 + q * 1.3) * 380, 560 + Math.sin(t * 2.6 + q) * 260, 60, "#ff6ad0", 8); }); }]),
  // 17 — down in the town, the little brother waves
  [17, null, (t, u) => { town(); place(BRO, { pos: [3, 2], y: 0, yaw: Math.PI, scale: 0.55, ex: "laugh", armR: [-2.8, -0.2 + 0.4 * Math.sin(t * 12)], head: [-0.7, 0, 0] }, t);
    camAt(V(3.4, 0.4, 4.5), V(1, 60, -40), 78, 0.1); FX.fish = 0.8; }],
  [17, "waved", (t, u) => { town(); place(BRO, { pos: [3, 2], y: 0, yaw: Math.PI, scale: 0.55, ex: "laugh", armR: [-2.8, -0.2 + 0.4 * Math.sin(t * 12)], head: [-0.6, 0, 0] }, t);
    const h = headW(BRO); camAt(h.clone().add(V(0.5, 2.4, -1.6)), h, 62, -0.1); FX.fish = 0.6; }],
  // 18 — and the baby turned around
  [18, null, (t, u) => { look("day", CL, 60); party(t, true, -0.8); const k = ease(u); monPose(BABY, t, { pos: [CL.x + 12, CL.z - 2], y: CL.y, yaw: lerp(0, Math.PI * 0.85, k), scale: 0.28, look: [0, -0.6], cute: k < 0.7, angry: 0.6, roar: 0.2 });
    camAt(V(CL.x + 4, CL.y + 2.5, CL.z - 12), V(CL.x + 12, CL.y + 3.5, CL.z - 2), 62, -0.06 * k); FX.fish = 0.5; }],
  // 19 — baby monsters take the shortest
  [19, null, (t, u) => { look("day", CL, 60); monPose(BABY, t, { pos: [CL.x + 12, CL.z - 2], y: CL.y, yaw: Math.PI * 0.85, scale: 0.28, look: [0, -0.9], angry: 1, roar: clamp01((t - wt(19, "shortest")) / 0.25) * 0.6, head: [0.5, 0, 0] });
    BABY.root.updateMatrixWorld(true); const e = BABY.head.getWorldPosition(new THREE.Vector3()); camAt(e.clone().add(V(-1.6, -1.4, -4.6 + u * 1.0)), e.clone().add(V(0, 0.2, 0)), 64, 0.08);
    FX.shake = t > wt(19, "shortest") ? 0.3 : 0; FX.fish = 0.85; FX.flash = 0; if (t > TIM.dur - 0.5) FX.over.push(() => { octx.fillStyle = `rgba(0,0,0,${clamp01((t - TIM.dur + 0.5) / 0.4)})`; octx.fillRect(0, 0, W, H); }); }],
];
const toScr = (v) => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
// ---------------- timeline ----------------
let CUTS = [];
const buildCuts = () => { CUTS = SHOTS.map(([L, w, f]) => ({ t: (w ? wt(L, w) : LS(L)) - 0.06, f })).sort((a, b) => a.t - b.t); CUTS[0].t = 0; window.MIDS = CUTS.map((c, i) => +((c.t + (CUTS[i + 1]?.t ?? TIM.dur)) / 2).toFixed(2)); };
const KEY = { brother: "#5ad646", vitamins: "#ff8a1f", twelve: "#ff3b6b", window: "#ffe14d", saturday: "#2f8cff", heels: "#ff3b6b", hats: "#ffe14d", ladders: "#c8894a", church: "#ffffff", monster: "#c06aff", traffic: "#3aff5a", mom: "#ff8a8a", tiptoes: "#ff8a8a", claw: "#c06aff", fry: "#ffd21f", clouds: "#ffffff", cake: "#ff8ad0", fit: "#5ad646", baby: "#ff6ad0", pink: "#ff6ad0", tiny: "#ff6ad0", eyes: "#4fd8ff", giant: "#ff5a5a", tallest: "#ffe14d", sunday: "#ff8a1f", leo: "#ff8a1f", shortest: "#4fd8ff", scared: "#ff5a5a", nobody: "#bbbbbb", max: "#ffe14d", poof: "#ffffff", soup: "#ff8a1f", hot: "#ff5a1f", bartholomew: "#c9a6ff", you: "#ffe14d", sorry: "#ff8ad0", scroll: "#ff3b3b", dog: "#ffe14d", teleport: "#4fd8ff", chaos: "#ff5a5a", treat: "#ffe14d", nothing: "#ff5a5a",
  name: "#ffe14d", phone: "#4fd8ff", "wi-fi": "#7fffd0", thumb: "#ffb38a", glass: "#9fd0ff", darkness: "#9f9fff", enormous: "#ff5a5a", three: "#ffe14d", two: "#ffe14d", one: "#ffe14d", silence: "#bbbbbb", grandpa: "#e0bf86", mom: "#ff8a8a" };
const drawCaption = (t) => { const w = [...WORDS].reverse().find((x) => t >= x.s - 0.02); if (!w || t > w.e + 0.35) return;
  const txt = w.w.replace(/[.,!?]/g, "").toLowerCase(), key = norm(txt), p = clamp01((t - w.s) / 0.09), s = lerp(1.25, 1, easeOut(p));
  octx.save(); octx.translate(W / 2, H * 0.66); octx.scale(s, s); octx.font = "700 96px Fredoka"; octx.textAlign = "center"; octx.textBaseline = "middle"; octx.lineJoin = "round";
  octx.shadowColor = "rgba(0,0,0,0.5)"; octx.shadowBlur = 10; octx.shadowOffsetY = 6; octx.lineWidth = 18; octx.strokeStyle = "#101010"; octx.strokeText(txt, 0, 0);
  octx.shadowColor = "transparent"; octx.fillStyle = KEY[key] ?? "#fffbe8"; octx.fillText(txt, 0, 0); octx.restore(); };
const resetFrame = () => { hideAll(); FX.lines = 0; FX.shake = 0; FX.fish = 0.35; FX.roll = 0; FX.flash = 0; FX.split = null; FX.dust = 0; FX.over.length = 0; puffI = 0; starI = 0;
  PUFF.forEach((m) => (m.visible = false)); STAR.forEach((m) => (m.visible = false)); CONF.forEach((m) => (m.visible = false)); BALL.visible = TUMBLE.visible = BONE.visible = SIGN.visible = THUMB.visible = HAND.visible = BOTTLE.visible = FEET.visible = LITWIN.visible = false; PILLS.forEach((p) => (p.visible = false)); HEELS.forEach((h) => (h.visible = false)); HATS.forEach((h) => (h.visible = false)); LADS.forEach((l) => (l.visible = false)); BABY.root.visible = false; bloom.strength = 0.22; HAND.scale.setScalar(1); curlHand(0); MON.root.visible = false;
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
