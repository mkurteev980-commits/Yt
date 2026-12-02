// Drive our rigid blocky avatars with skeletal animation clips (KayKit CC0 animation library, kit/rig/anims.glb).
// Each avatar gets its own hidden copy of the skeleton; every frame we sample clips on it and copy the rotation
// of hips / upper arms / upper legs / head (relative to a neutral reference pose) onto the avatar's parts.
//   const RT = await makeRetarget(THREE, "../kit/rig/anims.glb");
//   const drv = RT.driver();                       // one per avatar
//   RT.apply(A, drv, [{ clip: "Walking_A", time: t, weight: 1 }], { yaw, pos:[x,z], y })
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import * as SkeletonUtils from "three/addons/utils/SkeletonUtils.js";

export async function makeRetarget(THREE, url, refClip = "Unarmed_Pose") {
  const gltf = await new GLTFLoader().loadAsync(url);
  const clips = Object.fromEntries(gltf.animations.map((c) => [c.name, c]));
  const MAP = { hips: "hips", armR: "upperarm.r", armL: "upperarm.l", legR: "upperleg.r", legL: "upperleg.l", head: "head", chest: "chest" };
  const q = new THREE.Quaternion(), qi = new THREE.Quaternion(), v = new THREE.Vector3();
  const sample = (d) => { d.root.updateMatrixWorld(true); const out = {};
    for (const [k, n] of Object.entries(MAP)) { const b = d.bones[THREE.PropertyBinding.sanitizeNodeName(n)]; out[k] = b.getWorldQuaternion(new THREE.Quaternion()); }
    out.hipsPos = d.bones.hips.getWorldPosition(new THREE.Vector3()); return out; };
  const driver = () => {
    const root = SkeletonUtils.clone(gltf.scene); root.traverse((o) => { if (o.isMesh) o.visible = false; });
    const bones = {}; root.traverse((o) => { if (o.isBone) bones[o.name] = o; });
    const mixer = new THREE.AnimationMixer(root), actions = {};
    const act = (name) => { if (!actions[name]) { const a = mixer.clipAction(clips[name]); a.play(); a.setEffectiveWeight(0); actions[name] = a; } return actions[name]; };
    const d = { root, bones, mixer, act };
    act(refClip).setEffectiveWeight(1); act(refClip).time = 0; mixer.update(0); d.ref = sample(d); act(refClip).setEffectiveWeight(0);
    d.hip0 = d.ref.hipsPos.y; return d;
  };
  /** layers: [{clip, time, weight}] (weights should sum to 1); place: {pos:[x,z], y, yaw} */
  const apply = (A, d, layers, place = {}) => {
    for (const a of Object.values(d.actions ?? {})) a.setEffectiveWeight(0);
    Object.values(d.mixer._actions).forEach((a) => a.setEffectiveWeight(0));
    for (const L of layers) { const a = d.act(L.clip), dur = clips[L.clip].duration; a.setEffectiveWeight(L.weight ?? 1);
      a.time = L.hold ? Math.min(L.time, dur - 1e-3) : ((L.time % dur) + dur) % dur; }
    d.mixer.update(0); const s = sample(d);
    const delta = (k) => s[k].clone().multiply(qi.copy(d.ref[k]).invert());
    const hips = delta("hips"), hipsInv = hips.clone().invert();
    const yaw = new THREE.Quaternion().setFromAxisAngle(v.set(0, 1, 0), place.yaw ?? 0);
    A.root.quaternion.copy(yaw).multiply(hips);
    const S = A.o.scale ?? 1, lift = (s.hipsPos.y - d.hip0) * (1.0 / d.hip0) * S;
    A.root.position.set(place.pos?.[0] ?? 0, (place.y ?? 0) + lift, place.pos?.[1] ?? 0);
    const chest = hipsInv.clone().multiply(delta("chest"));
    // chibi source rigs hold their arms wide: damp the sideways (z) swing so blocky arms stay closer to the body
    const spread = place.armSpread ?? 0.45, e = new THREE.Euler();
    const arm = (k) => { const qq = hipsInv.clone().multiply(delta(k)); e.setFromQuaternion(qq, "XZY"); e.z *= spread; return qq.setFromEuler(e); };
    A.arms[0].quaternion.copy(arm("armR")); A.arms[1].quaternion.copy(arm("armL"));
    A.legs[0].quaternion.copy(hipsInv).multiply(delta("legR")); A.legs[1].quaternion.copy(hipsInv).multiply(delta("legL"));
    A.head.quaternion.copy(hipsInv).multiply(delta("head"));
    return { chest };
  };
  return { driver, apply, clips: Object.keys(clips), duration: (n) => clips[n].duration };
}
