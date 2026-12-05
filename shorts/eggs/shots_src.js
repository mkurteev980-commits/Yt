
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
const _poof_unused = (t, t0, p, s = 1) => { const a = t - t0; if (a < 0 || a > 0.5) return; const k = a / 0.5;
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

const PUFF = Array.from({ length: 40 }, () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.5, 1), new THREE.MeshStandardMaterial({ color: "#dfe8f0", emissive: "#8fa0b0", emissiveIntensity: 0.3, transparent: true, flatShading: true, depthWrite: false })); m.visible = false; scene.add(m); return m; });
let puffI = 0;
const cave = () => look("cave", V(0, 0, 0), 30);
const MONP = { pos: [0, -19], scale: 1.15, sit: true, lid: 0, head: [0.42, 0.06, 0.08], look: [0, -0.3] };
const sleepMon = (t, extra = {}) => { const ex = Math.max(0, Math.sin(t * 1.4)); monPose(MON, t, { ...MONP, roar: 0.08 + 0.25 * ex, head: [0.42 + 0.03 * ex, 0.06, 0.08 + 0.02 * Math.sin(t * 0.7)], ...extra });
  if (!extra.noSteam) { MON.root.updateMatrixWorld(true); const n = MON.head.localToWorld(V(0, -0.6, 4.6)); const ph = (t * 1.4 / (Math.PI * 2)) % 1;
    for (let i = 0; i < 6; i++) { const k = (ph + i / 6) % 1, m = PUFF[puffI++ % PUFF.length]; if (Math.sin(t * 1.4) < -0.2) continue; m.visible = true; m.position.copy(n).add(V(Math.sin(i * 2.3) * 0.6, k * 1.2, k * 3.5)); m.scale.setScalar(0.5 + k * 1.4); m.material.opacity = 0.35 * (1 - k); } } };
const zzz = (t, x, y) => FX.over.push(() => { for (let i = 0; i < 3; i++) { const k = (t * 0.6 + i / 3) % 1; octx.globalAlpha = Math.sin(k * Math.PI); label("Z", x + k * 120 + i * 20, y - k * 220, 60 + i * 26, "#bfe8ff", 10, -0.2); } octx.globalAlpha = 1; });
const kidsAt = (t, base, yawK, walk = 0, ex = ["shock", "proud", "smile"]) => { const sp = [[-1.5, 0.3], [0, -0.3], [1.5, 0.3]]; [HERO, BRO, FRIEND].forEach((F, i) => { const st = walk ? Math.sin(t * 7 + i) * 0.45 : 0;
  place(F, { pos: [base.x + sp[i][0], base.z + sp[i][1]], y: 0, yaw: yawK, scale: F === BRO ? 1.12 : 1, ex: ex[i], legs: [st, -st], armL: F === FRIEND ? [-0.9, 0.1] : [-st * 0.6, 0.1], armR: F === HERO ? [walk ? -0.95 : -1.35, -0.05] : [st * 0.6, 0.1], head: [0.05, 0.25 * Math.sin(t * 1.3 + i), 0] }, t); }); };
const SHOTS = [
  // 0 — a hand reaches for the eggs; the monster sleeps beyond
  [0, null, (t, u) => { cave(); sleepMon(t); const r = ease(u);
    place(HERO, { pos: [0.4, 1.9], y: -0.55, yaw: Math.PI + 0.1, ex: "shock", legs: [-1.3, 0.3], armR: [-1.25 - r * 0.25, 0.05], armL: [-0.4, 0.3], lean: 0.25, head: [0.25, 0, 0] }, t);
    const h = headW(HERO); camAt(V(h.x + 0.9 - r * 0.2, h.y + 0.35, h.z + 1.8 - r * 0.4), V(0.2, 3.2 + r * 3, -9), 58, -0.06); FX.fish = 0.35; FX.dust = 0.35; zzz(t, 640, 380); }],
  [0, "sleeping", (t, u) => { cave(); sleepMon(t); MON.root.updateMatrixWorld(true); const hd = MON.head.getWorldPosition(new THREE.Vector3());
    camAt(V(hd.x + 4 - u * 2, hd.y - 4.5, hd.z + 13 - u * 2), hd.clone().add(V(0, -0.5, 0)), 50, 0.08); FX.fish = 0.4; zzz(t, 700, 330); FX.dust = 0.4; }],
  // 1 — the eggs / he eats you
  [1, null, (t, u) => { cave(); sleepMon(t); SHAFT.visible = true; eggWobble("red", t, 0.08 * Math.min(1, u * 2));
    const c = NEST.position; const a = 0.6 + u * 0.7; camAt(V(c.x + Math.sin(a) * 6, 2.6, c.z + Math.cos(a) * 6), V(c.x, 1.5, c.z), 50, 0.05); FX.fish = 0.4; FX.dust = 0.5; }],
  [1, "eats", (t, u) => { cave(); const t0 = wt(1, "eats") - 0.15, k = clamp01((t - t0) / 0.18);
    monPose(MON, t, { ...MONP, lid: k, angry: 1, roar: clamp01((t - t0 - 0.25) / 0.2) * 1.0, look: [0, -0.5], head: [0.3 - 0.15 * k, 0, 0] });
    MON.root.updateMatrixWorld(true); const e = MON.eyes[1].getWorldPosition(new THREE.Vector3()); const z = easeOut((t - t0 - 0.3) / 0.6);
    camAt(e.clone().add(V(0.6 + z * 3, -0.6 - z * 3, 5 + z * 10)), e.clone().add(V(-z * 2.2, -z * 2.5, 0)), 46 + z * 18, 0.12 * z); FX.shake = t > t0 + 0.25 ? 0.9 * Math.exp(-(t - t0 - 0.25) * 2.5) : 0; FX.fish = 0.4 + z * 0.4;
    FX.over.push(() => { const a = clamp01((t - t0 - 0.25) / 0.1) * (1 - clamp01((t - t0 - 0.9) / 0.6)); if (a > 0) { octx.fillStyle = `rgba(255,30,30,${0.28 * a})`; octx.fillRect(0, 0, W, H); } }); }],
  // 2 — every year the bravest kids sneak in
  [2, null, (t, u) => { cave(); sleepMon(t); kidsAt(t, V(0, 0, 23.5 - u * 2), Math.PI, 1, ["shock", "proud", "smile"]);
    camAt(V(1.5, 1.6, 9), V(0, 3.2, 26), 58, 0.06); FX.fish = 0.45; FX.dust = 0.8; if (Math.sin(t * 1.4) > 0.6) FX.shake = 0.12; }],
  [2, "bravest", (t, u) => { cave(); kidsAt(t, V(0, 0, 21), Math.PI, 0, ["shock", "proud", "smile"]); const c = V(0, 2.4, 21);
    camAt(V(c.x + 1.6 - u * 2.2, c.y + 0.1, c.z - 4.2), c.clone().add(V(0, 0.15, 0)), 54, -0.05); FX.fish = 0.5; FX.dust = 0.5; }],
  [2, "sneak", (t, u) => { cave(); sleepMon(t); BRO.lamp.b.visible = HERO.flash.b.visible = false; const k = ease(u); kidsAt(t, V(lerp(-3, -1.5, k), 0, lerp(8, 3, k)), Math.PI + 0.25, 1, ["shock", "smile", "shock"]);
    camAt(V(-5.6, 0.9, -9.2), V(-1.5, 2.0, 4), 66, 0.18); FX.fish = 0.6; zzz(t, 260, 420); }],
];
const town = () => {};
// ---------------- timeline ----------------
let CUTS = [];
const buildCuts = () => { CUTS = SHOTS.map(([L, w, f]) => ({ t: (w ? wt(L, w) : LS(L)) - 0.06, f })).sort((a, b) => a.t - b.t); CUTS[0].t = 0; window.MIDS = CUTS.map((c, i) => +((c.t + (CUTS[i + 1]?.t ?? TIM.dur)) / 2).toFixed(2)); };
const KEY = { egg: "#ffd21f", monster: "#5affd8", sleeping: "#9fd0ff", eats: "#ff3b3b", wrong: "#ff5a5a", cave: "#c8a070", bravest: "#ffd21f", sneak: "#c06aff", steal: "#ffd21f", pet: "#ff8ad0", max: "#ffe14d", poof: "#ffffff", soup: "#ff8a1f", hot: "#ff5a1f", bartholomew: "#c9a6ff", you: "#ffe14d", sorry: "#ff8ad0", scroll: "#ff3b3b", dog: "#ffe14d", teleport: "#4fd8ff", chaos: "#ff5a5a", treat: "#ffe14d", nothing: "#ff5a5a",
  name: "#ffe14d", phone: "#4fd8ff", "wi-fi": "#7fffd0", thumb: "#ffb38a", glass: "#9fd0ff", darkness: "#9f9fff", enormous: "#ff5a5a", three: "#ffe14d", two: "#ffe14d", one: "#ffe14d", silence: "#bbbbbb", grandpa: "#e0bf86", mom: "#ff8a8a" };
const drawCaption = (t) => { const w = [...WORDS].reverse().find((x) => t >= x.s - 0.02); if (!w || t > w.e + 0.35) return;
  const txt = w.w.replace(/[.,!?]/g, "").toLowerCase(), key = norm(txt), p = clamp01((t - w.s) / 0.09), s = lerp(1.25, 1, easeOut(p));
  octx.save(); octx.translate(W / 2, H * 0.66); octx.scale(s, s); octx.font = "700 96px Fredoka"; octx.textAlign = "center"; octx.textBaseline = "middle"; octx.lineJoin = "round";
  octx.shadowColor = "rgba(0,0,0,0.5)"; octx.shadowBlur = 10; octx.shadowOffsetY = 6; octx.lineWidth = 18; octx.strokeStyle = "#101010"; octx.strokeText(txt, 0, 0);
  octx.shadowColor = "transparent"; octx.fillStyle = KEY[key] ?? "#fffbe8"; octx.fillText(txt, 0, 0); octx.restore(); };
const resetFrame = () => { hideAll(); MON.root.visible = false; FX.lines = 0; FX.shake = 0; FX.fish = 0.35; FX.roll = 0; FX.flash = 0; FX.split = null; FX.dust = 0; FX.over.length = 0; puffI = 0;
  PUFF.forEach((m) => (m.visible = false)); Object.values(EGGS).forEach((e) => { e.rotation.z = 0; e.rotation.x = 0; }); bloom.strength = 0.4; SHAFT.visible = false; BRO.lamp.b.visible = HERO.flash.b.visible = true; };
const _rf_unused = () => {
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
const waveBob = (t) => { flicker(t); SHAFT.material.opacity = 0.07 + 0.02 * Math.sin(t * 0.8); };
Promise.all([document.fonts.load("700 96px Fredoka"), fetch("voice/timing.json").then((r) => r.json()).catch(() => null), fetch("voice/words.json").then((r) => r.json()).catch(() => [])]).then(([, tm, w]) => {
  if (tm) TIM = tm; WORDS = w; buildCuts(); window.DUR = TIM.dur; window.render(parseFloat(new URLSearchParams(location.search).get("t") ?? "0.5")); document.title = "READY"; window.READY = true; });
</script>
</body>
</html>
