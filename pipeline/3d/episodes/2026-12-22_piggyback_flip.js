// TREND PHYSICS #28 — Piggyback flip (friends and couples try to flip from a piggyback ride over the carrier's shoulder
// into a landing; "some succeed, most don't"; Rising on Virlo, #3 trend of December 2026, ~1.8K videos).
// Signature: the flip itself, rider going over the carrier's shoulder from a piggyback ("the piggyback flip!").
// Physics (rotation): the bent-over carrier's shoulder acts as a pivot; once the rider's centre of mass passes over it,
// gravity's torque tips the rider into a forward spin. Airborne, gravity acts at the centre of mass -> no torque ->
// angular momentum is conserved ("spin locked in"). Tucking cuts the moment of inertia, so the same angular momentum
// gives a faster rotation (skater); stretched out, the rider under-rotates and lands on the back.
// 2D layer: episodes/2026-12-22_piggyback_flip.py
import { THREE, V, ease, easeIO, clamp, lerp, scene, mat, glowMat, capsule, bone, makeHumanoid, makeArrow, COL, M,
  stage, park, mood, cam, project, tick } from '../kit.js';

const S = [0.0, 3.25, 6.84, 10.61, 14.9, 19.3, 22.97], TOTAL = 26.6;
export const LOOP0 = TOTAL - 0.9;
const TAU = Math.PI * 2;

// ---------------- set: stage + landing mat ----------------
const gymMat = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 1.6), mat('#2b7bd8', { roughness: 0.7 }));
gymMat.position.set(0, 0.12, 0.85); gymMat.receiveShadow = true; gymMat.castShadow = true; scene.add(gymMat);
const matEdge = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.02, 1.62), glowMat(COL.yellow, 0.6)); matEdge.position.set(0, 0.165, 0.85); scene.add(matEdge);
const FLOOR = 0.16;   // mat top

// ---------------- people ----------------
const CAR = makeHumanoid({ top: mat('#2fae7a'), bottom: mat('#3946a8') });                      // carrier
const RID = makeHumanoid({ top: mat('#ff8a2a'), bottom: mat('#5a3a8e'), hairMat: mat('#c98a3a', { roughness: 0.8 }) });  // rider
const GH = makeHumanoid({ top: mat('#ff8a2a'), bottom: mat('#5a3a8e'), hairMat: mat('#c98a3a', { roughness: 0.8 }) });   // isolated spinner (scene 4)

const rot = (v, a) => V(v.x, v.y * Math.cos(a) - v.z * Math.sin(a), v.y * Math.sin(a) + v.z * Math.cos(a));
const LP = {   // rider local poses (pelvis origin, upright): feet[2], hands[2], knee hint
  ride: { f: [V(-0.22, -0.32, 0.36), V(0.22, -0.32, 0.36)], h: [V(-0.2, 0.62, 0.28), V(0.2, 0.62, 0.28)], k: V(0, 0, 1) },
  dive: { f: [V(-0.1, -0.84, -0.02), V(0.1, -0.84, -0.02)], h: [V(-0.16, 0.98, 0.12), V(0.16, 0.98, 0.12)], k: V(0, 0, 1) },
  straight: { f: [V(-0.09, -0.85, 0), V(0.09, -0.85, 0)], h: [V(-0.2, 0.98, 0.0), V(0.2, 0.98, 0.0)], k: V(0, 0, 1) },
  tuck: { f: [V(-0.12, -0.22, 0.1), V(0.12, -0.22, 0.1)], h: [V(-0.17, 0.05, 0.42), V(0.17, 0.05, 0.42)], k: V(0, 0.6, 1) },
  stand: { f: [V(-0.14, -0.85, 0.02), V(0.14, -0.85, 0.02)], h: [V(-0.36, -0.5, 0.06), V(0.36, -0.5, 0.06)], k: V(0, 0, 1) },
  vee: { f: [V(-0.15, -0.85, 0.02), V(0.15, -0.85, 0.02)], h: [V(-0.5, 0.82, 0.08), V(0.5, 0.82, 0.08)], k: V(0, 0, 1) },
  back: { f: [V(-0.12, -0.82, 0.12), V(0.12, -0.82, 0.12)], h: [V(-0.55, 0.3, 0.0), V(0.55, 0.3, 0.0)], k: V(0, 0, 1) },
};
function blendPose(ws) {   // ws: [[poseName, weight], ...]
  const o = { f: [V(0, 0, 0), V(0, 0, 0)], h: [V(0, 0, 0), V(0, 0, 0)], k: V(0, 0, 0) }; let tw = 0;
  for (const [n, w] of ws) { if (w <= 0) continue; tw += w; const p = LP[n];
    for (const i of [0, 1]) { o.f[i].addScaledVector(p.f[i], w); o.h[i].addScaledVector(p.h[i], w); } o.k.addScaledVector(p.k, w); }
  for (const i of [0, 1]) { o.f[i].multiplyScalar(1 / tw); o.h[i].multiplyScalar(1 / tw); } o.k.multiplyScalar(1 / tw);
  return o;
}
const COFF = V(0, 0.22, 0);   // pelvis -> centre of mass (local)
function placeRider(h, C, phi, ws, face = 'smile') {
  const p = blendPose(ws), pel = C.clone().sub(rot(COFF, phi));
  h.pose({ pelvis: pel, feet: p.f.map(f => pel.clone().add(rot(f, phi))), hands: p.h.map(q => pel.clone().add(rot(q, phi))),
    lean: phi, headRot: [phi, 0], face, kneeHint: rot(p.k, phi), elbowHint: sg => rot(V(sg, -0.6, -0.2), phi) });
}

// carrier: bend b in [0,1]
function placeCarrier(b, holding) {
  const lean = 1.12 * b, pel = V(0, 0.95 + FLOOR - 0.1 - 0.12 * b, -0.08 * b);
  const up = V(0, Math.cos(lean), Math.sin(lean)), chest = pel.clone().addScaledVector(up, 0.5);
  const hBack = [V(-0.3, 0.98 + FLOOR - 0.1, -0.24), V(0.3, 0.98 + FLOOR - 0.1, -0.24)];
  const hKnee = [V(-0.2, 0.58 + FLOOR - 0.1, 0.32), V(0.2, 0.58 + FLOOR - 0.1, 0.32)];
  const k = holding ? 0 : 1;
  const hands = [0, 1].map(i => hBack[i].clone().lerp(hKnee[i], Math.max(k, b)));
  const j = CAR.pose({ pelvis: pel, feet: [V(-0.18, 0.1 + FLOOR - 0.1, 0.02), V(0.18, 0.1 + FLOOR - 0.1, 0.02)], hands, lean,
    face: b > 0.5 ? 'strain' : 'smile', headRot: [lean * 0.35, 0], kneeHint: V(0, 0, 1) });
  const n = V(0, Math.sin(lean), -Math.cos(lean));   // back normal
  return { pivot: chest.clone().addScaledVector(up, 0.06).addScaledVector(n, 0.16), chest, lean };
}

// ---------------- the flip: u in [0,1] -> rider centre, angle, poses ----------------
const KEY = [   // u, Cy, Cz, phi  (contact phase, carrier-supported)
  [0.0, 1.11 + FLOOR - 0.1 + 0.22, -0.3, 0.0],
  [0.15, 1.48, 0.06, 1.2],
  [0.3, 1.74, 0.45, 2.0],
  [0.45, 1.78, 0.78, 2.6],
];
function cr(p0, p1, p2, p3, t) { const t2 = t * t, t3 = t2 * t; return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3); }
const LAND = { tuck: [0.95 + FLOOR - 0.1 + 0.22, 1.2], str: [0.62, 1.42] };
const W0 = (TAU - 2.6) / 2.75;   // base spin per unit of airtime, chosen so the tucked flip ends exactly at 2*pi
const tuckAmt = s => ease(s / 0.16) * (1 - easeIO((s - 0.78) / 0.2));
function airPhi(s, tucked) {   // same angular momentum; tucked => ~3x faster rotation
  const n = 48; let a = 0; for (let j = 0; j < n; j++) { const q = (j + 0.5) / n * s; a += (tucked ? 1 + 2.2 * tuckAmt(q) : 1) * (s / n); }
  return 2.6 + W0 * a;
}
const AIRTOT = (() => { let a = 0; for (let j = 0; j < 200; j++) a += (1 + 2.2 * tuckAmt((j + 0.5) / 200)) / 200; return a; })();
function flip(u, tucked = true) {
  u = clamp(u);
  const b = u < 0.15 ? easeIO(u / 0.15) : (u < 0.5 ? 1 : 1 - 0.75 * easeIO((u - 0.5) / 0.5));
  const o = { b, holding: u < 0.02 };
  if (u <= 0.45) {
    let k = 0; while (k < KEY.length - 2 && u > KEY[k + 1][0]) k++;
    const t = (u - KEY[k][0]) / (KEY[k + 1][0] - KEY[k][0]);
    const g = j => KEY[clamp(j, 0, KEY.length - 1)];
    const v = c => cr(g(k - 1)[c], g(k)[c], g(k + 1)[c], g(k + 2)[c], t);
    o.C = V(0, v(1), v(2)); o.phi = v(3);
    const r1 = ease(u / 0.15);
    o.ws = [['ride', 1 - r1], ['dive', r1]]; o.air = false;
  } else {
    const s = (u - 0.45) / 0.55, L = tucked ? LAND.tuck : LAND.str;
    o.C = V(0, lerp(1.78, L[0], s) + 0.42 * 4 * s * (1 - s), lerp(0.78, L[1], s));
    o.phi = tucked ? 2.6 + (TAU - 2.6) * airPhiN(s) : airPhi(s, false);
    const tk = tucked ? tuckAmt(s) : 0, st = tucked ? easeIO((s - 0.86) / 0.14) : 0;
    o.ws = tucked ? [['dive', (1 - tk) * (1 - st)], ['tuck', tk], ['stand', st]] : [['straight', 1]];
    o.air = true; o.s = s; o.tk = tk;
  }
  return o;
}
function airPhiN(s) { return (airPhi(s, true) - 2.6) / (W0 * AIRTOT); }

// ---------------- markers ----------------
const xray = (c) => new THREE.MeshBasicMaterial({ color: c, depthTest: false, transparent: true });
const pivotM = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 14), xray(COL.yellow)); pivotM.renderOrder = 10; scene.add(pivotM);
const pivotR = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.014, 8, 40), xray(COL.yellow)); pivotR.renderOrder = 10; pivotR.rotation.y = Math.PI / 2; scene.add(pivotR);
const comM = new THREE.Mesh(new THREE.SphereGeometry(0.065, 20, 14), xray(COL.pink)); comM.renderOrder = 11; scene.add(comM);
const vline = capsule(0.012, xray(COL.yellow)); vline.renderOrder = 9; vline.castShadow = false; scene.add(vline);
const aG = makeArrow(COL.pink); aG.scale.set(1.3, 1, 1.3);
aG.children.forEach(c => { c.material.depthTest = false; c.renderOrder = 12; });
const spin = new THREE.Group(); scene.add(spin);
const spinIn = new THREE.Group(); spinIn.rotation.y = Math.PI / 2; spin.add(spinIn);
const SR = 0.66, SA = 1.55 * Math.PI;
const spinMat = glowMat(COL.cyan, 0.9);
spinIn.add(new THREE.Mesh(new THREE.TorusGeometry(SR, 0.035, 10, 80, SA), spinMat));
{ const tip = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.22, 20), spinMat); tip.position.set(SR * Math.cos(SA), SR * Math.sin(SA), 0);
  tip.quaternion.setFromUnitVectors(V(0, 1, 0), V(-Math.sin(SA), Math.cos(SA), 0)); spinIn.add(tip); }
const hideMarkers = () => { [pivotM, pivotR, comM, vline, aG, spin].forEach(o => o.visible = false); };

const HOOK = [7.0, -0.75, 0.06, 0, 2.0, 0.55];
const SIDE = (d, ty, tz = 0.45, az = -1.45, el = 0.06) => [d, az, el, 0, ty, tz];

export function renderAt(T) {
  let i = 0; for (let j = 0; j < S.length; j++) if (S[j] <= T) i = j;
  const t = T - S[i], L = (i + 1 < S.length ? S[i + 1] : TOTAL) - S[i];
  const pts = { scene: i };
  hideMarkers(); GH.setVisible(false); CAR.setVisible(true); RID.setVisible(true); stage.visible = true; park.visible = true;
  let m = 0, beat = 0, f, car;
  const show = (u, tucked = true, face) => {
    f = flip(u, tucked); car = placeCarrier(f.b, f.holding);
    placeRider(RID, f.C, f.phi, f.ws, face || (f.air ? 'wow' : 'smile'));
  };

  if (i === 0) {
    if (T < 1.6) {        // straight into the trick: mid-flip close-up, slow motion
      show(0.4 + 0.2 * (T / 1.6)); cam(...HOOK.map((q, j) => q + [0, 0.12 * T, 0, 0, 0.05 * T, 0][j])); m = 0.25; pts.flip = true;
    } else {              // cut: the start position, the piggyback
      const k = easeIO((T - 1.6) / (L - 1.6)); show(0); cam(...SIDE(lerp(8.6, 7.6, k), 1.15, 0.0, lerp(-0.9, -1.2, k), 0.08)); m = 0;
    }
  } else if (i === 1) {   // carrier bends forward: the shoulder becomes a pivot (push in)
    show(0.15 * easeIO((t - 0.25) / 1.8));
    const k = easeIO(t / L); cam(...SIDE(lerp(8.2, 5.6, k), lerp(1.1, 1.3, k), lerp(0.1, 0.35, k)));
    if (t > 1.6) { const kk = ease((t - 1.6) / 0.3); pivotM.visible = pivotR.visible = true; pivotM.position.copy(car.pivot); pivotR.position.copy(car.pivot); pivotM.scale.setScalar(kk * (1 + 0.15 * Math.sin(t * 9))); pivotR.scale.setScalar(kk * (1 + 0.5 * ((t * 1.5) % 1))); pts.pivot = project(car.pivot); }
    m = 0.15 + 0.4 * ease((t - 0.3) / 1.8);
  } else if (i === 2) {   // hips pass over the pivot -> gravity tips the rider into a spin (slow orbit)
    const u = 0.15 + 0.3 * easeIO((t - 0.2) / 2.9); show(u);
    pivotM.visible = pivotR.visible = true; pivotM.position.copy(car.pivot); pivotR.position.copy(car.pivot);
    vline.visible = true; bone(vline, car.pivot, car.pivot.clone().add(V(0, 0.55, 0)));
    comM.visible = true; comM.position.copy(f.C);
    aG.set(f.C, f.C.clone().add(V(0, -0.62, 0)));
    pts.com = project(f.C); pts.pivot = project(car.pivot); pts.g = project(f.C.clone().add(V(0, -0.62, 0)));
    pts.over = f.C.z > car.pivot.z;
    if (pts.over) { spin.visible = true; const ks = ease((f.C.z - car.pivot.z) / 0.25); spin.scale.setScalar(0.3 + 0.45 * ks); spin.position.copy(f.C); spin.rotation.x = f.phi - 2.2; }
    const k = easeIO(t / L); cam(...SIDE(lerp(7.0, 7.4, k), lerp(1.6, 1.8, k), 0.45, lerp(-1.45, -1.05, k), lerp(0.06, 0.12, k)));
    m = 0.4;
  } else if (i === 3) {   // in the air: no torque, spin locked in (pull back)
    const u = 0.45 + 0.27 * (t / L); show(u);
    spin.visible = true; spin.position.copy(f.C); spin.rotation.x = f.phi - 2.2; spin.scale.setScalar(1.0);
    comM.visible = true; comM.position.copy(f.C);
    pts.com = project(f.C); pts.spin = project(f.C.clone().add(V(0, SR + 0.1, 0)));
    const k = easeIO(t / L); cam(...SIDE(lerp(7.8, 9.0, k), lerp(1.8, 1.55, k), lerp(0.7, 0.6, k), lerp(-1.1, -1.5, k), 0.08));
    m = -0.25; beat = 0.3;
  } else if (i === 4) {   // isolated: same spin, stretched (slow) vs tucked (fast) — like a skater
    CAR.setVisible(false); RID.setVisible(false); GH.setVisible(true);
    const C = V(0, 1.55, 0.4), tT = 1.9;
    const tk = easeIO((t - tT) / 0.45);
    // angle = integral of w(t): w = w0 * (1 + 2.2 * tk)
    const w0 = 1.9; let a = 0; const n = 60; for (let j = 0; j < n; j++) { const q = (j + 0.5) / n * t; a += w0 * (1 + 2.2 * easeIO((q - tT) / 0.45)) * t / n; }
    const phi = 0.4 + a;
    placeRider(GH, C, phi, [['straight', 1 - tk], ['tuck', tk]], tk > 0.5 ? 'wow' : 'smile');
    spin.visible = true; spin.position.copy(C); spin.rotation.x = phi - 2.2; spin.scale.setScalar(lerp(1.15, 0.85, tk));
    comM.visible = true; comM.position.copy(C);
    pts.tuck = tk; pts.top = project(C.clone().add(V(0, 0.95, 0))); pts.bot = project(C.clone().add(V(0, -0.95, 0)));
    const k = easeIO(t / L); cam(...SIDE(lerp(7.6, 7.0, k), 1.5, 0.4, lerp(-1.6, -1.3, k), 0.05));
    m = tk > 0.5 ? 0.5 : -0.5;
  } else if (i === 5) {   // stretched attempt: under-rotates, lands on the back
    const tl = 2.25, u = 0.06 + 0.94 * clamp(t / tl);
    if (t < tl) { show(u, false); pts.land = false; }
    else {   // fall onto the back
      f = flip(1, false); car = placeCarrier(f.b, false);
      const k = easeIO((t - tl) / 0.35);
      const C = f.C.clone().lerp(V(0, FLOOR + 0.13, 1.5), k), phi = lerp(f.phi, 1.5 * Math.PI, k);
      placeRider(RID, C, phi, [['straight', 1 - k], ['back', k]], 'strain'); pts.land = true; pts.hit = project(V(0, FLOOR + 0.2, 1.4));
    }
    const k = easeIO(t / L); cam(...SIDE(lerp(9.6, 8.8, k), 1.08, 0.75, -1.42, 0.08));
    m = t > tl ? 0.8 : 0;
  } else {                // tucked attempt: sticks the landing -> back to the hook framing
    if (T < LOOP0) {
      const tl = 2.05, u = 0.06 + 0.94 * clamp(t / tl);
      show(u, true);
      if (t >= tl) { const k = easeIO((t - tl) / 0.3); placeRider(RID, f.C, f.phi, [['stand', 1 - k], ['vee', k]], 'smile'); pts.stick = true; pts.feet = project(V(0, FLOOR + 0.25, 1.2)); }
      const k = easeIO(t / (LOOP0 - S[6])); cam(...SIDE(lerp(9.4, 8.8, k), 1.1, 0.55, lerp(-1.42, -1.2, k), 0.08));
      m = t >= tl ? 0.5 : 0.1; beat = t >= tl ? 1 : 0;
    } else {
      show(0.4); cam(...HOOK); m = 0.25; pts.flip = true;
    }
  }
  mood(m); tick(T, beat);
  return pts;
}
