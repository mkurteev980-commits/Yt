// Furry low-poly monsters: a biped body with the same part layout as our avatars (root / legs / arms / head), so the
// skeletal-clip retargeter (retarget.js) can walk them. Fur = thousands of instanced spikes over the body surface.
// const M = makeMonsters(THREE); const m = M.monster({...}); scene.add(m.root);
export function makeMonsters(THREE) {
  let seed = 21; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const flat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, flatShading: true, ...o });
  const spikeGeo = new THREE.ConeGeometry(1, 1, 4); spikeGeo.translate(0, 0.5, 0);
  const UP = new THREE.Vector3(0, 1, 0);
  /** cover a part with fur: n spikes on an ellipsoid (rx, ry, rz) centred at c, pointing outward + droop */
  const fur = (parent, mat, c, rx, ry, rz, n, len, width, droop = 0.5, col0, col1) => {
    const im = new THREE.InstancedMesh(spikeGeo, mat, n); im.castShadow = true; im.receiveShadow = true;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), d = new THREE.Vector3(), s = new THREE.Vector3(), col = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const u = rnd() * 2 - 1, a = rnd() * Math.PI * 2, r = Math.sqrt(1 - u * u);
      const nx = r * Math.cos(a), ny = u, nz = r * Math.sin(a);
      p.set(c[0] + nx * rx * 0.92, c[1] + ny * ry * 0.92, c[2] + nz * rz * 0.92);
      d.set(nx / rx, ny / ry, nz / rz).normalize(); d.y -= droop; d.normalize();
      q.setFromUnitVectors(UP, d); const L = len * (0.6 + rnd() * 0.8); s.set(width * (0.6 + rnd() * 0.6), L, width * (0.6 + rnd() * 0.6));
      im.setMatrixAt(i, m4.compose(p, q, s)); col.set(col0).lerp(new THREE.Color(col1), rnd()); im.setColorAt(i, col); }
    parent.add(im); return im; };
  const eyeTex = (kind, iris) => { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d");
    if (kind === "cyclops") { g.fillStyle = "#ffffff"; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.fillStyle = "#111"; g.beginPath(); g.arc(150, 136, 56, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(132, 112, 16, 0, 7); g.fill(); }
    else { g.fillStyle = iris; g.beginPath(); g.ellipse(128, 128, 120, 90, 0, 0, 7); g.fill(); g.fillStyle = "#111"; g.beginPath(); g.ellipse(128, 128, 18, 80, 0, 0, 7); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  /**
   * o: { fur:[c0,c1], skin, eyes:"cyclops"|"pair", iris, horns:bool, hornCol, teeth, scale, furDensity }
   * returns { root, legs[2], arms[2], head, o } — the avatar layout the retargeter expects
   */
  const monster = (o = {}) => {
    const M = { root: new THREE.Group(), o: { scale: o.scale ?? 1 } }, R = M.root;
    const skin = flat(o.skin ?? "#1c2040"), furM = flat("#ffffff"), bone = flat(o.hornCol ?? "#e8e2d0", { roughness: 0.6 });
    const F = o.fur ?? ["#1c2450", "#3a4a90"], dens = o.furDensity ?? 1;
    // torso (hunched egg) sits on the hips at y = 1.0 like the avatars
    const torso = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), skin); torso.scale.set(0.75, 0.95, 0.6); torso.position.y = 1.85; torso.castShadow = true; R.add(torso);
    fur(R, furM, [0, 1.85, 0], 0.75, 0.95, 0.6, Math.round(1100 * dens), 0.26, 0.05, 0.75, F[0], F[1]);
    M.legs = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 0.32, 1.0, 0); R.add(g);
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.22, 1.0, 7), skin); l.position.y = -0.5; g.add(l);
      fur(g, furM, [0, -0.45, 0], 0.2, 0.55, 0.2, Math.round(300 * dens), 0.14, 0.035, 1.2, F[0], F[1]);
      const foot = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.36, 5), bone); foot.rotation.x = Math.PI / 2; foot.position.set(0, -0.96, 0.18); g.add(foot); return g; });
    // long gangly arms hanging to the knees, claw spikes
    M.arms = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 0.72, 2.45, 0); R.add(g);
      const a = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 1.9, 7), skin); a.position.y = -0.95; g.add(a);
      fur(g, furM, [0, -0.85, 0], 0.17, 0.95, 0.17, Math.round(360 * dens), 0.15, 0.03, 1.2, F[0], F[1]);
      for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.4, 4), bone); c.position.set((k - 1) * 0.08, -2.0, 0.05); c.rotation.x = Math.PI; g.add(c); }
      if (o.armSpikes) for (let k = 0; k < 2; k++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.7, 5), bone); sp.position.set(s * 0.12, -0.3 - k * 0.5, -0.1); sp.rotation.z = -s * 1.2; g.add(sp); }
      return g; });
    // head: furry ball with a big face — one huge eye or two slit eyes, wide jaw of teeth, optional horns
    const head = new THREE.Group(); head.position.y = 2.85; R.add(head); M.head = head;
    const hm = new THREE.Mesh(new THREE.SphereGeometry(0.62, 14, 10), skin); hm.scale.set(1, 0.9, 0.95); head.add(hm);
    fur(head, furM, [0, 0.05, -0.22], 0.6, 0.52, 0.42, Math.round(380 * dens), 0.28, 0.045, 0.1, F[0], F[1]);
    const eyeM = (k) => new THREE.MeshBasicMaterial({ map: eyeTex(k, o.iris ?? "#f2e040"), transparent: true, fog: false });
    if ((o.eyes ?? "pair") === "cyclops") { const e = new THREE.Mesh(new THREE.CircleGeometry(0.4, 32), eyeM("cyclops")); e.position.set(0, 0.12, 0.6); head.add(e);
      const lid = new THREE.Mesh(new THREE.SphereGeometry(0.43, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2.6), skin); lid.rotation.x = 0.35; lid.position.set(0, 0.16, 0.48); head.add(lid); M.lid = lid; }
    else for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(0.17, 24), eyeM("pair")); e.position.set(s * 0.24, 0.14, 0.59); e.rotation.y = s * 0.25; e.scale.y = 0.75; head.add(e); }
    const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), flat("#2a0a12")); mouth.scale.set(1.1, 0.55, 0.5); mouth.position.set(0, -0.2, 0.45); head.add(mouth);
    const tm = flat("#f4f1e8", { roughness: 0.4 }), nT = o.teeth ?? 11;
    for (let i = 0; i < nT; i++) { const a = -1.1 + (i / (nT - 1)) * 2.2; for (const up of [1, -1]) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.035, up > 0 ? 0.16 : 0.12, 4), tm);
      t.position.set(Math.sin(a) * 0.36, -0.2 + up * 0.02, 0.45 + Math.cos(a) * 0.14); t.rotation.x = up > 0 ? Math.PI : 0; head.add(t); } }
    if (o.horns) for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.11, 1.0, 6), bone); h.position.set(s * 0.45, 0.6, -0.05); h.rotation.z = -s * 0.6; h.rotation.x = -0.2; head.add(h); }
    if (o.backSpikes) for (let i = 0; i < 6; i++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.8, 5), bone); sp.position.set(0, 2.5 - i * 0.22, -0.55); sp.rotation.x = -1.2; R.add(sp); }
    return M;
  };
  return { monster, fur, flat };
}
