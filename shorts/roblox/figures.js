// Block figures shared with the grandpa short (faces, shirts, hair, pose), lifted into a module.
// makeFigures(ctx) -> { figure, pose }. Extras over the original: o.scale, o.parent, default ground y = 0.
export function makeFigures({ THREE, scene, tex, noisy, std, mesh, rbox }) {
const FACES = new Map();
/** detailed drawn face (512 px): lidded eyes with iris gradient + catchlight, tapered brows, soft nose, expressive
 *  mouths, per-character extras (wrinkles, stubble, lashes, blush, moustache). ex: smile|proud|laugh|shock; open = talking */
const faceTex = (o, ex, open, blink) => {
  const key = `${o.id}|${ex}|${open}|${blink}`;
  if (FACES.has(key)) return FACES.get(key);
  const t = tex(512, 512, (g) => {
    g.clearRect(0, 0, 512, 512);
    const wide = ex === "shock", happy = ex === "laugh", ink = "#1a1418";
    const EY = 240, EX = [178, 334];
    for (const x of EX) {
      const s = x < 256 ? -1 : 1;
      if (happy || blink) {
        g.strokeStyle = ink; g.lineWidth = 13; g.lineCap = "round"; g.beginPath();
        if (happy) g.arc(x, EY + 14, 30, 1.15 * Math.PI, 1.85 * Math.PI); else { g.moveTo(x - 32, EY + 4); g.quadraticCurveTo(x, EY + 16, x + 32, EY + 4); }
        g.stroke();
      } else {
        const rx = wide ? 40 : 34, ry = wide ? 46 : 30;
        g.save(); g.beginPath(); g.ellipse(x, EY, rx, ry, 0, 0, Math.PI * 2); g.clip();
        g.fillStyle = "#fbfbfb"; g.fillRect(x - rx, EY - ry, rx * 2, ry * 2);
        const gr = g.createRadialGradient(x - 4, EY - 6, 2, x, EY + 2, 22); gr.addColorStop(0, o.irisHi ?? o.iris); gr.addColorStop(1, o.iris);
        g.fillStyle = gr; g.beginPath(); g.arc(x + (o.look ?? 0) * 6, EY + 4, wide ? 17 : 21, 0, Math.PI * 2); g.fill();
        g.fillStyle = ink; g.beginPath(); g.arc(x + (o.look ?? 0) * 6, EY + 5, wide ? 8 : 10, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#ffffff"; g.beginPath(); g.arc(x - 7, EY - 5, 6, 0, Math.PI * 2); g.fill();
        if (!wide) { g.fillStyle = o.skin; g.fillRect(x - rx, EY - ry - 2, rx * 2, ry * 0.42); } // upper lid
        g.restore();
        g.strokeStyle = ink; g.lineWidth = 8; g.lineCap = "round"; g.beginPath();
        if (wide) g.ellipse(x, EY, rx, ry, 0, 0, Math.PI * 2); else { g.moveTo(x - rx, EY - ry * 0.55); g.quadraticCurveTo(x, EY - ry * 0.75, x + rx, EY - ry * 0.55); }
        g.stroke();
        if (o.lashes) { g.lineWidth = 6; for (const k of [0.55, 0.85]) { g.beginPath(); g.moveTo(x + s * rx * k, EY - ry * 0.6); g.lineTo(x + s * (rx * k + 10), EY - ry * 0.6 - 10); g.stroke(); } }
      }
      // tapered brow
      const tilt = ex === "proud" ? -0.5 : wide ? 0.9 : happy ? 0.35 : 0.1, by = wide ? 168 : 182;
      g.fillStyle = o.brow; g.beginPath();
      const x0 = x - s * 38, x1 = x + s * 36, y0 = by + tilt * -10 * s * s, y1 = by + tilt * 12;
      g.moveTo(x0, y0 - o.browW * 0.5 * (s < 0 ? 1 : 1)); g.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - 10, x1, y1 - 3); g.lineTo(x1, y1 + 3);
      g.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - 10 + o.browW, x0, y0 + o.browW * 0.5); g.closePath(); g.fill();
    }
    // nose: soft shading tick
    g.strokeStyle = "rgba(120,70,50,0.45)"; g.lineWidth = 8; g.lineCap = "round"; g.beginPath(); g.moveTo(262, 268); g.quadraticCurveTo(276, 300, 254, 306); g.stroke();
    if (o.blush) { g.fillStyle = "rgba(255,110,110,0.22)"; for (const x of [140, 372]) { g.beginPath(); g.ellipse(x, 312, 34, 18, 0, 0, Math.PI * 2); g.fill(); } }
    if (o.stubble) { g.fillStyle = "rgba(60,40,30,0.28)"; let k = 7; for (let i = 0; i < 260; i++) { k = (k * 16807) % 2147483647; const a = (k / 2147483647) * Math.PI, r = 120 + ((k >> 8) % 60); g.fillRect(256 + Math.cos(a) * r * 1.2, 300 + Math.sin(a) * r * 0.75, 3, 3); } }
    if (o.wrinkles) { g.strokeStyle = "rgba(120,80,60,0.45)"; g.lineWidth = 4; for (const x of EX) { const s = x < 256 ? -1 : 1; for (const k of [0, 12]) { g.beginPath(); g.moveTo(x + s * 46, 226 + k); g.lineTo(x + s * 60, 220 + k * 1.4); g.stroke(); } }
      for (const y of [120, 138]) { g.beginPath(); g.moveTo(200, y); g.quadraticCurveTo(256, y - 8, 312, y); g.stroke(); } }
    // mouth
    const MY = 352; g.lineCap = "round"; g.lineJoin = "round";
    if (wide) { g.fillStyle = "#5a1e2a"; g.beginPath(); g.ellipse(256, MY + 12, 30, 40, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#e0707a"; g.beginPath(); g.ellipse(256, MY + 34, 18, 12, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = ink; g.lineWidth = 8; g.beginPath(); g.ellipse(256, MY + 12, 30, 40, 0, 0, Math.PI * 2); g.stroke(); }
    else if (happy || open) {
      const w = happy ? 78 : 58, d = happy ? 82 : 52;
      g.fillStyle = "#5a1e2a"; g.beginPath(); g.moveTo(256 - w, MY - 6); g.quadraticCurveTo(256, MY + d * 1.6, 256 + w, MY - 6); g.closePath(); g.fill();
      g.save(); g.clip(); g.fillStyle = "#ffffff"; g.fillRect(256 - w, MY - 8, w * 2, 18); g.fillStyle = "#e0707a"; g.beginPath(); g.ellipse(256, MY + d * 0.75, w * 0.55, d * 0.35, 0, 0, Math.PI * 2); g.fill(); g.restore();
      g.strokeStyle = ink; g.lineWidth = 8; g.beginPath(); g.moveTo(256 - w, MY - 6); g.quadraticCurveTo(256, MY + d * 1.6, 256 + w, MY - 6); g.closePath(); g.stroke();
    } else if (ex === "proud") { g.strokeStyle = ink; g.lineWidth = 10; g.beginPath(); g.moveTo(206, MY + 4); g.quadraticCurveTo(262, MY + 34, 316, MY - 14); g.stroke(); }
    else { g.strokeStyle = ink; g.lineWidth = 10; g.beginPath(); g.moveTo(206, MY - 4); g.quadraticCurveTo(256, MY + 40, 306, MY - 4); g.stroke(); }
    if (o.moustache) { g.fillStyle = o.brow; g.strokeStyle = "rgba(0,0,0,0.15)"; g.lineWidth = 3;
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256, MY - 30); g.quadraticCurveTo(256 + s * 50, MY - 46, 256 + s * 84, MY - 10); g.quadraticCurveTo(256 + s * 46, MY - 20, 256, MY - 14); g.closePath(); g.fill(); g.stroke(); } }
  });
  FACES.set(key, t); return t;
};
const stripes = (a, b) => tex(128, 128, (g) => { g.fillStyle = a; g.fillRect(0, 0, 128, 128); g.fillStyle = b; for (let y = 0; y < 128; y += 32) g.fillRect(0, y, 128, 14); });
/** shirt front decals (512 px for the 1 x 1 m torso front) */
const SHIRTS = {
  hoodie: (o) => tex(512, 512, (g) => {
    g.fillStyle = o.top; g.fillRect(0, 0, 512, 512); g.fillStyle = o.top2; for (let y = 0; y < 512; y += 128) g.fillRect(0, y, 512, 56);
    g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.ellipse(256, 0, 150, 70, 0, 0, Math.PI); g.fill();                 // hood opening
    g.fillStyle = "#e9e9e9"; for (const x of [222, 290]) { g.fillRect(x - 5, 40, 10, 150); g.beginPath(); g.arc(x, 196, 10, 0, Math.PI * 2); g.fill(); } // drawstrings
    g.fillStyle = "rgba(0,0,0,0.28)"; g.beginPath(); g.roundRect(120, 300, 272, 150, 30); g.fill();                          // pouch pocket
    g.strokeStyle = "rgba(255,255,255,0.25)"; g.lineWidth = 6; g.beginPath(); g.roundRect(120, 300, 272, 150, 30); g.stroke();
    g.fillStyle = "rgba(0,0,0,0.3)"; g.fillRect(0, 470, 512, 42);                                                            // ribbed hem
  }),
  cardigan: (o) => tex(512, 512, (g) => {
    g.fillStyle = "#f4f1ea"; g.fillRect(0, 0, 512, 512);                                                                     // shirt under
    g.fillStyle = "#e0dccf"; g.beginPath(); g.moveTo(256, 60); g.lineTo(190, 0); g.lineTo(230, 0); g.closePath(); g.fill(); g.beginPath(); g.moveTo(256, 60); g.lineTo(322, 0); g.lineTo(282, 0); g.closePath(); g.fill();
    g.fillStyle = o.top; g.beginPath(); g.moveTo(0, 0); g.lineTo(180, 0); g.lineTo(240, 330); g.lineTo(240, 512); g.lineTo(0, 512); g.fill();
    g.beginPath(); g.moveTo(512, 0); g.lineTo(332, 0); g.lineTo(272, 330); g.lineTo(272, 512); g.lineTo(512, 512); g.fill();
    g.fillStyle = "rgba(0,0,0,0.18)"; for (let x = 0; x < 512; x += 18) g.fillRect(x, 0, 4, 512);                               // knit ribs
    g.fillStyle = "#7a5032"; for (let y = 340; y < 500; y += 50) { g.beginPath(); g.arc(256, y, 12, 0, Math.PI * 2); g.fill(); }  // buttons
    g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(60, 300, 110, 90); g.fillRect(342, 300, 110, 90);                             // pockets
  }),
  blouse: (o) => tex(512, 512, (g) => {
    g.fillStyle = o.top; g.fillRect(0, 0, 512, 512);
    g.fillStyle = "#ffffff"; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256, 30); g.quadraticCurveTo(256 + s * 120, 30, 256 + s * 150, 0); g.lineTo(256 + s * 30, 0); g.closePath(); g.fill(); g.beginPath(); g.ellipse(256 + s * 80, 34, 70, 40, s * 0.3, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = "#f2c94c"; for (let i = -6; i <= 6; i++) { g.beginPath(); g.arc(256 + i * 18, 92 + Math.abs(i) * -4 + i * i * 1.1, 8, 0, Math.PI * 2); g.fill(); } // bead necklace
    g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, 440, 512, 72);
  }),
  polo: (o) => tex(512, 512, (g) => {
    g.fillStyle = o.top; g.fillRect(0, 0, 512, 512);
    g.fillStyle = o.top2; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(256, 70); g.lineTo(256 + s * 140, 0); g.lineTo(256 + s * 40, 0); g.closePath(); g.fill(); }
    g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(236, 60, 40, 130); g.fillStyle = "#f4f4f4"; for (const y of [90, 130, 170]) { g.beginPath(); g.arc(256, y, 8, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = "#ffffff"; g.fillRect(330, 150, 50, 10); g.fillRect(330, 166, 50, 6);                                       // small chest stripe
  }),
};
let FIG_ID = 0;
const figure = (o) => {
  o.id = FIG_ID++;
  const root = new THREE.Group(), F = { o, root };
  const skin = std({ color: o.skin, roughness: 0.6 }), sleeve = std({ map: o.sleeveMap ?? null, color: o.sleeveMap ? "#ffffff" : (o.sleeve ?? o.top) });
  const pants = std({ color: o.pants, map: tex(64, 64, (g) => { noisy(o.pants, ["rgba(255,255,255,0.06)", "rgba(0,0,0,0.08)"], 300, 2)(g, 64, 64); }) });
  const shoes = std({ color: o.shoe }), sole = std({ color: o.sole ?? "#f2f2f2" }), hair = std({ color: o.hair, roughness: 0.5 }), hairHi = std({ color: o.hairHi ?? o.hair, roughness: 0.45 });
  const L = 1.0;
  F.legs = [-1, 1].map((s) => {
    const leg = new THREE.Group(); leg.position.set(s * 0.25, L, 0);
    const l = mesh(rbox(0.48, L, 0.48, 0.03), pants); l.position.y = -L / 2; leg.add(l);
    const f = mesh(rbox(0.5, 0.16, 0.58, 0.06), shoes); f.position.set(0, -L + 0.11, 0.05); leg.add(f);
    const so = mesh(rbox(0.52, 0.07, 0.6, 0.03), sole); so.position.set(0, -L + 0.035, 0.05); leg.add(so);
    root.add(leg); return leg;
  });
  const torso = mesh(rbox(1.0, 1.0, 0.5, 0.04), std({ color: o.top })); torso.position.y = L + 0.5; root.add(torso);
  const front = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.98), std({ map: SHIRTS[o.shirt](o) })); front.position.set(0, L + 0.5, 0.252); front.receiveShadow = true; root.add(front);
  const belt = mesh(new THREE.BoxGeometry(1.02, 0.09, 0.52), std({ color: "#3a2a1e" })); belt.position.y = L + 0.045; root.add(belt);
  const buckle = mesh(new THREE.BoxGeometry(0.14, 0.1, 0.03), std({ color: "#d9b64a", metalness: 0.8, roughness: 0.3 })); buckle.position.set(0, L + 0.045, 0.27); root.add(buckle);
  F.arms = [-1, 1].map((s) => {
    const arm = new THREE.Group(); arm.position.set(s * 0.75, L + 0.95, 0);
    const a = mesh(rbox(0.48, 0.62, 0.48, 0.03), sleeve); a.position.y = -0.3; arm.add(a);
    const cuff = mesh(rbox(0.5, 0.08, 0.5, 0.02), std({ color: o.cuff ?? o.top })); cuff.position.y = -0.58; arm.add(cuff);
    const h = mesh(rbox(0.46, 0.4, 0.46, 0.06), skin); h.position.y = -0.82; arm.add(h);
    if (o.watch && s < 0) { const w = mesh(new THREE.BoxGeometry(0.5, 0.07, 0.5), std({ color: "#c9a34a", metalness: 0.8, roughness: 0.3 })); w.position.y = -0.66; arm.add(w); }
    root.add(arm); return arm;
  });
  const head = new THREE.Group(); head.position.y = L + 1.0 + 0.42; F.head = head;
  head.add(mesh(rbox(0.82, 0.82, 0.8, 0.13), skin));
  F.face = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), std({ map: faceTex(o, "smile", false, false), transparent: true, roughness: 0.6 })); F.face.position.z = 0.405; head.add(F.face);
  const Hh = (w, h, d, x, y, z, rx = 0, rz = 0, m = hair, ry = 0) => { const b = mesh(rbox(w, h, d, Math.min(w, h, d) * 0.3), m); b.position.set(x, y, z); b.rotation.set(rx, ry, rz); head.add(b); return b; };
  if (o.hairKind === "messy") {
    Hh(0.92, 0.26, 0.9, 0, 0.44, -0.02); Hh(0.9, 0.55, 0.22, 0, 0.18, -0.44);
    for (let i = 0; i < 7; i++) Hh(0.19, 0.3, 0.3, -0.39 + i * 0.13, 0.31 - (i % 2) * 0.06, 0.37, -0.3, (i - 3) * 0.14, i % 3 ? hair : hairHi);
    for (let i = 0; i < 6; i++) Hh(0.24, 0.22, 0.3, -0.3 + (i % 3) * 0.3, 0.58 + (i % 2) * 0.03, -0.25 + Math.floor(i / 3) * 0.32, 0.25 * (i % 2 ? 1 : -1), (i - 2.5) * 0.15, i % 2 ? hairHi : hair);
    for (const s of [-1, 1]) Hh(0.14, 0.46, 0.68, s * 0.46, 0.16, -0.06);
  } else if (o.hairKind === "bob") {
    Hh(0.94, 0.3, 0.92, 0, 0.42, 0); Hh(0.98, 0.78, 0.32, 0, 0.06, -0.36);
    for (const s of [-1, 1]) { Hh(0.17, 0.8, 0.72, s * 0.48, 0.04, -0.04); Hh(0.15, 0.2, 0.3, s * 0.48, -0.36, 0.12, 0, s * 0.3); }
    for (let i = 0; i < 5; i++) Hh(0.2, 0.24, 0.16, -0.3 + i * 0.15, 0.3 - Math.abs(i - 2) * 0.02, 0.39, -0.15, (i - 2) * -0.08, i === 1 ? hairHi : hair); // bangs
    const clip = mesh(rbox(0.22, 0.07, 0.06, 0.02), std({ color: "#f2c94c", metalness: 0.4, roughness: 0.4 })); clip.position.set(0.28, 0.36, 0.44); clip.rotation.z = -0.3; head.add(clip);
    for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.035, 10, 8), std({ color: "#f2c94c", metalness: 0.8, roughness: 0.25 })); e.position.set(s * 0.43, -0.12, 0.05); head.add(e); }
  } else if (o.hairKind === "cap") {
    const c = std({ color: o.cap, roughness: 0.7 }), cw = std({ color: "#ffffff", roughness: 0.7 });
    Hh(0.9, 0.27, 0.88, 0, 0.46, 0, 0, 0, c); Hh(0.88, 0.06, 0.42, 0, 0.34, 0.56, 0.08, 0, c); Hh(0.9, 0.04, 0.88, 0, 0.345, 0, 0, 0, cw);
    const btn = mesh(new THREE.SphereGeometry(0.05, 10, 8), c); btn.position.set(0, 0.6, 0); head.add(btn);
    for (const s of [-1, 1]) { Hh(0.1, 0.36, 0.56, s * 0.44, 0.12, -0.08); Hh(0.12, 0.16, 0.2, s * 0.44, -0.06, 0.06); }
    Hh(0.86, 0.34, 0.12, 0, 0.16, -0.43);
    const gm = std({ color: "#2a2522", metalness: 0.5, roughness: 0.35 });
    for (const x of [-0.112, 0.112]) { const r = mesh(new THREE.TorusGeometry(0.075, 0.011, 8, 24), gm); r.position.set(x, 0.03, 0.43); head.add(r); }
    const br = mesh(new THREE.BoxGeometry(0.075, 0.014, 0.014), gm); br.position.set(0, 0.04, 0.43); head.add(br);
  } else if (o.hairKind === "short") {
    Hh(0.9, 0.2, 0.88, 0, 0.45, -0.02); Hh(0.9, 0.42, 0.16, 0, 0.22, -0.43);
    Hh(0.5, 0.18, 0.34, -0.17, 0.52, 0.24, -0.35, 0.12, hairHi); Hh(0.36, 0.14, 0.3, 0.24, 0.5, 0.26, -0.3, -0.1);           // side part + quiff
    for (const s of [-1, 1]) Hh(0.1, 0.32, 0.52, s * 0.44, 0.22, -0.12);
  }
  root.add(head); (o.parent ?? scene).add(root);
  return F;
};
/** pose: p = { pos, yaw, armL:[x,z], armR:[x,z], legs:[l,r], head:[x,y,z], ex, talk, hop } */
const pose = (F, p, t) => {
  const br = Math.sin(t * 2.6 + F.o.ph) * 0.015;
  F.root.position.set(p.pos[0], (p.y ?? 0) + (p.hop ?? 0), p.pos[1]); F.root.rotation.y = p.yaw ?? 0;
  const S = F.o.scale ?? 1; F.root.scale.set((1 - br * 0.5) * S, (1 + br) * S, (1 - br * 0.5) * S);
  const [lx, lz] = p.armL ?? [0, 0.06], [rx, rz] = p.armR ?? [0, 0.06];
  F.arms[0].rotation.set(lx, 0, -lz); F.arms[1].rotation.set(rx, 0, rz);
  F.legs[0].rotation.x = p.legs?.[0] ?? 0; F.legs[1].rotation.x = p.legs?.[1] ?? 0;
  const h = p.head ?? [0, 0, 0], nod = p.talk ? Math.sin(t * 7) * 0.04 : 0;
  F.head.rotation.set(h[0] + nod, h[1], h[2]);
  const open = p.talk ? Math.sin(t * 22) > 0 : false, ex = p.ex ?? "smile";
  const blink = ex !== "laugh" && ex !== "shock" && ((t + F.o.ph * 1.7) % 2.9) < 0.11;
  F.face.material.map = faceTex(F.o, ex, open, blink);
};
return { figure, pose, faceTex };
}
