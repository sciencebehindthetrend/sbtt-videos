// TREND PHYSICS #31 — the "Christmas Hat Challenge" (Dec 2026: lie on your back on a mat, balance a Santa hat on your
// feet, swing your legs up and over and get the hat onto your head using only your feet; vidIQ outliers Dec 2026:
// @kennadmcfall 591K views = 526x median (Dec 12), @momandminicrew 146K = 48x (Dec 17), @xchucklesx 143K (Dec 15)).
// Signature: the Santa hat balanced on the feet, swung over and dropped onto the head ("Christmas Hat Challenge!").
// Physics: the legs (~1/3 of body weight) are a long lever pivoting at the hips. Torque from their weight = weight x
// horizontal distance from the hip to the legs' centre of mass: biggest near the floor, ~zero when the legs point
// straight up, and past vertical gravity pulls the feet over the head (now the abs brake). Bent knees = shorter lever.
// 2D layer: episodes/2026-12-25_christmas_hat_challenge.py
import { THREE, V, ease, easeIO, clamp, lerp, scene, mat, glowMat, makeHumanoid, makeArrow, COL,
  stage, park, mood, cam, project, tick } from '../kit.js';

const S = [0.0, 3.415, 7.662, 11.866, 16.966, 20.551, 25.033], TOTAL = 29.83;
export const LOOP0 = TOTAL - 0.9;
const D2R = Math.PI / 180;
const xray = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, depthTest: false, transparent: true, opacity: o });

// ---------------- set: Christmas tree + presents (behind the mat) + yoga mat ----------------
const xmas = new THREE.Group(); scene.add(xmas);
{
  const tx = -1.15, tz = -1.0;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.3, 8), mat('#6b4226')); trunk.position.set(tx, 0.15, tz); xmas.add(trunk);
  [[0.55, 0.75, 0.58], [0.44, 0.65, 1.0], [0.3, 0.55, 1.38]].forEach(([r, h, y]) => {
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), mat('#2fae7a', { flatShading: true, roughness: 0.8 }));
    c.position.set(tx, y, tz); c.castShadow = true; xmas.add(c);
  });
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), glowMat(COL.yellow, 1.2)); star.position.set(tx, 1.72, tz); xmas.add(star);
  const oc = [COL.pink, COL.cyan, COL.yellow, COL.orange, COL.purple];
  for (let k = 0; k < 16; k++) {
    const y = 0.38 + (k % 8) * 0.15, r = 0.5 - (y - 0.3) * 0.33, a = k * 2.4;
    const o = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), glowMat(oc[k % 5], 0.6));
    o.position.set(tx + Math.abs(Math.cos(a)) * r * 0.9 + 0.04, y, tz + Math.sin(a) * r); xmas.add(o);
  }
  [[-0.75, -0.45, '#ff4d8d', 0.22], [-0.85, 0.05, '#3ddcff', 0.18], [-0.7, -1.45, '#ffd23f', 0.2]].forEach(([x, z, c, s]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), mat(c)); b.position.set(x, 0.08 + s / 2, z); b.castShadow = true; xmas.add(b);
    const rb = new THREE.Mesh(new THREE.BoxGeometry(s + 0.01, s + 0.01, 0.03), mat(c === '#ffd23f' ? '#e0213a' : '#ffd23f')); rb.position.copy(b.position); xmas.add(rb);
  });
}
const FLOOR = 0.105;
const yoga = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.025, 2.0), mat('#25c2b0', { roughness: 0.85 }));
yoga.position.set(0, 0.08 + 0.0125, -0.05); yoga.receiveShadow = true; scene.add(yoga);

// ---------------- the player (lying on the back, head toward -z, legs toward +z) ----------------
const legsM = mat('#3946a8');
const P = makeHumanoid({ top: mat('#e0213a'), bottom: legsM });
const HIP0 = V(0, FLOOR + 0.16, 0);
const LEG = 0.855;                                  // straight leg length (thigh + shin)

// ---------------- Santa hat ----------------
const hat = new THREE.Group(); scene.add(hat);
{
  const red = mat('#e0213a', { roughness: 0.7 }), fur = mat('#ffffff', { roughness: 0.95 });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 24), red); cone.position.y = 0.16; cone.castShadow = true; hat.add(cone);
  const brim = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.035, 12, 32), fur); brim.rotation.x = Math.PI / 2; brim.position.y = 0.03; brim.castShadow = true; hat.add(brim);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), fur); pom.position.y = 0.31; pom.castShadow = true; hat.add(pom);
}
const UPV = V(0, 1, 0);
function placeHat(base, axis) { hat.visible = true; hat.position.copy(base); hat.quaternion.setFromUnitVectors(UPV, axis.clone().normalize()); }

// ---------------- physics overlays ----------------
const pivot = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.014, 10, 40), xray(COL.yellow, 0.95)); pivot.rotation.y = Math.PI / 2; pivot.renderOrder = 12; scene.add(pivot);
const pivotDot = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), xray(COL.yellow)); pivotDot.renderOrder = 12; scene.add(pivotDot);
const com = new THREE.Mesh(new THREE.SphereGeometry(0.05, 20, 16), xray(COL.orange)); com.renderOrder = 13; scene.add(com);
const gArrow = makeArrow(COL.pink); gArrow.children.forEach(c => { c.material = xray(COL.pink); c.renderOrder = 13; });
const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1, 10), xray(COL.yellow)); lever.renderOrder = 12; scene.add(lever);
const drop = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 8), xray('#ffffff', 0.6)); drop.renderOrder = 12; scene.add(drop);
const UP = V(0, 1, 0);
function rod(m, a, b) {
  const d = new THREE.Vector3().subVectors(b, a), L = d.length();
  if (L < 0.01) { m.visible = false; return; }
  m.visible = true; m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UP, d.clone().normalize()); m.scale.set(1, L, 1);
}
function hideOverlays() { [pivot, pivotDot, com, gArrow, lever, drop].forEach(o => o.visible = false); }

// pose the player: th = leg angle from the floor (deg, 0 = flat toward +z, 90 = straight up, >90 = over the head)
// bend = 0 straight .. 1 knees bent (shorter lever)
function body(th, { bend = 0, face = 'smile', look = 0.35, legGlow = 0 } = {}) {
  const k = clamp((th - 90) / 60);                 // past vertical: hips roll up off the mat
  const hip = HIP0.clone().add(V(0, 0.1 * k, -0.08 * k));
  const chestZ = -0.5;
  const up = V(0, (FLOOR + 0.16) - hip.y, chestZ - hip.z).normalize();
  const lean = Math.atan2(up.z, up.y);
  const a = th * D2R, d = V(0, Math.sin(a), Math.cos(a));
  const L = lerp(LEG, 0.5, bend);
  const fc = hip.clone().addScaledVector(d, L);
  const hint = V(0, Math.cos(a), -Math.sin(a)).multiplyScalar(bend > 0 ? 1 : 0.2).add(d.clone().multiplyScalar(-0.05));
  const j = P.pose({ pelvis: hip, feet: [fc.clone().add(V(-0.09, 0, 0)), fc.clone().add(V(0.09, 0, 0))],
    hands: [V(-0.3, FLOOR + 0.05, -0.12 - 0.08 * k), V(0.3, FLOOR + 0.05, -0.12 - 0.08 * k)],
    lean, face, headRot: [-Math.PI / 2 + look, 0], kneeHint: hint, elbowHint: sg => V(sg, 0.4, 0) });
  legsM.emissive.set(COL.orange); legsM.emissiveIntensity = legGlow;
  // legs' centre of mass ~40 % of the leg from the hip (straight); closer when the knees are bent
  const kn = hip.clone().addScaledVector(d, 0.0);
  const comP = bend > 0 ? hip.clone().addScaledVector(d, 0.2).add(V(0, Math.cos(a) * 0.12 * bend, -Math.sin(a) * 0.12 * bend))
                        : hip.clone().addScaledVector(d, 0.37);
  const crown = j.head.clone().add(V(0, 0.02, -0.13));        // top of the head (head points toward -z)
  return { hip, d, fc, comP, crown, head: j.head, kn };
}
function hatOnFeet(b) { placeHat(b.fc.clone().addScaledVector(b.d, 0.07).add(V(0, 0.0, 0.03)), b.d); }
function overlays(b, { arrowK = 1, show = true } = {}) {
  if (!show) return;
  pivot.visible = pivotDot.visible = true; pivot.position.copy(b.hip); pivotDot.position.copy(b.hip);
  com.visible = true; com.position.copy(b.comP);
  gArrow.set(b.comP, b.comP.clone().add(V(0, -0.42 * arrowK, 0)));
  const foot = V(b.comP.x, b.hip.y, b.comP.z);
  rod(lever, b.hip, foot); rod(drop, foot, b.comP);
}

// cameras
const HOOKT = () => V(0, 1.22, 0.3);
function hookCam(k) { const t = HOOKT(); cam(lerp(2.9, 2.6, k), lerp(0.75, 0.9, k), lerp(0.16, 0.22, k), t.x, t.y, t.z); }
const WIDE = (d, az, el, ty = 0.55, tz = -0.05) => cam(d, az, el, 0, ty, tz);

export function renderAt(T) {
  let i = 0; for (let j = 0; j < S.length; j++) if (S[j] <= T) i = j;
  const t = T - S[i], L = (i + 1 < S.length ? S[i + 1] : TOTAL) - S[i];
  const pts = { scene: i };
  hideOverlays(); stage.visible = true; park.visible = true; xmas.visible = true; hat.visible = false;
  let m = 0, beat = 0;
  const wob = (s = 1) => s * 4 * Math.sin(T * 5.3) + s * 2 * Math.sin(T * 8.1);

  if (i === 0 || T >= LOOP0) {               // hook: close-up on the hat balanced on the raised feet
    const tt = T >= LOOP0 ? 0 : T;
    if (T >= LOOP0 || T < 1.9) {
      const b = body(72 + wob(), { face: 'strain', look: 0.55 });
      hatOnFeet(b); hookCam(T >= LOOP0 ? 0 : tt / 1.9); m = 0.2;
      pts.hat = project(hat.position.clone().add(V(0, 0.2, 0)));
    } else {                                 // pull back: the whole challenge on the mat
      const k = easeIO((T - 1.9) / (L - 1.9));
      const b = body(72 + wob(), { face: 'strain', look: 0.5 });
      hatOnFeet(b); WIDE(lerp(3.6, 5.6, k), lerp(0.95, 1.05, k), lerp(0.2, 0.32, k), lerp(0.9, 0.5, k), lerp(0.25, -0.1, k)); m = 0.1;
    }
  } else if (i === 1) {                      // the challenge: hat on the toes -> swing up and over -> drop on the head
    const tLand = 3.2;
    let th;
    if (t < 0.5) th = 12; else th = lerp(12, 150, easeIO((t - 0.5) / 2.2));
    const b = body(th, { face: t > 2.4 ? 'wow' : 'strain', look: 0.4 });
    if (t < 2.75) hatOnFeet(b);
    else if (t < tLand) {                    // the hat drops from the feet onto the head
      const q = (t - 2.75) / (tLand - 2.75);
      const p0 = b.fc.clone().addScaledVector(b.d, 0.07), p1 = b.crown;
      const p = p0.clone().lerp(p1, q * q); placeHat(p, b.d.clone().lerp(V(0, 0, -1), q));
    } else { placeHat(b.crown, V(0, 0.15, -1)); pts.landed = t - tLand; }
    pts.hat = project(hat.position.clone());
    const k = easeIO(t / L); WIDE(lerp(6.0, 5.4, k), lerp(1.2, 0.95, k), lerp(0.28, 0.36, k), 0.5, lerp(0.35, -0.4, k));
    m = pts.landed !== undefined ? 0.7 : 0.1; beat = pts.landed !== undefined ? 1 : 0;
  } else if (i === 2) {                      // legs = 1/3 of your weight on a long lever; pivot = hips
    const b = body(14, { face: 'smile', look: 0.35, legGlow: 0.08 + 0.1 * Math.sin(t * 6) ** 2 });
    hatOnFeet(b);
    overlays(b, { arrowK: ease((t - 1.0) / 0.5), show: t > 0.6 });
    if (t <= 0.6) { pivot.visible = pivotDot.visible = false; }
    pts.legs = project(b.hip.clone().addScaledVector(b.d, 0.55));
    pts.pivot = project(b.hip); pts.com = project(b.comP);
    const k = easeIO(t / L); WIDE(lerp(4.8, 4.4, k), lerp(1.7, 1.5, k), 0.18, 0.42, 0.42);
    m = 0.2;
  } else if (i === 3) {                      // near the floor: far from the pivot -> maximum torque
    const th = lerp(4, 24, easeIO(t / L)) + 1.5 * Math.sin(T * 22) * ease(t / 1.5);
    const b = body(th, { face: 'strain', look: 0.4 });
    hatOnFeet(b); overlays(b);
    pts.pivot = project(b.hip); pts.com = project(b.comP);
    pts.lever = project(V(0, b.hip.y, (b.hip.z + b.comP.z) / 2));
    pts.torque = Math.cos(th * D2R);
    const k = easeIO(t / L); WIDE(lerp(4.6, 4.2, k), lerp(1.45, 1.3, k), lerp(0.12, 0.2, k), 0.45, 0.4);
    m = 0.9; beat = 0.5 + 0.5 * Math.sin(t * 10) ** 2;
  } else if (i === 4) {                      // straight up: the weight is right above the pivot -> torque ~ zero
    const th = lerp(24, 90, easeIO(t / 1.8));
    const b = body(th, { face: t > 1.8 ? 'smile' : 'strain', look: 0.45 });
    hatOnFeet(b); overlays(b);
    pts.pivot = project(b.hip); pts.com = project(b.comP);
    pts.torque = Math.cos(th * D2R); pts.vertical = t > 1.8;
    const k = easeIO(t / L); WIDE(lerp(4.3, 4.7, k), lerp(1.3, 0.9, k), lerp(0.2, 0.3, k), 0.7, 0.0);
    m = lerp(0.6, -0.7, clamp(t / 1.8)); beat = 0.2;
  } else if (i === 5) {                      // past vertical: gravity pulls the feet over the head -> brake, drop the hat
    const tRel = 3.05, tLand = 3.5;
    const th = lerp(90, 148, easeIO(t / 2.7));
    const b = body(th, { face: t > tRel ? 'wow' : 'strain', look: 0.45 });
    if (t < tRel) { hatOnFeet(b); overlays(b, { show: t < 2.8 }); }
    else if (t < tLand) {
      const q = (t - tRel) / (tLand - tRel);
      const p0 = b.fc.clone().addScaledVector(b.d, 0.07), p1 = b.crown;
      placeHat(p0.clone().lerp(p1, q * q), b.d.clone().lerp(V(0, 0, -1), q));
    } else { placeHat(b.crown, V(0, 0.15, -1)); pts.landed = t - tLand; }
    pts.pivot = project(b.hip); pts.com = project(b.comP); pts.hat = project(hat.position.clone());
    pts.torque = Math.cos(th * D2R); pts.brake = t > 1.2 && t < tRel;
    const k = easeIO(t / L); WIDE(lerp(5.6, 4.8, k), lerp(0.9, 1.2, k), lerp(0.3, 0.26, k), lerp(0.72, 0.5, k), lerp(-0.15, -0.5, k));
    m = pts.landed !== undefined ? 0.7 : 0.3; beat = pts.landed !== undefined ? 1 : 0;
  } else {                                   // bent knees: shorter lever -> easier ... can you do it straight?
    const tS = 2.2;
    if (t < tS) {
      const b = body(22, { bend: ease(t / 0.6), face: 'smile', look: 0.4 });
      hatOnFeet(b); overlays(b, { show: t > 0.5 });
      pts.pivot = project(b.hip); pts.com = project(b.comP);
      WIDE(lerp(4.6, 4.3, t / tS), 1.4, 0.16, 0.45, 0.3); m = -0.4; pts.bent = true;
    } else {
      const k = easeIO((t - tS) / (LOOP0 - S[6] - tS));
      const b = body(lerp(22, 72, k) + wob(k), { bend: 1 - ease((t - tS) / 0.6), face: 'strain', look: lerp(0.4, 0.55, k) });
      hatOnFeet(b);
      const tg = HOOKT();
      cam(lerp(5.0, 2.9, k), lerp(1.25, 0.75, k), lerp(0.2, 0.16, k), 0, lerp(0.6, tg.y, k), lerp(0.45, tg.z, k));
      m = 0.3; beat = 0.3;
    }
  }
  mood(m); tick(T, beat);
  return pts;
}
