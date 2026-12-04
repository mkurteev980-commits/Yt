// Blocky avatar kit v2: soft "fabric" body parts, knit / plaid / fair-isle / denim textures, strand hair (spiky, fluffy,
// curly), big expressive cartoon faces, accessories (headphones, aviators, teddy bear). Our own designs.
// const { avatar, pose } = makeAvatars(THREE); const A = avatar({...}); scene.add(A.root); pose(A, {...}, t)
import { RoundedBoxGeometry } from "./RoundedBoxGeometry.js";

export function makeAvatars(THREE) {
  let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const tex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
  const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0, ...o });
  const mesh = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; return m; };
  const rbox = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 4, r);
  const shade = (hex, k) => { const c = new THREE.Color(hex); c.offsetHSL(0, 0, k); return "#" + c.getHexString(); };
  const speckle = (g, w, h, n, cols, s = 2) => { for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.globalAlpha = 0.25 + rnd() * 0.35; g.fillRect(rnd() * w, rnd() * h, s, s); } g.globalAlpha = 1; };
  const folds = (g, w, h, k = 0.12) => { // soft vertical fabric folds + darker bottom
    for (let i = 0; i < 5; i++) { const x = rnd() * w, gr = g.createLinearGradient(x - 40, 0, x + 40, 0); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(0.5, `rgba(0,0,0,${k})`); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - 40, 0, 80, h); }
    const gb = g.createLinearGradient(0, h * 0.7, 0, h); gb.addColorStop(0, "rgba(0,0,0,0)"); gb.addColorStop(1, `rgba(0,0,0,${k})`); g.fillStyle = gb; g.fillRect(0, 0, w, h);
  };

  // ---------------- fabrics ----------------
  const FABRIC = {
    knit: (c) => tex(256, 256, (g, w, h) => {
      g.fillStyle = c; g.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 8) { g.fillStyle = x % 16 ? shade(c, 0.05) : shade(c, -0.07); g.fillRect(x, 0, 5, h); }   // ribs
      for (let y = 0; y < h; y += 6) for (let x = 0; x < w; x += 8) { g.fillStyle = "rgba(0,0,0,0.10)"; g.fillRect(x + 2, y, 2, 3); } // stitches
      speckle(g, w, h, 900, ["#ffffff", "#000000"], 2); folds(g, w, h, 0.08);
    }),
    plaid: (c, c2 = "#141414") => tex(256, 256, (g, w, h) => {
      g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = c2; g.globalAlpha = 0.55;
      for (let i = 0; i < 4; i++) { g.fillRect(i * 64 + 8, 0, 26, h); g.fillRect(0, i * 64 + 8, w, 26); }
      g.globalAlpha = 0.35; for (let i = 0; i < 4; i++) { g.fillRect(i * 64 + 46, 0, 4, h); g.fillRect(0, i * 64 + 46, w, 4); }
      g.globalAlpha = 1; for (let y = 0; y < h; y += 3) { g.fillStyle = "rgba(255,255,255,0.05)"; g.fillRect(0, y, w, 1); } speckle(g, w, h, 600, ["#000", "#fff"], 2); folds(g, w, h, 0.1);
    }),
    fairisle: (c, a = "#f1e6c8", b = "#e0b83a") => tex(256, 256, (g, w, h) => {
      g.fillStyle = c; g.fillRect(0, 0, w, h);
      for (let band = 0; band < 3; band++) { const y0 = band * 86 + 18;
        g.fillStyle = a; for (let x = 0; x < w; x += 16) { g.beginPath(); g.moveTo(x, y0 + 22); g.lineTo(x + 8, y0 + 6); g.lineTo(x + 16, y0 + 22); g.lineTo(x + 8, y0 + 38); g.closePath(); g.fill(); }
        g.fillStyle = b; for (let x = 0; x < w; x += 16) g.fillRect(x + 6, y0 + 19, 5, 6);
        g.fillStyle = a; for (let x = 0; x < w; x += 6) { g.fillRect(x, y0 - 4, 3, 3); g.fillRect(x + 3, y0 + 48, 3, 3); } }
      for (let x = 0; x < w; x += 4) { g.fillStyle = "rgba(0,0,0,0.08)"; g.fillRect(x, 0, 1, h); } speckle(g, w, h, 700, ["#fff", "#000"], 2); folds(g, w, h, 0.08);
    }),
    hoodie: (c) => tex(256, 256, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); speckle(g, w, h, 1500, [shade(c, 0.06), shade(c, -0.06)], 2); folds(g, w, h, 0.14); }),
    denim: (c) => tex(256, 256, (g, w, h) => {
      g.fillStyle = c; g.fillRect(0, 0, w, h);
      for (let i = -h; i < w; i += 4) { g.strokeStyle = "rgba(255,255,255,0.07)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); }
      speckle(g, w, h, 1400, ["#ffffff", "#0a1020"], 2);
      for (let i = 0; i < 6; i++) { g.fillStyle = "rgba(255,255,255,0.10)"; g.fillRect(20 + rnd() * 200, rnd() * h, 30 + rnd() * 30, 4); } // fades / creases
      g.strokeStyle = "#c98a3a"; g.setLineDash([6, 5]); g.lineWidth = 2; g.beginPath(); g.moveTo(6, 0); g.lineTo(6, h); g.moveTo(w - 6, 0); g.lineTo(w - 6, h); g.stroke(); g.setLineDash([]);
      folds(g, w, h, 0.12);
    }),
    argyle: (c, c2 = "#6a3f22", c3 = "#e8d8b8") => tex(256, 256, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h);
      for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { g.fillStyle = (x + y) % 2 ? c2 : shade(c, 0.08); g.beginPath(); g.moveTo(x * 86 + 43, y * 86); g.lineTo(x * 86 + 86, y * 86 + 43); g.lineTo(x * 86 + 43, y * 86 + 86); g.lineTo(x * 86, y * 86 + 43); g.fill(); }
      g.strokeStyle = c3; g.lineWidth = 2; g.setLineDash([6, 5]); for (let i = -3; i < 6; i++) { g.beginPath(); g.moveTo(i * 86, 0); g.lineTo(i * 86 + h, h); g.stroke(); g.beginPath(); g.moveTo(i * 86 + h, 0); g.lineTo(i * 86, h); g.stroke(); } g.setLineDash([]);
      for (let x = 0; x < w; x += 4) { g.fillStyle = "rgba(0,0,0,0.06)"; g.fillRect(x, 0, 1, h); } speckle(g, w, h, 600, ["#fff", "#000"], 2); folds(g, w, h, 0.08); }),
    stripesH: (c, c2 = "#2a2a2a") => tex(256, 256, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = c2; for (let y = 0; y < h; y += 24) g.fillRect(0, y, w, 10);
      for (let x = 0; x < w; x += 6) { g.fillStyle = "rgba(255,255,255,0.05)"; g.fillRect(x, 0, 2, h); } speckle(g, w, h, 600, ["#fff", "#000"], 2); folds(g, w, h, 0.1); }),
    shirt: (c) => tex(256, 256, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 3) { g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(0, y, w, 1); } speckle(g, w, h, 600, ["#ffffff", "#8aa0c0"], 2); folds(g, w, h, 0.07); }),
    slacks: (c) => tex(256, 256, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); speckle(g, w, h, 1500, [shade(c, 0.04), shade(c, -0.04)], 2); g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(124, 0, 8, h); folds(g, w, h, 0.1); }),
    stars: (c, c2 = "#ffd23f") => tex(256, 256, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = c2;
      for (let i = 0; i < 26; i++) { const x = (i * 53) % w, y = (i * 97) % h, r = 7 + (i % 3) * 2; g.beginPath(); for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); } folds(g, w, h, 0.06); }),
    dots: (c, c2 = "#ffffff") => tex(256, 256, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = c2; for (let y = 0; y < h; y += 32) for (let x = (y / 32) % 2 * 16; x < w; x += 32) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } folds(g, w, h, 0.06); }),
    plain: (c) => tex(64, 64, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); folds(g, w, h, 0.05); }),
    cargo: (c) => tex(256, 256, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); speckle(g, w, h, 1200, [shade(c, 0.05), shade(c, -0.05)], 2);
      g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(40, 90, 70, 60); g.fillRect(146, 90, 70, 60); g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(40, 90, 70, 10); g.fillRect(146, 90, 70, 10); folds(g, w, h, 0.16); }),
  };
  // torso front decal on top of the fabric (open flannel, hoodie strings, crew neck)
  const FRONT = {
    crew: (fab) => fab,
    open: (fab, tee = "#151515") => tex(512, 512, (g, w, h) => { g.drawImage(fab.image, 0, 0, w, h); g.drawImage(fab.image, 256, 0, w, h);
      g.fillStyle = tee; g.fillRect(170, 0, 172, h); g.fillStyle = "rgba(255,255,255,0.05)"; g.fillRect(170, 0, 6, h);
      g.fillStyle = "#f4f4f4"; for (const y of [120, 220, 320, 420]) { g.beginPath(); g.arc(160, y, 7, 0, 7); g.fill(); }
      g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(30, 120, 100, 80); g.fillRect(380, 120, 100, 80); }),
    tie: (fab, tie = "#1d2f5e") => tex(512, 512, (g, w, h) => { g.drawImage(fab.image, 0, 0, w, h); g.drawImage(fab.image, 256, 0, w, h);
      g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(150, 0); g.lineTo(256, 70); g.lineTo(362, 0); g.lineTo(330, 0); g.lineTo(256, 40); g.lineTo(182, 0); g.fill();   // collar
      g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 3; g.stroke();
      g.fillStyle = tie; g.beginPath(); g.moveTo(230, 30); g.lineTo(282, 30); g.lineTo(270, 80); g.lineTo(242, 80); g.fill();                                       // knot
      g.beginPath(); g.moveTo(244, 80); g.lineTo(268, 80); g.lineTo(300, 400); g.lineTo(256, 450); g.lineTo(212, 400); g.fill();                                 // blade
      g.strokeStyle = "rgba(255,255,255,0.18)"; g.lineWidth = 8; for (let y = 120; y < 420; y += 46) { g.beginPath(); g.moveTo(215, y + 20); g.lineTo(300, y - 20); g.stroke(); }
      g.fillStyle = "#f4f4f4"; for (const y of [140, 260, 380]) { g.beginPath(); g.arc(330, y, 6, 0, 7); g.fill(); }
      g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(70, 110, 90, 70); }),
    vest: (fab, shirt = "#f2ece0") => tex(512, 512, (g, w, h) => { g.drawImage(fab.image, 0, 0, w, h); g.drawImage(fab.image, 256, 256, w, h);
      g.fillStyle = shirt; g.beginPath(); g.moveTo(150, 0); g.lineTo(256, 190); g.lineTo(362, 0); g.fill(); g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 6; g.beginPath(); g.moveTo(150, 0); g.lineTo(256, 190); g.lineTo(362, 0); g.stroke();
      g.fillStyle = "#ffffff"; for (const s2 of [-1, 1]) { g.beginPath(); g.moveTo(256, 60); g.lineTo(256 + s2 * 120, 0); g.lineTo(256 + s2 * 90, 90); g.closePath(); g.fill(); g.stroke(); }
      g.fillStyle = "#c9b79a"; for (const y of [250, 340, 430]) { g.beginPath(); g.arc(256, y, 9, 0, 7); g.fill(); } g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(250, 200, 12, 312); }),
    apron: (fab, col = "#2f8a4a") => tex(512, 512, (g, w, h) => { g.drawImage(fab.image, 0, 0, w, h); g.drawImage(fab.image, 256, 0, w, h);
      g.fillStyle = col; g.beginPath(); g.roundRect(96, 40, 320, 472, [40, 40, 0, 0]); g.fill(); g.strokeStyle = "rgba(255,255,255,0.5)"; g.setLineDash([10, 8]); g.lineWidth = 4; g.strokeRect(112, 56, 288, 456); g.setLineDash([]);
      g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(150, 300, 212, 120); g.fillStyle = "#f4f0e4"; g.beginPath(); g.roundRect(290, 110, 100, 46, 8); g.fill(); g.fillStyle = col; g.font = "800 28px Rubik, sans-serif"; g.fillText("L&F", 306, 144);
      g.fillStyle = col; g.fillRect(60, 0, 60, 60); g.fillRect(392, 0, 60, 60); }),
    hoodie: (fab) => tex(512, 512, (g, w, h) => { g.drawImage(fab.image, 0, 0, w, h); g.drawImage(fab.image, 256, 256, w, h);
      g.fillStyle = "rgba(0,0,0,0.3)"; g.beginPath(); g.ellipse(256, 0, 140, 60, 0, 0, Math.PI); g.fill();
      g.fillStyle = "#eeeeee"; for (const x of [224, 288]) { g.fillRect(x - 5, 30, 10, 140); g.beginPath(); g.arc(x, 176, 9, 0, 7); g.fill(); }
      g.fillStyle = "rgba(0,0,0,0.22)"; g.beginPath(); g.roundRect(110, 300, 292, 150, 30); g.fill(); }),
  };

  // ---------------- faces (big cartoon decals, 1024 px) ----------------

  // classic toy-avatar face: small glossy oval eyes, thin brows, simple mouths (reference "story" style)
  const classicFace = (g, o, ex, open, blink, look) => {
    const ink = "#16120f", EY = 440, EX = [372, 652], lx = look * 26; g.lineCap = "round"; g.lineJoin = "round";
    for (const [i, x] of EX.entries()) { const s = i ? 1 : -1;
      if (blink || ex === "sleep") { g.strokeStyle = ink; g.lineWidth = 18; g.beginPath(); g.arc(x, EY - 14, 46, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
      else if (ex === "happy") { g.strokeStyle = ink; g.lineWidth = 20; g.beginPath(); g.arc(x, EY + 30, 48, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); }
      else if (ex === "shock") { g.fillStyle = "#fff"; g.beginPath(); g.ellipse(x, EY, 62, 74, 0, 0, 7); g.fill(); g.strokeStyle = ink; g.lineWidth = 16; g.stroke(); g.fillStyle = ink; g.beginPath(); g.arc(x + lx, EY + 8, 17, 0, 7); g.fill(); }
      else { g.fillStyle = ink; g.beginPath(); g.ellipse(x + lx, EY, 40, 58, 0, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.ellipse(x + lx - 13, EY - 22, 13, 17, 0, 0, 7); g.fill(); g.beginPath(); g.arc(x + lx + 12, EY + 22, 6, 0, 7); g.fill();
        if (ex === "smirk") { g.fillStyle = o.skin; g.fillRect(x - 50, EY - 64, 100, 44); }
        g.strokeStyle = ink; g.lineWidth = 7; g.beginPath(); g.arc(x + lx, EY + 6, 56, 1.25 * Math.PI, 1.75 * Math.PI); g.stroke(); }
      // brows
      g.strokeStyle = o.brow ?? ink; g.lineWidth = 15; g.beginPath();
      const tilt = ex === "angry" ? -1 : ex === "sad" || ex === "shock" ? 0.8 : ex === "smirk" ? (i ? 0.6 : 0) : 0.2, by = ex === "shock" ? EY - 100 : EY - 80;
      g.moveTo(x - 40, by - tilt * s * -12 + (ex === "angry" ? (i ? 14 : -14) * -1 : 0)); g.quadraticCurveTo(x, by - 14, x + 40, by + tilt * s * -12 + (ex === "angry" ? (i ? -14 : 14) * -1 : 0)); g.stroke(); }
    g.strokeStyle = "rgba(120,60,40,0.35)"; g.lineWidth = 9; g.beginPath(); g.arc(512, 560, 20, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    if (o.blush) { g.fillStyle = "rgba(255,110,120,0.25)"; for (const x of [330, 694]) { g.beginPath(); g.ellipse(x, 560, 54, 26, 0, 0, 7); g.fill(); } }
    if (o.freckles) { g.fillStyle = "rgba(170,90,50,0.5)"; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc((i < 6 ? 340 : 640) + (i % 3) * 26, 540 + Math.floor((i % 6) / 3) * 22, 6, 0, 7); g.fill(); } }
    const MY = 660; g.strokeStyle = ink; g.lineWidth = 16;
    if (ex === "shock" || open) { const r = ex === "shock" ? 1 : 0.6; g.fillStyle = "#2a0e12"; g.beginPath(); g.ellipse(512, MY + 14, 66 * r + 12, 84 * r, 0, 0, 7); g.fill();
      g.fillStyle = "#fff"; g.fillRect(470 - 10 * r, MY - 54 * r, 84 + 20 * r, 16 * r); g.fillStyle = "#d85a6a"; g.beginPath(); g.ellipse(512, MY + 48 * r, 34 * r, 18 * r, 0, 0, 7); g.fill(); }
    else if (ex === "grin" || ex === "happy") { g.fillStyle = "#2a0e12"; g.beginPath(); g.moveTo(392, MY - 24); g.quadraticCurveTo(512, MY - 8, 632, MY - 24); g.quadraticCurveTo(616, MY + 104, 512, MY + 108); g.quadraticCurveTo(408, MY + 104, 392, MY - 24); g.fill();
      g.save(); g.clip(); g.fillStyle = "#fff"; g.fillRect(380, MY - 34, 264, 40); g.fillStyle = "#d85a6a"; g.beginPath(); g.ellipse(512, MY + 80, 50, 26, 0, 0, 7); g.fill(); g.restore(); }
    else if (ex === "sad" || ex === "angry") { g.beginPath(); g.moveTo(452, MY + 22); g.quadraticCurveTo(512, MY - 14, 572, MY + 22); g.stroke(); }
    else if (ex === "neutral") { g.beginPath(); g.moveTo(470, MY + 6); g.lineTo(554, MY + 6); g.stroke(); }
    else if (ex === "smirk") { g.beginPath(); g.moveTo(460, MY + 10); g.quadraticCurveTo(540, MY + 30, 580, MY - 12); g.stroke(); }
    else { g.beginPath(); g.moveTo(430, MY - 6); g.quadraticCurveTo(512, MY + 66, 594, MY - 6); g.stroke(); }
  };
  const greyTex = (t) => { const src = t.image, c = document.createElement("canvas"); c.width = src.width; c.height = src.height; const g = c.getContext("2d"); g.filter = "grayscale(1) contrast(0.85) brightness(1.05) blur(1px)"; g.drawImage(src, 0, 0); t.image = c; t.needsUpdate = true; return t; };
  const FACES = new Map();
  const faceTex = (o, ex, open, blink, look) => {
    const key = `${o.id}|${ex}|${open}|${blink}|${look}`; if (FACES.has(key)) return FACES.get(key);
    const t = tex(1024, 1024, (g) => { if (o.faceStyle === "classic") return classicFace(g, o, ex, open, blink, look);
      const ink = "#121014", EY = 470, EX = [345, 679], lx = look * 34;
      g.lineCap = "round"; g.lineJoin = "round";
      const eyeWhite = (x, rx, ry) => { g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(x, EY, rx, ry, 0, 0, 7); g.fill(); g.strokeStyle = ink; g.lineWidth = 16; g.stroke(); };
      const pupil = (x, r, dy = 6) => { g.fillStyle = ink; g.beginPath(); g.arc(x + lx, EY + dy, r, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x + lx - r * 0.35, EY + dy - r * 0.35, r * 0.28, 0, 7); g.fill(); };
      const brow = (x, s, tilt, y = 340, wdt = 22) => { g.strokeStyle = o.brow ?? ink; g.lineWidth = wdt; g.beginPath(); g.moveTo(x - 60 * s, y + tilt * 26); g.quadraticCurveTo(x, y - 14, x + 60 * s, y - tilt * 26); g.stroke(); };
      for (const [i, x] of EX.entries()) {
        const s = i ? 1 : -1;
        if (blink && ex !== "shock") { g.strokeStyle = ink; g.lineWidth = 18; g.beginPath(); g.moveTo(x - 60, EY); g.quadraticCurveTo(x, EY + 22, x + 60, EY); g.stroke(); }
        else if (ex === "shock") { // huge round eyes with heavy dark rims, tiny pupils
          g.fillStyle = ink; g.beginPath(); g.arc(x, EY, 118, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x, EY, 88, 0, 7); g.fill();
          g.fillStyle = ink; g.beginPath(); g.arc(x + lx * 0.6, EY + 4, 34, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(x + lx * 0.6 - 12, EY - 8, 10, 0, 7); g.fill();
        } else if (ex === "happy") { g.strokeStyle = ink; g.lineWidth = 22; g.beginPath(); g.arc(x, EY + 34, 62, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); }
        else if (ex === "sleep") { g.strokeStyle = ink; g.lineWidth = 18; g.beginPath(); g.arc(x, EY - 20, 58, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
        else if (ex === "smirk") { // side-eye: half-lidded, pupils to the side
          eyeWhite(x, 74, 52); pupil(x + 34, 26, 10);
          g.fillStyle = o.skin; g.fillRect(x - 90, EY - 70, 180, 54); g.strokeStyle = ink; g.lineWidth = 18; g.beginPath(); g.moveTo(x - 80, EY - 16); g.lineTo(x + 80, EY - 22); g.stroke();
          brow(x, s, i ? -0.6 : 0.2, 360, 18);
        } else if (ex === "angry") {
          eyeWhite(x, 72, 56); pupil(x - s * 10, 30, 14);
          const xo = x + s * 92, xi = x - s * 92;                                              // outer / inner corner
          g.fillStyle = o.skin; g.beginPath(); g.moveTo(xo, EY - 120); g.lineTo(xi, EY - 120); g.lineTo(xi, EY - 8); g.lineTo(xo, EY - 64); g.closePath(); g.fill();
          g.strokeStyle = ink; g.lineWidth = 28; g.beginPath(); g.moveTo(xo, EY - 70); g.lineTo(xi, EY - 14); g.stroke();
        } else { // smile / grin / talk: friendly oval eyes
          eyeWhite(x, 66, 78); pupil(x, 34, 10); brow(x, s, ex === "grin" ? 0.4 : 0.1, 330, 18);
        }
      }
      if (o.freckles) { g.fillStyle = "rgba(170,90,50,0.55)"; for (let i = 0; i < 18; i++) { const x = (i < 9 ? 300 : 650) + (i % 3) * 34 + (i % 2) * 12, y = 600 + Math.floor((i % 9) / 3) * 26; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); } }
      if (o.blush) { g.fillStyle = "rgba(255,90,110,0.22)"; for (const x of [260, 764]) { g.beginPath(); g.ellipse(x, 640, 70, 34, 0, 0, 7); g.fill(); } }
      if (o.mustache) { g.fillStyle = o.mustache; g.beginPath(); g.moveTo(512, 640); g.bezierCurveTo(600, 600, 690, 630, 700, 690); g.bezierCurveTo(640, 670, 580, 680, 512, 676); g.bezierCurveTo(444, 680, 384, 670, 324, 690); g.bezierCurveTo(334, 630, 424, 600, 512, 640); g.fill(); }
      // mouths
      const MY = 720; g.strokeStyle = ink; g.lineWidth = 18;
      if (ex === "shock") { g.fillStyle = ink; g.beginPath(); g.ellipse(512, MY, 26, 22, 0, 0, 7); g.fill(); }
      else if (ex === "sleep") { g.fillStyle = "#3a1018"; g.beginPath(); g.ellipse(512, MY + 10, 30, 38, 0, 0, 7); g.fill(); }
      else if (ex === "angry") { // gritted teeth
        g.fillStyle = "#fff"; g.beginPath(); g.roundRect(392, MY - 40, 240, 86, 26); g.fill(); g.stroke();
        g.lineWidth = 8; g.beginPath(); g.moveTo(396, MY + 3); g.lineTo(628, MY + 3); for (let x = 432; x < 632; x += 40) { g.moveTo(x, MY - 38); g.lineTo(x, MY + 44); } g.stroke();
      } else if (ex === "grin" || ex === "happy" || open) { // big D smile with teeth + tongue
        const wdt = ex === "grin" ? 190 : open ? 120 : 160, d = ex === "grin" ? 170 : open ? 120 : 140;
        g.fillStyle = "#3a1018"; g.beginPath(); g.moveTo(512 - wdt, MY - 40); g.quadraticCurveTo(512, MY - 30, 512 + wdt, MY - 40); g.quadraticCurveTo(512 + wdt * 0.9, MY + d, 512, MY + d); g.quadraticCurveTo(512 - wdt * 0.9, MY + d, 512 - wdt, MY - 40); g.fill();
        g.save(); g.clip(); g.fillStyle = "#fff"; g.fillRect(0, MY - 60, 1024, 70); g.fillStyle = "#e86a7a"; g.beginPath(); g.ellipse(512, MY + d, wdt * 0.55, d * 0.45, 0, 0, 7); g.fill(); g.restore();
        g.beginPath(); g.moveTo(512 - wdt, MY - 40); g.quadraticCurveTo(512, MY - 30, 512 + wdt, MY - 40); g.quadraticCurveTo(512 + wdt * 0.9, MY + d, 512, MY + d); g.quadraticCurveTo(512 - wdt * 0.9, MY + d, 512 - wdt, MY - 40); g.stroke();
      } else if (ex === "smirk") { g.beginPath(); g.moveTo(430, MY + 10); g.quadraticCurveTo(540, MY + 50, 630, MY - 20); g.stroke(); }
      else { g.beginPath(); g.moveTo(420, MY - 10); g.quadraticCurveTo(512, MY + 70, 604, MY - 10); g.stroke(); }
    });
    if (o.lost) greyTex(t);
    FACES.set(key, t); return t;
  };

  // ---------------- hair ----------------
  const UP = new THREE.Vector3(0, 1, 0);
  /** glossy hair: soft sheen + a little clearcoat so locks catch highlights */
  const hairMat = (c, rough = 0.45) => new THREE.MeshPhysicalMaterial({ color: c, roughness: rough, metalness: 0, sheen: 0.8, sheenColor: new THREE.Color(c).lerp(new THREE.Color("#ffffff"), 0.5), sheenRoughness: 0.35, clearcoat: 0.25, clearcoatRoughness: 0.45 });
  /** a tapered, flattened, curved lock of hair: base at origin, grows along +y, bends toward +x */
  const lockGeo = (len, r, bend = 0.1, flat = 0.62, curl = 0) => { const g = new THREE.ConeGeometry(r, len, 8, 10); g.translate(0, len / 2, 0); const pa = g.attributes.position;
    for (let i = 0; i < pa.count; i++) { const y = pa.getY(i), k = y / len; pa.setZ(i, pa.getZ(i) * flat + curl * Math.sin(k * Math.PI) * len); pa.setX(i, pa.getX(i) + bend * len * k * k); }
    g.computeVertexNormals(); return g; };
  const lock = (head, mat, from, dir, len, r, bend = 0.15, twist = 0, flat = 0.62) => { const m = mesh(lockGeo(len, r, bend, flat), mat), d = dir.clone().normalize();
    m.quaternion.setFromUnitVectors(UP, d); m.rotateY(twist); m.position.copy(from); head.add(m); return m; };
  const strand = (head, mat, from, dir, len, r) => lock(head, mat, from.clone().addScaledVector(dir.clone().normalize(), -len * 0.08), dir, len, r * 1.1, (rnd() - 0.3) * 0.5, rnd() * 6.28, 0.7);
  const HAIR = {
    spiky: (head, o, soft = false) => { // anime-style pointed locks
      const m1 = hairMat(o.hair), m2 = hairMat(o.hairHi ?? shade(o.hair, 0.1), 0.4);
      const cap = mesh(rbox(0.9, 0.36, 0.88, 0.16), m1); cap.position.set(0, 0.34, -0.03); head.add(cap);
      const back = mesh(rbox(0.9, 0.62, 0.3, 0.14), m1); back.position.set(0, 0.1, -0.33); head.add(back);
      const N = soft ? 90 : 64;
      for (let i = 0; i < N; i++) {
        const az = rnd() * Math.PI * 2, el = 0.15 + rnd() * 1.25, front = Math.cos(az) > 0.35; // az = 0 -> +z (front)
        const p = new THREE.Vector3(Math.sin(az) * Math.sin(el) * 0.42, 0.2 + Math.cos(el) * 0.3, Math.cos(az) * Math.sin(el) * 0.42);
        let d = p.clone().setY(p.y - 0.1).normalize();
        if (front && el > 0.7) { d.set(Math.sin(az) * 0.45, -0.8, 0.7).normalize(); p.y = Math.max(p.y, 0.4); p.z = Math.min(p.z, 0.34); }  // bangs hang over the forehead
        else d.lerp(new THREE.Vector3(0, -1, 0), soft ? 0.6 : 0.45).normalize();
        const len = front && el > 0.7 ? 0.17 + rnd() * 0.07 : (soft ? 0.3 : 0.24) + rnd() * 0.16;
        strand(head, rnd() < 0.3 ? m2 : m1, p, d, len, soft ? 0.07 + rnd() * 0.03 : 0.09 + rnd() * 0.04);
      }
      for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; strand(head, m2, new THREE.Vector3(Math.sin(a) * 0.12, 0.48, Math.cos(a) * 0.12 - 0.05), new THREE.Vector3(Math.sin(a), 1.1, Math.cos(a) - 0.3), 0.2 + rnd() * 0.08, 0.09); } // crown tufts
    },
    bob: (head, o) => { // rounded bob with straight bangs and a glossy band
      const m = hairMat(o.hair, 0.38), hi = hairMat(o.hairHi ?? shade(o.hair, 0.12), 0.32);
      const cap = mesh(rbox(0.96, 0.42, 0.96, 0.2), m); cap.position.set(0, 0.32, -0.02); head.add(cap);
      const back = mesh(rbox(0.98, 0.78, 0.4, 0.18), m); back.position.set(0, 0.02, -0.3); head.add(back);
      for (const sx of [-1, 1]) { const side = mesh(rbox(0.11, 0.72, 0.6, 0.05), m); side.position.set(sx * 0.46, 0.02, -0.1); head.add(side); }
      const bang = mesh(rbox(0.86, 0.2, 0.2, 0.08), m); bang.position.set(0, 0.36, 0.38); head.add(bang);
      const shine = mesh(rbox(0.5, 0.06, 0.06, 0.03), hi); shine.position.set(-0.08, 0.5, 0.36); head.add(shine);
      for (let i = 0; i < 9; i++) { const x = -0.4 + i * 0.1; lock(head, i % 3 ? m : hi, new THREE.Vector3(x, 0.46, 0.38), new THREE.Vector3(x * 0.3, -1, 0.25), 0.2 + rnd() * 0.06, 0.07, 0.05 * (x > 0 ? 1 : -1), Math.PI / 2, 0.55); }
      for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) lock(head, m, new THREE.Vector3(sx * 0.5, 0.3, 0.18 - i * 0.14), new THREE.Vector3(sx * 0.12, -1, 0), 0.62, 0.09, 0.12 * sx, Math.PI / 2, 0.5);
    },
    wild: (head, o) => { // big wavy grandpa hair: smooth puffs + curling locks flaring out to the sides
      const mats = [o.hair, o.hairHi ?? shade(o.hair, 0.06), shade(o.hair, -0.1)].map((c) => hairMat(c, 0.55));
      const cap = mesh(new THREE.SphereGeometry(0.5, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2.3), mats[0]); cap.scale.set(1.02, 0.7, 1.0); cap.position.set(0, 0.28, -0.04); head.add(cap);
      for (let i = 0; i < 26; i++) { const az = rnd() * Math.PI * 2, el = 0.5 + rnd() * 1.2; if (Math.cos(az) > 0.3 && el > 0.45) continue;
        const r = 0.5, p = new THREE.Vector3(Math.sin(az) * Math.sin(el) * r * 1.1, 0.2 + Math.cos(el) * 0.3, Math.cos(az) * Math.sin(el) * r - 0.08);
        const b = mesh(new THREE.SphereGeometry(0.17 + rnd() * 0.06, 16, 12), mats[i % 3]); b.scale.set(1.15, 0.8, 1); b.position.copy(p); head.add(b); }
      for (let i = 0; i < 64; i++) { const az = rnd() * Math.PI * 2, el = 0.4 + rnd() * 1.35; if (Math.cos(az) > 0.3 && el > 0.45) continue;
        const p = new THREE.Vector3(Math.sin(az) * Math.sin(el) * 0.5, 0.2 + Math.cos(el) * 0.3, Math.cos(az) * Math.sin(el) * 0.5 - 0.08);
        const out = new THREE.Vector3(p.x, 0, p.z).normalize(), dir = out.clone().multiplyScalar(0.9).add(new THREE.Vector3(0, el < 0.9 ? 0.5 : -0.2 - rnd() * 0.3, 0));
        lock(head, mats[i % 3], p, dir, 0.3 + rnd() * 0.2, 0.16 + rnd() * 0.06, (rnd() < 0.5 ? -1 : 1) * (0.3 + rnd() * 0.3), rnd() * 6.28, 0.5); } },
    bowl: (head, o) => { // shiny bowl cut with fringe grooves
      const m = hairMat(o.hair, 0.33), dk = hairMat(shade(o.hair, -0.12), 0.4);
      const dome = mesh(new THREE.SphereGeometry(0.52, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2.5), m); dome.scale.set(1.0, 0.95, 1.0); dome.position.set(0, 0.12, -0.02); head.add(dome);
      const back = mesh(rbox(0.98, 0.62, 0.5, 0.2), m); back.position.set(0, -0.02, -0.24); head.add(back);
      for (const sx of [-1, 1]) { const side = mesh(rbox(0.16, 0.62, 0.66, 0.08), m); side.position.set(sx * 0.48, -0.03, 0.06); head.add(side); }
      const fringe = mesh(rbox(0.9, 0.16, 0.18, 0.07), m); fringe.position.set(0, 0.37, 0.4); head.add(fringe);
      for (let i = -3; i <= 3; i++) { const gr = mesh(new THREE.BoxGeometry(0.015, 0.12, 0.02), dk); gr.position.set(i * 0.11, 0.36, 0.5); head.add(gr); } },
    buns: (head, o) => { HAIR.bob(head, o); const m = hairMat(o.hair, 0.38);
      for (const sx of [-1, 1]) { const b = mesh(new THREE.SphereGeometry(0.24, 20, 14), m); b.position.set(sx * 0.32, 0.62, -0.05); head.add(b);
        const tie = mesh(new THREE.TorusGeometry(0.16, 0.04, 8, 20), std({ color: o.hairTie ?? "#ff6fa8" })); tie.rotation.x = Math.PI / 2; tie.position.set(sx * 0.3, 0.46, -0.05); head.add(tie); } },
    curtain: (head, o) => { // middle-part curtains
      const m = hairMat(o.hair, 0.45), hi = hairMat(o.hairHi ?? shade(o.hair, 0.1), 0.4);
      const cap = mesh(rbox(0.92, 0.36, 0.92, 0.16), m); cap.position.set(0, 0.34, -0.02); head.add(cap);
      const back = mesh(rbox(0.92, 0.5, 0.3, 0.12), m); back.position.set(0, 0.12, -0.34); head.add(back);
      for (const sx of [-1, 1]) { for (let i = 0; i < 5; i++) lock(head, i % 2 ? hi : m, new THREE.Vector3(sx * (0.02 + i * 0.03), 0.5, 0.3 - i * 0.03), new THREE.Vector3(sx * 1, -0.55, 0.35), 0.36 + i * 0.03, 0.08, -sx * 0.25, Math.PI / 2 * 0 , 0.5);
        const sd = mesh(rbox(0.08, 0.36, 0.42, 0.04), m); sd.position.set(sx * 0.44, 0.16, -0.06); head.add(sd); } },
    neat: (head, o) => { // short office haircut with a side part, greying temples
      const m = hairMat(o.hair, 0.5), gr = hairMat(o.hairGrey ?? shade(o.hair, 0.25), 0.5);
      const cap = mesh(rbox(0.9, 0.3, 0.9, 0.14), m); cap.position.set(0, 0.36, -0.02); head.add(cap);
      const sweep = mesh(rbox(0.6, 0.16, 0.5, 0.08), m); sweep.position.set(0.12, 0.5, 0.12); sweep.rotation.z = -0.12; head.add(sweep);
      const back = mesh(rbox(0.9, 0.5, 0.25, 0.1), m); back.position.set(0, 0.12, -0.34); head.add(back);
      for (const sx of [-1, 1]) { const sb = mesh(rbox(0.1, 0.36, 0.42, 0.04), gr); sb.position.set(sx * 0.43, 0.12, -0.04); head.add(sb); }
    },
    curly: (head, o) => { // tight curls: many small lumpy balls
      const cols = [o.hair, shade(o.hair, 0.06), shade(o.hair, -0.04)].map((c) => std({ color: c, roughness: 0.9, flatShading: true }));
      const base = mesh(rbox(0.9, 0.34, 0.88, 0.16), cols[0]); base.position.set(0, 0.34, -0.03); head.add(base);
      const geo = new THREE.DodecahedronGeometry(0.075, 0);
      for (let i = 0; i < 230; i++) {
        const az = rnd() * Math.PI * 2, el = rnd() * 1.45; if (Math.cos(az) > 0.55 && el > 0.95) continue; // keep the face clear
        const r = 0.46 + rnd() * 0.05, p = new THREE.Vector3(Math.sin(az) * Math.sin(el) * r, 0.24 + Math.cos(el) * 0.26, Math.cos(az) * Math.sin(el) * r - 0.02);
        if (p.y < 0.02 && Math.cos(az) > -0.2) continue;
        const b = mesh(geo, cols[i % 3]); b.position.copy(p); b.rotation.set(rnd() * 6, rnd() * 6, 0); b.scale.setScalar(0.8 + rnd() * 0.6); head.add(b);
      }
    },
  };

  // ---------------- accessories ----------------
  const ACC = {
    headphones: (head) => { const w = std({ color: "#f2f2f2", roughness: 0.35 }), pad = std({ color: "#dcdcdc", roughness: 0.9 });
      const band = mesh(new THREE.TorusGeometry(0.53, 0.045, 10, 40, Math.PI), w); band.position.set(0, 0.06, 0); head.add(band);
      for (const s of [-1, 1]) { const cup = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 28), w); cup.rotation.z = Math.PI / 2; cup.position.set(s * 0.5, 0.02, 0); head.add(cup);
        const p = mesh(new THREE.TorusGeometry(0.15, 0.05, 10, 24), pad); p.rotation.y = Math.PI / 2; p.position.set(s * 0.44, 0.02, 0); head.add(p); } },
    aviators: (head) => { const glass = std({ color: "#1a1d24", roughness: 0.08, metalness: 0.6 }), gold = std({ color: "#c9a34a", metalness: 0.9, roughness: 0.25 });
      const sh = new THREE.Shape(); sh.moveTo(-0.13, 0.07); sh.quadraticCurveTo(0, 0.1, 0.13, 0.07); sh.quadraticCurveTo(0.15, -0.05, 0.05, -0.1); sh.quadraticCurveTo(-0.12, -0.12, -0.13, 0.07);
      for (const s of [-1, 1]) { const l = mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: false }), glass); l.position.set(s * 0.165, 0.03, 0.42); l.scale.x = -s; head.add(l); }
      const br = mesh(new THREE.BoxGeometry(0.1, 0.02, 0.02), gold); br.position.set(0, 0.09, 0.44); head.add(br);
      for (const s of [-1, 1]) { const arm = mesh(new THREE.BoxGeometry(0.02, 0.02, 0.42), gold); arm.position.set(s * 0.41, 0.09, 0.22); head.add(arm); } },
    cap: (head, o) => { const m = std({ color: o.capCol ?? "#e0463a", roughness: 0.45 }), w = std({ color: "#ffffff", roughness: 0.5 });
      const dome = mesh(new THREE.SphereGeometry(0.5, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), m); dome.scale.set(0.96, 0.62, 0.96); dome.position.set(0, 0.36, -0.02); head.add(dome);
      const bill = mesh(rbox(0.82, 0.06, 0.42, 0.03), m); bill.position.set(0, 0.37, 0.52); bill.rotation.x = -0.12; head.add(bill);
      const btn = mesh(new THREE.SphereGeometry(0.06, 12, 8), w); btn.position.set(0, 0.68, -0.02); head.add(btn); },
    bucket: (head, o) => { const m = std({ map: tex(128, 128, (g, w, h) => { g.fillStyle = o.hatCol ?? "#1c1c1c"; g.fillRect(0, 0, w, h); speckle(g, w, h, 500, ["#3a3a3a", "#000"], 2); }), roughness: 0.9 });
      const crown = mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.34, 28), m); crown.position.set(0, 0.56, -0.02); head.add(crown);
      const brim = mesh(new THREE.CylinderGeometry(0.72, 0.66, 0.06, 32, 1, true), std({ color: o.hatCol ?? "#1c1c1c", side: THREE.DoubleSide, roughness: 0.9 })); brim.position.set(0, 0.4, -0.02); brim.rotation.x = 0.08; head.add(brim); },
    bear: () => { const fur = std({ color: "#d9b48a", roughness: 0.95 }), light = std({ color: "#f0d8bc", roughness: 0.95 }), pink = std({ color: "#f2b8c8", roughness: 0.9 }), dark = std({ color: "#161616", roughness: 0.4 });
      const g = new THREE.Group(); const S = (r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const b = mesh(new THREE.SphereGeometry(r, 24, 18), m); b.position.set(x, y, z); b.scale.set(sx, sy, sz); g.add(b); return b; };
      S(0.26, fur, 0, 0, 0, 1, 1.15, 0.9); S(0.14, light, 0, -0.02, 0.2, 1, 1.2, 0.5); S(0.21, fur, 0, 0.38, 0.02); S(0.08, light, 0, 0.34, 0.2, 1.1, 0.8, 0.8); S(0.03, dark, 0, 0.37, 0.27);
      for (const s of [-1, 1]) { S(0.075, fur, s * 0.16, 0.55, 0); S(0.04, pink, s * 0.16, 0.55, 0.05, 1, 1, 0.5); S(0.022, dark, s * 0.08, 0.44, 0.19); S(0.09, fur, s * 0.24, 0.05, 0.08, 0.8, 1.4, 0.8); S(0.1, fur, s * 0.14, -0.28, 0.12, 0.9, 0.8, 1.3); S(0.055, pink, s * 0.14, -0.29, 0.25, 1, 1, 0.4); }
      const bow = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.02, 8, 16), std({ color: "#ffffff" })); bow.position.set(0, 0.22, 0.17); g.add(bow);
      return g; },
  };

  const BODY = {
    scarf: (A, o, L) => { const t = (FABRIC.stripesH)(o.scarf ?? "#f2f2f2", o.scarf2 ?? "#1a1a1a"), m = std({ map: t, roughness: 0.95 });
      const ring = mesh(new THREE.TorusGeometry(0.4, 0.13, 10, 24), m); ring.rotation.x = Math.PI / 2; ring.scale.set(1, 0.8, 1); ring.position.y = L + 1.02; A.root.add(ring);
      for (const [x, len, rz] of [[0.14, 0.95, 0.05], [-0.06, 0.75, -0.08]]) { const tail = mesh(rbox(0.24, len, 0.08, 0.04), m); tail.position.set(x, L + 1.0 - len / 2, 0.33); tail.rotation.z = rz; A.root.add(tail); } },
    tag: (A, o, L) => { const t = tex(256, 128, (g, w, h) => { g.fillStyle = "#f2dfa8"; g.beginPath(); g.moveTo(40, 0); g.lineTo(w, 0); g.lineTo(w, h); g.lineTo(40, h); g.lineTo(0, h / 2); g.fill();
        g.fillStyle = "#fff"; g.beginPath(); g.arc(30, h / 2, 10, 0, 7); g.fill(); g.fillStyle = "#3a2a1a"; g.font = "800 40px Rubik, serif"; g.fillText("No.", 70, 52); g.fillText(o.tag ?? "1126", 70, 100); });
      const tg = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.21), std({ map: t, side: THREE.DoubleSide, roughness: 0.8 })); tg.position.set(0.27, -0.55, 0.0); tg.rotation.set(0, Math.PI / 2, -0.4); A.arms[1].add(tg); },
  };
  // ---------------- the avatar ----------------
  let ID = 0;
  const avatar = (o) => {
    o.id = ID++; o.ph ??= rnd() * 6;
    const A = { o, root: new THREE.Group() }, root = A.root;
    const skin = std({ color: o.skin, roughness: 0.55 });
    const topFab = (FABRIC[o.top.kind] ?? FABRIC.knit)(o.top.c, o.top.c2, o.top.c3), botFab = (FABRIC[o.pants.kind] ?? FABRIC.denim)(o.pants.c);
    topFab.repeat.set(1, 1); const top = std({ map: topFab, bumpMap: topFab, bumpScale: 2.2, roughness: 0.95 }), bot = std({ map: botFab, bumpMap: botFab, bumpScale: 2.2, roughness: 0.95 });
    const front = std({ map: (FRONT[o.top.front ?? "crew"])(topFab, o.top.tee), roughness: 0.95 });
    const shoe = std({ color: o.shoe ?? "#f4f4f4", roughness: 0.6 }), sole = std({ color: o.sole ?? "#d8d8d8", roughness: 0.7 });
    const L = 1.0;
    A.legs = [-1, 1].map((s) => { const leg = new THREE.Group(); leg.position.set(s * 0.25, L, 0);
      const l = mesh(rbox(0.5, L - 0.08, 0.5, 0.07), bot); l.position.y = -L / 2 + 0.02; leg.add(l);
      const cuff = mesh(rbox(0.54, 0.12, 0.54, 0.05), bot); cuff.position.y = -L + 0.2; leg.add(cuff);
      const f = mesh(rbox(0.5, 0.17, 0.6, 0.07), shoe); f.position.set(0, -L + 0.09, 0.05); leg.add(f);
      const so = mesh(rbox(0.52, 0.06, 0.62, 0.025), sole); so.position.set(0, -L + 0.03, 0.05); leg.add(so);
      root.add(leg); return leg; });
    // torso: slightly puffy fabric block, front face carries the decal
    const torso = mesh(rbox(1.04, 1.02, 0.54, 0.09), top); torso.position.y = L + 0.5; root.add(torso);
    const fr = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), front); fr.position.set(0, L + 0.5, 0.272); fr.receiveShadow = true; root.add(fr);
    const collar = mesh(rbox(0.6, 0.1, 0.36, 0.05), std({ color: shade(o.top.c, -0.08), roughness: 0.95 })); collar.position.y = L + 1.0; root.add(collar);
    const hem = mesh(rbox(1.08, 0.12, 0.58, 0.05), top); hem.position.y = L + 0.04; root.add(hem);
    A.arms = [-1, 1].map((s) => { const arm = new THREE.Group(); arm.position.set(s * 0.76, L + 0.92, 0);
      const a = mesh(rbox(0.5, 0.72, 0.5, 0.09), top); a.position.y = -0.32; arm.add(a);
      const c = mesh(rbox(0.52, 0.1, 0.52, 0.04), std({ color: shade(o.top.c, -0.08), roughness: 0.95 })); c.position.y = -0.66; arm.add(c);
      const h = mesh(rbox(0.46, 0.34, 0.46, 0.08), skin); h.position.y = -0.86; arm.add(h);
      root.add(arm); return arm; });
    const head = new THREE.Group(); head.position.y = L + 1.0 + 0.45; A.head = head;
    head.add(mesh(rbox(0.84, 0.84, 0.82, 0.18), skin));
    A.face = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.76), std({ map: faceTex(o, "smile", false, false, 0), transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 }));
    A.face.position.z = 0.412; head.add(A.face);
    if (o.hairKind !== "none") HAIR[o.hairKind === "fluffy" ? "spiky" : o.hairKind](head, o, o.hairKind === "fluffy");
    for (const a of o.acc ?? []) ACC[a](head, o);
    if (o.beard) { const bm = [o.beard, shade(o.beard, 0.05), shade(o.beard, -0.08)].map((c) => hairMat(c, 0.55));
      for (let i = 0; i < 16; i++) { const a = -1.2 + rnd() * 2.4, yy = -0.18 - rnd() * 0.2; if (yy > -0.25 && Math.abs(a) < 0.45) continue;
        const b = mesh(new THREE.SphereGeometry(0.12 + rnd() * 0.05, 14, 10), bm[i % 3]); b.position.set(Math.sin(a) * 0.38, yy - 0.05, Math.cos(a) * 0.36); head.add(b); }
      for (let i = 0; i < 30; i++) { const a = -1.25 + (i / 29) * 2.5, p = new THREE.Vector3(Math.sin(a) * 0.4, -0.2 - Math.abs(a) * 0.02 - (Math.abs(a) < 0.5 ? 0.08 : 0), Math.cos(a) * 0.38);
        lock(head, bm[i % 3], p, new THREE.Vector3(Math.sin(a) * 0.25, -1, 0.35), 0.3 + (1 - Math.abs(a) / 1.25) * 0.28 + rnd() * 0.08, 0.08 + rnd() * 0.03, (rnd() - 0.5) * 0.4, Math.PI / 2, 0.55); }
      for (const sx of [-1, 1]) lock(head, bm[0], new THREE.Vector3(sx * 0.02, -0.11, 0.43), new THREE.Vector3(sx, -0.25, 0.1), 0.26, 0.06, -sx * 0.25 * 0 + 0.2, sx > 0 ? 0 : Math.PI, 0.6); }
    root.add(head);
    for (const a of o.body ?? []) BODY[a](A, o, L);
    if (o.sleeve) { const sm = std({ map: (FABRIC[o.sleeve.kind] ?? FABRIC.knit)(o.sleeve.c, o.sleeve.c2), roughness: 0.95 }); A.arms.forEach((arm) => { arm.children[0].material = sm; arm.children[1].material = std({ color: shade(o.sleeve.c, -0.06), roughness: 0.95 }); }); }
    if (o.lost) root.traverse((m) => { if (!m.isMesh || m === A.face) return; const mats = Array.isArray(m.material) ? m.material : [m.material];
      m.material = mats.map((mt) => { const c = mt.clone(); const l = c.color.r * 0.3 + c.color.g * 0.59 + c.color.b * 0.11; c.color.setRGB(l * 0.9 + 0.08, l * 0.9 + 0.08, l * 0.9 + 0.1); if (c.map) c.map = greyTex(c.map.clone()); return c; }); if (m.material.length === 1) m.material = m.material[0]; });
    if (o.holdsBear) { A.bear = ACC.bear(); A.bear.position.set(0, L + 0.55, 0.52); root.add(A.bear); }
    return A;
  };
  /** p: { pos:[x,z], y, yaw, armL:[x,z], armR:[x,z], legs:[l,r], head:[x,y,z], ex, look, talk, hop } */
  const pose = (A, p, t) => {
    const br = Math.sin(t * 2.4 + A.o.ph) * 0.012, S = A.o.scale ?? 1;
    A.root.position.set(p.pos[0], (p.y ?? 0) + (p.hop ?? 0), p.pos[1]); A.root.rotation.set(p.tilt ?? 0, p.yaw ?? 0, p.roll ?? 0);
    const sq = p.squash ?? 1, sx = 1 / Math.sqrt(sq);                                  // squash & stretch keeps volume
    A.root.scale.set(S * sx * (1 - br * 0.5), S * sq * (1 + br), S * sx * (1 - br * 0.5));
    const [lx, lz] = p.armL ?? [0, 0.05], [rx, rz] = p.armR ?? [0, 0.05];
    A.arms[0].rotation.set(lx, 0, -lz); A.arms[1].rotation.set(rx, 0, rz);
    A.legs[0].rotation.x = p.legs?.[0] ?? 0; A.legs[1].rotation.x = p.legs?.[1] ?? 0;
    const h = p.head ?? [0, 0, 0], nod = p.talk ? Math.sin(t * 7) * 0.035 : 0; A.head.rotation.set(h[0] + nod, h[1], h[2]);
    const ex = p.ex ?? "smile", open = p.talk ? Math.sin(t * 20) > 0 : false;
    const blink = !["happy", "shock", "sleep"].includes(ex) && ((t + A.o.ph * 1.7) % 3.1) < 0.1;
    A.face.material.map = faceTex(A.o, ex, open, blink, p.look ?? 0);
  };
  // ---------------- motion library: each returns pose fields for local time u (seconds) ----------------
  const TAU = Math.PI * 2, cl = (x) => Math.max(0, Math.min(1, x)), sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
  const act = {
    idle: (u, ph = 0) => ({ armL: [Math.sin(u * 1.3 + ph) * 0.04, 0.07], armR: [-Math.sin(u * 1.3 + ph) * 0.04, 0.07], head: [Math.sin(u * 0.9 + ph) * 0.03, Math.sin(u * 0.6 + ph) * 0.08, 0] }),
    walk: (u, rate = 1.6) => { const w = Math.sin(u * rate * TAU), b = Math.abs(Math.cos(u * rate * TAU));
      return { legs: [w * 0.55, -w * 0.55], armL: [-w * 0.5, 0.07], armR: [w * 0.5, 0.07], hop: b * 0.07, roll: w * 0.03, head: [0, -w * 0.05, 0] }; },
    run: (u, rate = 2.6) => { const w = Math.sin(u * rate * TAU), b = Math.abs(Math.cos(u * rate * TAU));
      return { legs: [w * 0.95, -w * 0.95], armL: [-w * 1.0, 0.12], armR: [w * 1.0, 0.12], hop: b * 0.22, tilt: 0.16, squash: 1 + (b - 0.5) * 0.06 }; },
    wave: (u) => ({ armR: [-0.15, 2.55 + Math.sin(u * 11) * 0.32], head: [0, 0, Math.sin(u * 5.5) * 0.08] }),
    /** jump lasting d seconds: crouch, launch (stretch), air, land (squash), settle */
    jump: (u, d = 1.0, h = 1.6) => {
      const a = 0.18, l = d - 0.25;
      if (u < a) { const k = sm(u / a); return { squash: 1 - 0.18 * k, armL: [0.5 * k, 0.3], armR: [0.5 * k, 0.3], legs: [-0.3 * k, -0.3 * k] }; }
      if (u < l) { const k = (u - a) / (l - a), y = 4 * h * k * (1 - k); return { hop: y, squash: 1 + 0.16 * (1 - k) - 0.05 * k, armL: [-0.4, 2.4], armR: [-0.4, 2.4], legs: [-0.5 * Math.sin(k * Math.PI), 0.3 * Math.sin(k * Math.PI)] }; }
      const k = cl((u - l) / 0.25); return { squash: 1 - 0.2 * Math.sin(k * Math.PI) * (1 - k * 0.3), armL: [0, 0.07 + 0.6 * (1 - k)], armR: [0, 0.07 + 0.6 * (1 - k)] };
    },
    stomp: (u) => { const w = Math.sin(u * 3.2 * TAU), st = Math.max(0, w); return { legs: [-st * 0.6, -Math.max(0, -w) * 0.6], hop: Math.abs(w) * 0.05, squash: 1 - Math.max(0, -Math.cos(u * 6.4 * TAU)) * 0.04, head: [0.1, Math.sin(u * 4) * 0.12, 0] }; },
    talk: (u, ph = 0) => ({ talk: true, armR: [-0.35 - 0.25 * Math.sin(u * 2.2 + ph), 0.25 + 0.15 * Math.sin(u * 3.1 + ph)], head: [Math.sin(u * 3 + ph) * 0.05, Math.sin(u * 1.4 + ph) * 0.15, Math.sin(u * 2 + ph) * 0.05] }),
    laugh: (u) => ({ ex: "happy", hop: Math.abs(Math.sin(u * 9)) * 0.06, head: [-0.2 + Math.sin(u * 18) * 0.05, 0, 0], squash: 1 + Math.sin(u * 18) * 0.02, armL: [-0.6, 0.25], armR: [-0.6, 0.25] }),
  };
  /** layer poses: later layers override earlier fields; numbers/arrays inside blend by k (0..1) toward b */
  const REST = { armL: [0, 0.07], armR: [0, 0.07], legs: [0, 0], head: [0, 0, 0], hop: 0, squash: 1, tilt: 0, roll: 0, y: 0, yaw: 0, look: 0 };
  const mix = (a, b, k) => { const o = { ...a }; for (const key in b) { const x = a[key] ?? REST[key], y = b[key];
    if (Array.isArray(y) && Array.isArray(x)) o[key] = y.map((v, i) => x[i] + (v - x[i]) * k); else if (typeof y === "number" && typeof x === "number") o[key] = x + (y - x) * k; else o[key] = k > 0.5 ? y : x; } return o; };
  return { avatar, pose, act, mix, sm };
}
