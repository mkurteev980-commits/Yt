// Bright-style overlays: chat bubbles above heads (3D sprites) and sparkle bursts.
export function makeFx(THREE) {
  const cache = new Map();
  const bubbleTex = (text) => { if (cache.has(text)) return cache.get(text);
    const c = document.createElement("canvas"), g = c.getContext("2d"); g.font = "800 64px Rubik"; const w = Math.ceil(g.measureText(text).width) + 90; c.width = w; c.height = 170;
    g.font = "800 64px Rubik"; g.fillStyle = "rgba(0,0,0,0.18)"; g.beginPath(); g.roundRect(8, 14, w - 12, 120, 44); g.fill();
    g.fillStyle = "#ffffff"; g.beginPath(); g.roundRect(4, 6, w - 12, 120, 44); g.fill(); g.beginPath(); g.moveTo(w / 2 - 22, 124); g.lineTo(w / 2, 160); g.lineTo(w / 2 + 22, 124); g.fill();
    g.fillStyle = "#1c1e22"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, w / 2 - 4, 68);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; cache.set(text, { t, aspect: w / 170 }); return cache.get(text); };
  /** bubble sprite: call set(text, age) each frame; pops in with overshoot */
  const bubble = (parent) => { const m = new THREE.SpriteMaterial({ transparent: true, depthWrite: false, toneMapped: false }), s = new THREE.Sprite(m); s.center.set(0.5, 0); s.renderOrder = 10; parent.add(s);
    return { s, set(text, age, height = 0.55) { if (!text || age < 0) { s.visible = false; return; } const b = bubbleTex(text); m.map = b.t; s.visible = true;
      const p = age < 0.25 ? 1 + 0.25 * Math.sin((age / 0.25) * Math.PI) * (1 - age / 0.25) : 1, k = Math.min(1, age / 0.12); s.scale.set(height * b.aspect * p * k, height * p * k, 1); } }; };
  const starTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.2, "rgba(255,240,170,0.9)"); gr.addColorStop(1, "rgba(255,220,120,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    g.fillStyle = "#fff"; g.beginPath(); g.moveTo(64, 0); g.lineTo(70, 58); g.lineTo(128, 64); g.lineTo(70, 70); g.lineTo(64, 128); g.lineTo(58, 70); g.lineTo(0, 64); g.lineTo(58, 58); g.fill(); const t = new THREE.CanvasTexture(c); return t; })();
  /** sparkle burst of n stars around a point; update(age) */
  const sparkles = (parent, n = 14, spread = 1.2) => { const items = [];
    for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); parent.add(s);
      const a = Math.random() * Math.PI * 2, e = (Math.random() - 0.3) * 1.2; items.push({ s, d: new THREE.Vector3(Math.cos(a) * Math.cos(e), Math.sin(e) + 0.3, Math.sin(a) * Math.cos(e)).multiplyScalar(spread * (0.5 + Math.random())), ph: Math.random() * 6 }); }
    return { update(at, age, life = 1.0) { items.forEach((it) => { const vis = age >= 0 && age < life; it.s.visible = vis; if (!vis) return; const k = age / life;
      it.s.position.copy(at).addScaledVector(it.d, Math.sqrt(k)); const sc = 0.35 * Math.sin(k * Math.PI) * (0.7 + 0.3 * Math.sin(age * 20 + it.ph)); it.s.scale.set(sc, sc, 1); }); } }; };
  return { bubble, sparkles };
}
