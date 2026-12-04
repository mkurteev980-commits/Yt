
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
  // 3 — never been scared: smug Leo, the giant's hand sweeping the sky behind him
  [3, null, (t, u) => { town(); giant(t, { head: [0.4, 0, 0], look: [-0.4, -0.2] }); place(LEO, { pos: [2, -7.0], y: 0.25, yaw: 0.15, scale: 0.75, ex: "proud", talk: true, armL: [-1.25, -0.75], armR: [-1.25, -0.75], head: [-0.1, 0, -0.12] }, t);
    HAND.visible = true; curlHand(0.2); HAND.scale.setScalar(1.6); HAND.position.set(lerp(-40, 40, u), 26 + Math.sin(u * 3) * 2, -30); HAND.rotation.set(0.2, -0.5, 0);
    const h = headW(LEO); camAt(h.clone().add(V(0.8, -1.4, 3.2)), h.clone().add(V(0, 1.2, 0)), 70, -0.12); FX.fish = 0.7;
    FX.over.push(() => { if (t > wt(3, "never")) label("😎", 820, 470, 120, "#ffffff", 0); }); }],
];
const toScr = (v) => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
// ---------------- timeline ----------------
let CUTS = [];
const buildCuts = () => { CUTS = SHOTS.map(([L, w, f]) => ({ t: (w ? wt(L, w) : LS(L)) - 0.06, f })).sort((a, b) => a.t - b.t); CUTS[0].t = 0; window.MIDS = CUTS.map((c, i) => +((c.t + (CUTS[i + 1]?.t ?? TIM.dur)) / 2).toFixed(2)); };
const KEY = { giant: "#ff5a5a", tallest: "#ffe14d", sunday: "#ff8a1f", leo: "#ff8a1f", shortest: "#4fd8ff", scared: "#ff5a5a", nobody: "#bbbbbb", max: "#ffe14d", poof: "#ffffff", soup: "#ff8a1f", hot: "#ff5a1f", bartholomew: "#c9a6ff", you: "#ffe14d", sorry: "#ff8ad0", scroll: "#ff3b3b", dog: "#ffe14d", teleport: "#4fd8ff", chaos: "#ff5a5a", treat: "#ffe14d", nothing: "#ff5a5a",
  name: "#ffe14d", phone: "#4fd8ff", "wi-fi": "#7fffd0", thumb: "#ffb38a", glass: "#9fd0ff", darkness: "#9f9fff", enormous: "#ff5a5a", three: "#ffe14d", two: "#ffe14d", one: "#ffe14d", silence: "#bbbbbb", grandpa: "#e0bf86", mom: "#ff8a8a" };
const drawCaption = (t) => { const w = [...WORDS].reverse().find((x) => t >= x.s - 0.02); if (!w || t > w.e + 0.35) return;
  const txt = w.w.replace(/[.,!?]/g, "").toLowerCase(), key = norm(txt), p = clamp01((t - w.s) / 0.09), s = lerp(1.25, 1, easeOut(p));
  octx.save(); octx.translate(W / 2, H * 0.66); octx.scale(s, s); octx.font = "700 96px Fredoka"; octx.textAlign = "center"; octx.textBaseline = "middle"; octx.lineJoin = "round";
  octx.shadowColor = "rgba(0,0,0,0.5)"; octx.shadowBlur = 10; octx.shadowOffsetY = 6; octx.lineWidth = 18; octx.strokeStyle = "#101010"; octx.strokeText(txt, 0, 0);
  octx.shadowColor = "transparent"; octx.fillStyle = KEY[key] ?? "#fffbe8"; octx.fillText(txt, 0, 0); octx.restore(); };
const resetFrame = () => { hideAll(); FX.lines = 0; FX.shake = 0; FX.fish = 0.35; FX.roll = 0; FX.flash = 0; FX.split = null; FX.dust = 0; FX.over.length = 0; puffI = 0; starI = 0;
  PUFF.forEach((m) => (m.visible = false)); STAR.forEach((m) => (m.visible = false)); CONF.forEach((m) => (m.visible = false)); BALL.visible = TUMBLE.visible = BONE.visible = SIGN.visible = THUMB.visible = HAND.visible = false; HAND.scale.setScalar(1); curlHand(0); MON.root.visible = false;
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
