// Gangly desert monster (v2): lean hunched body, very long thin arms that reach the ground, long legs,
// tall egg head with a huge fanged mouth (dropped jaw, red gums, tongue), slit eyes or one big eye,
// long drooping spiky fur strands, bone-white horns, shoulder/arm spikes and claws. Flat-shaded low-poly.
// Same part layout as monster.js (root / legs[2] / arms[2] / head [/ lid]) so retarget.js can drive it.
// Pivot groups get their quaternion overwritten by the retargeter, so all rest-pose bends live in child groups.
export function makeMonsters2(THREE) {
  let seed = 77; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const flat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, flatShading: true, ...o });
  const strandGeo = new THREE.ConeGeometry(1, 1, 3); strandGeo.translate(0, 0.5, 0);
  const UP = new THREE.Vector3(0, 1, 0);
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  /** long fur strands along a segment a→b (radius r), pointing outward and drooping toward `down` */
  const furSeg = (parent, mat, a, b, r, n, len, width, droop, cols, side = null) => {
    const im = new THREE.InstancedMesh(strandGeo, mat, n); im.castShadow = true;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), d = new THREE.Vector3(), s = new THREE.Vector3(), col = new THREE.Color();
    const ax = b.clone().sub(a), L0 = ax.length(); ax.normalize();
    const t1 = Math.abs(ax.y) < 0.9 ? new THREE.Vector3(0, 1, 0).cross(ax).normalize() : new THREE.Vector3(1, 0, 0).cross(ax).normalize(), t2 = ax.clone().cross(t1);
    for (let i = 0; i < n; i++) {
      const u = rnd(), ang = rnd() * Math.PI * 2;
      const out = t1.clone().multiplyScalar(Math.cos(ang)).addScaledVector(t2, Math.sin(ang));
      if (side && out.dot(side) < -0.3) out.addScaledVector(side, 0.8).normalize();
      const rr = typeof r === "function" ? r(u) : r;
      p.copy(a).addScaledVector(ax, u * L0).addScaledVector(out, rr * 0.85);
      d.copy(out).addScaledVector(ax, -droop * 0.6); d.y -= droop; d.normalize();
      q.setFromUnitVectors(UP, d);
      const L = len * (0.55 + rnd() * 0.9), w = width * (0.6 + rnd() * 0.7); s.set(w, L, w * 0.6);
      im.setMatrixAt(i, m4.compose(p, q, s)); col.set(cols[0]).lerp(new THREE.Color(cols[1]), rnd() ** 1.5); im.setColorAt(i, col);
    }
    parent.add(im); return im;
  };
  /** limb segment: tapered low-poly cylinder from a to b */
  const seg = (parent, mat, a, b, r0, r1, sides = 6) => {
    const ax = b.clone().sub(a), L = ax.length(); const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, L, sides), mat);
    m.position.copy(a).addScaledVector(ax, 0.5); m.quaternion.setFromUnitVectors(UP, ax.clone().normalize()); m.castShadow = true; parent.add(m); return m;
  };
  /** bone spike cone from p pointing along dir */
  const spike = (parent, mat, p, dir, len, r) => { const g = new THREE.ConeGeometry(r, len, 5); g.translate(0, len / 2, 0); const m = new THREE.Mesh(g, mat);
    m.position.copy(p); m.quaternion.setFromUnitVectors(UP, dir.clone().normalize()); m.castShadow = true; parent.add(m); return m; };
  const eyeTex = (kind, iris) => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d");
    if (kind === "cyclops") { // equirect map for a SphereGeometry eyeball: +z (front) is u=0.25, v=0.5; 512x256 → 1.42 px/deg both ways
      c.width = 512; c.height = 256; g.fillStyle = "#f6f7fb"; g.fillRect(0, 0, 512, 256);
      const P = (du, dv) => [128 + du * 512 / 360, 128 + dv * 256 / 180], [px, py] = P(0, 4);
      const gr = g.createRadialGradient(128, 128, 30, 128, 128, 150); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(150,160,200,0.45)"); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
      g.fillStyle = "#0b0b10"; g.beginPath(); g.ellipse(px, py, 30 * 1.422, 30 * 1.422, 0, 0, 7); g.fill();
      const [hx, hy] = P(-11, -9); g.fillStyle = "#ffffff"; g.beginPath(); g.ellipse(hx, hy, 9 * 1.422, 9 * 1.422, 0, 0, 7); g.fill();
      const [h2x, h2y] = P(9, 13); g.beginPath(); g.ellipse(h2x, h2y, 3.5 * 1.422, 3.5 * 1.422, 0, 0, 7); g.fill(); }
    else { g.fillStyle = "#0c0c10"; g.beginPath(); g.ellipse(128, 128, 126, 96, 0, 0, 7); g.fill(); g.fillStyle = iris; g.beginPath(); g.ellipse(128, 128, 112, 82, 0, 0, 7); g.fill(); g.fillStyle = "#0c0c10"; g.beginPath(); g.ellipse(128, 128, 12, 70, 0, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.8)"; g.beginPath(); g.arc(92, 96, 12, 0, 7); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

  /**
   * o: { fur:[c0,c1], skin, eyes:"cyclops"|"pair", iris, horns, hornCol, armSpikes, backSpikes, scale, furDensity, furLen }
   * returns { root, legs[2], arms[2], head, lid?, jaw, o:{scale} }
   */
  const monster = (o = {}) => {
    const M = { root: new THREE.Group(), o: { scale: o.scale ?? 1 } }, R = M.root;
    const skin = flat(o.skin ?? "#1d2148"), furM = flat("#ffffff", { roughness: 0.7 }), bone = flat(o.hornCol ?? "#e6ecea", { roughness: 0.45 });
    const F = o.fur ?? ["#161c44", "#3c4c98"], dens = (o.furDensity ?? 1) * 0.6, FL = o.furLen ?? 1;
    const HIP = 1.9;
    // ---- torso: hunched forward, narrow, hips (1.9) → shoulders (~3.45, leaning forward) ----
    const body = new THREE.Group(); R.add(body);
    const hipP = V(0, HIP, 0), chestP = V(0, 2.75, 0.18), shP = V(0, 3.35, 0.55);
    const t1 = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), skin); t1.scale.set(0.42, 0.62, 0.36); t1.position.set(0, 2.25, 0.02); t1.rotation.x = 0.25; body.add(t1);
    const t2 = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), skin); t2.scale.set(0.6, 0.5, 0.45); t2.position.set(0, 3.0, 0.32); t2.rotation.x = 0.6; body.add(t2);
    furSeg(body, furM, V(0, 2.15, 0.02), chestP, (u) => 0.34 + u * 0.08, Math.round(420 * dens), 0.55 * FL, 0.05, 0.7, F);
    furSeg(body, furM, chestP, shP.clone().add(V(0, 0.1, 0)), 0.5, Math.round(460 * dens), 0.75 * FL, 0.06, 0.6, F);
    // neck ruff: longest strands hang down over the chest
    furSeg(body, furM, V(0, 3.2, 0.35), V(0, 3.45, 0.6), 0.42, Math.round(160 * dens), 0.75 * FL, 0.065, 0.9, F, V(0, 0, -1));
    if (o.backSpikes !== false) for (let i = 0; i < 5; i++) spike(body, bone, V(0, 2.4 + i * 0.22, -0.18 + i * 0.12), V(0, 0.4, -1), 0.5 + (i % 2) * 0.2, 0.06);
    // ---- legs: long, slightly bent (thigh forward, shin back), clawed feet ----
    M.legs = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 0.28, HIP, 0); R.add(g);
      const knee = V(s * 0.04, -0.95, 0.16), ank = V(0, -1.82, -0.04);
      seg(g, skin, V(0, 0, 0), knee, 0.2, 0.14); seg(g, skin, knee, ank, 0.14, 0.1);
      furSeg(g, furM, V(0, 0.05, 0), knee, 0.18, Math.round(220 * dens), 0.5 * FL, 0.05, 1.3, F);
      furSeg(g, furM, knee, ank.clone().add(V(0, 0.35, 0)), 0.13, Math.round(110 * dens), 0.5 * FL, 0.04, 1.4, F);
      const foot = new THREE.Mesh(new THREE.SphereGeometry(0.17, 6, 4), skin); foot.scale.set(1, 0.6, 1.5); foot.position.set(0, -1.84, 0.12); g.add(foot);
      for (let k = -1; k <= 1; k++) spike(g, bone, V(k * 0.08, -1.86, 0.3), V(k * 0.2, -0.15, 1), 0.22, 0.035);
      return g; });
    // ---- arms: very long and thin, pivots at the shoulders; rest bend (elbow) lives in the child ----
    M.arms = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 0.72, 3.3, 0.45); R.add(g);
      const elb = V(s * 0.55, -1.35, 0.25), wr = V(s * 0.75, -2.8, 0.6);
      seg(g, skin, V(0, 0, 0), elb, 0.14, 0.09); seg(g, skin, elb, wr, 0.09, 0.07);
      furSeg(g, furM, V(0, 0.05, 0), elb, 0.13, Math.round(260 * dens), 0.6 * FL, 0.05, 1.2, F, V(s, 0, -0.4).normalize());
      furSeg(g, furM, elb, wr, 0.09, Math.round(200 * dens), 0.45 * FL, 0.045, 1.3, F, V(s, 0, -0.4).normalize());
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.13, 6, 4), skin); hand.scale.set(1, 1.2, 0.8); hand.position.copy(wr).add(V(0, -0.1, 0)); g.add(hand);
      for (let k = -1; k <= 1; k++) spike(g, bone, wr.clone().add(V(k * 0.07, -0.18, 0.05)), V(k * 0.25, -1, 0.35), 0.42, 0.035);
      if (o.armSpikes !== false) { spike(g, bone, V(s * 0.05, 0.05, -0.05), V(s * 0.5, 1, -0.5), 0.75, 0.09); spike(g, bone, elb.clone(), V(s * 0.6, -0.2, -1), 0.6, 0.07); }
      return g; });
    // ---- head: tall egg on a forward neck, huge open mouth with dropped jaw ----
    const head = new THREE.Group(); head.position.set(0, 3.55, 0.75); R.add(head); M.head = head;
    const hd = new THREE.Group(); hd.rotation.x = -0.15; hd.scale.setScalar(0.88); head.add(hd);
    const cr = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 9), skin); cr.scale.set(0.92, 1.05, 1.05); cr.position.set(0, 0.6, 0.02); hd.add(cr);
    // upper jaw / snout front rim
    const up = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.47, 0.3, 12, 1, true, -Math.PI * 0.62, Math.PI * 1.24), skin); up.position.set(0, 0.34, 0.12); hd.add(up);
    // mouth cavity
    const cav = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 8), flat("#3a0c14", { roughness: 1 })); cav.scale.set(0.85, 1.0, 0.7); cav.position.set(0, 0.0, 0.2); hd.add(cav);
    const throat = new THREE.Mesh(new THREE.CircleGeometry(0.24, 12), new THREE.MeshBasicMaterial({ color: "#12030a" })); throat.position.set(0, -0.02, 0.44); throat.scale.y = 1.3; hd.add(throat);
    // lower jaw (hangs open): its own group so it can be animated
    const jaw = new THREE.Group(); jaw.position.set(0, -0.12, 0.05); jaw.rotation.x = 0.4; hd.add(jaw); M.jaw = jaw;
    const jm = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 6, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), skin); jm.scale.set(1.05, 1.1, 1.05); jm.position.set(0, 0, 0.15); jaw.add(jm);
    const chin = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 7), flat("#46528a")); chin.scale.set(1.15, 0.6, 1.0); chin.position.set(0, -0.36, 0.3); jaw.add(chin);
    const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.06), flat("#e0304a", { roughness: 0.5 })); tongue.position.set(0.02, -0.45, 0.42); tongue.rotation.x = 0.2; jaw.add(tongue);
    // gums (red beads) + long fangs; upper set rings the snout rim, lower set on the jaw
    const gum = flat("#c0182c", { roughness: 0.5 }), fang = flat(o.fangCol ?? "#eef6f8", { roughness: 0.35 });
    const nU = 13, nL = 11;
    for (let i = 0; i < nU; i++) { const a = -1.75 + (i / (nU - 1)) * 3.5, x = Math.sin(a) * 0.4, z = 0.12 + Math.cos(a) * 0.36;
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.03, 5, 4), gum); b.position.set(x, 0.17, z); hd.add(b);
      const L = (i % 2 ? 0.2 : 0.32) * (1 - Math.abs(a) * 0.15); spike(hd, fang, V(x * 0.97, 0.18, z * 0.97), V(-x * 0.1, -1, 0.05), L, 0.04); }
    for (let i = 0; i < nL; i++) { const a = -1.6 + (i / (nL - 1)) * 3.2, x = Math.sin(a) * 0.33, z = 0.15 + Math.cos(a) * 0.3;
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.028, 5, 4), gum); b.position.set(x, -0.2, z); jaw.add(b);
      spike(jaw, fang, V(x * 0.97, -0.19, z * 0.97 + 0.03), V(-x * 0.1, 1, 0.12), i % 2 ? 0.2 : 0.3, 0.038); }
    // eyes high on the crown
    const eyeM = (k) => new THREE.MeshBasicMaterial({ map: eyeTex(k, o.iris ?? "#f5e23a"), transparent: true, fog: false });
    if ((o.eyes ?? "pair") === "cyclops") {
      // a real eyeball (sphere) bulging out of the crown, with upper + lower lids that close over it.
      // M.blink(k): 0 = open (rest), 1 = shut. M.lid.rotation.x keeps the old API: 0.35 = open … 1.55 = shut.
      const E0 = V(0, 0.7, 0.42), ER = 0.3, eyeMap = eyeTex("cyclops");
      const ball = new THREE.Mesh(new THREE.SphereGeometry(ER, 28, 18), new THREE.MeshStandardMaterial({ map: eyeMap, emissive: "#ffffff", emissiveMap: eyeMap, emissiveIntensity: 0.45, roughness: 0.3, fog: false }));
      ball.position.copy(E0); ball.rotation.x = 0.12; hd.add(ball); M.eye = ball;
      const lidG = new THREE.Group(); lidG.position.copy(E0); hd.add(lidG);
      const capU = new THREE.Mesh(new THREE.SphereGeometry(ER * 1.06, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), skin); lidG.add(capU);
      const capL = new THREE.Mesh(new THREE.SphereGeometry(ER * 1.04, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), skin); lidG.add(capL);
      const brow = new THREE.Mesh(new THREE.TorusGeometry(ER * 1.04, 0.035, 5, 16, Math.PI), skin); brow.rotation.x = Math.PI / 2; capU.add(brow);
      M.blink = (k) => { k = Math.max(0, Math.min(1, k)); capU.rotation.x = -0.62 + k * 1.02; capL.rotation.x = 0.75 - k * 0.6; };
      lidG.rotation._onChange(() => { M.blink((lidG.rotation.x - 0.35) / 1.2); lidG.quaternion.identity(); });
      M.lid = lidG; M.blink(0); }
    else for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(0.15, 24), eyeM("pair")); e.position.set(s * 0.2, 0.74, 0.48); e.rotation.set(-0.15, s * 0.35, s * -0.12); e.scale.y = 0.72; hd.add(e); }
    // head fur: short spikes on the crown back + long strands from the back of the head
    furSeg(hd, furM, V(0, 0.4, -0.25), V(0, 1.0, -0.2), 0.32, Math.round(140 * dens), 0.7 * FL, 0.05, 0.4, F, V(0, 0.2, -1).normalize());
    if (o.horns) for (const s of [-1, 1]) { spike(hd, bone, V(s * 0.3, 0.95, -0.05), V(s * 0.45, 1, -0.15), 1.1, 0.1); spike(hd, bone, V(s * 0.42, 1.35, -0.1), V(s * 1, 0.6, 0), 0.4, 0.05); }
    return M;
  };
  return { monster };
}
