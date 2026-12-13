// TREND PHYSICS #19 — Bicep Heart trend (flex the bicep, close a heart with the other hand): how hard is the bicep pulling?
// The forearm is a lever with the elbow as pivot. The biceps attaches a few cm from the elbow, the hand is ~7x farther,
// so holding 1 kg needs ~7 kg of bicep pull. The trade: the hand moves ~7x farther/faster than the muscle shortens.
// The bulge: muscle keeps (almost) constant volume, so shorter = thicker.
// Structure copied from the reference episode (S -> scene index -> state -> camera -> anchors).
import { THREE, V, ease, easeIO, clamp, lerp, scene, mat, glowMat, bone, capsule, makeHumanoid, makeArrow, COL, M,
  stage, park, mood, cam, project, tick } from '../kit.js';

const S = [0.0, 5.101, 8.387, 13.445, 17.585, 22.834], TOTAL = 28.741;   // scene starts = narration line starts
const LX = 9.0;                         // x of the "x-ray arm" set
const HEART_T = 0.9;                    // heart pops in the hook

// ---------------- the gym-tank character ----------------
const tank = mat('#2b2b46', { roughness: 0.6 }), shorts = mat('#ff4d8d', { roughness: 0.6 });
const A = makeHumanoid({ top: tank, bottom: shorts });
// bare arms (children 7..10 = upper L/R, fore L/R)
for (const j of [7, 8, 9, 10]) A.g.children[j].material = M.skin;
const bulge = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), M.skin); bulge.castShadow = true; A.g.add(bulge);
// the heart (signature)
function heartGeo(s) {
  const sh = new THREE.Shape();
  sh.moveTo(0, -1.0 * s);
  sh.bezierCurveTo(-0.15 * s, -0.75 * s, -1.0 * s, -0.35 * s, -1.0 * s, 0.25 * s);
  sh.bezierCurveTo(-1.0 * s, 0.8 * s, -0.25 * s, 0.95 * s, 0, 0.45 * s);
  sh.bezierCurveTo(0.25 * s, 0.95 * s, 1.0 * s, 0.8 * s, 1.0 * s, 0.25 * s);
  sh.bezierCurveTo(1.0 * s, -0.35 * s, 0.15 * s, -0.75 * s, 0, -1.0 * s);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.03 * s * 10, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3 });
  g.center(); return g;
}
const heartM = glowMat(COL.pink, 0.9);
const heart = new THREE.Mesh(heartGeo(0.1), heartM); heart.castShadow = true; scene.add(heart);

// flex pose: k = flex amount 0..1, heartK = heart pop 0..1
function flexPose(T, k, face = 'smile') {
  const pel = V(0, 0.92, 0), chestY = pel.y + 0.5;
  const shR = V(0.25, chestY + 0.04, 0), shL = V(-0.25, chestY + 0.04, 0);
  // right arm: from relaxed (hand by the hip) to flexed (elbow out, forearm up, fist curled toward the bicep)
  const relaxed = V(0.33, 0.95, 0.05), flexed = V(0.43, chestY + 0.2, 0.02);
  const hR = relaxed.clone().lerp(flexed, k);
  // left hand: C-shape across the chest, closing the heart against the bicep
  const hL = V(-0.3, 1.02, 0.12).lerp(V(0.2, chestY - 0.02, 0.17), k);
  const breathe = 0.01 * Math.sin(T * 2.2);
  A.pose({ pelvis: pel.clone().add(V(0, breathe, 0)), feet: [V(-0.15, 0.07, 0.03), V(0.15, 0.07, 0.03)], hands: [hL, hR],
    face, headRot: [0.05, 0.45 * k], kneeHint: V(0, 0, 1),
    elbowHint: sg => sg > 0 ? V(1, -lerp(2, 0.4, k), lerp(0.3, -0.2, k)) : V(-0.6, -1, 0.9) });
  // bicep bulge on the upper right arm (top side)
  const el = A.g.children[8].position.clone(); // upper-arm centre
  const up = shR.clone().add(V(0, breathe, 0));
  const mid = up.clone().lerp(el, 0.0);
  const bs = 0.055 + 0.045 * k;
  bulge.position.copy(el).add(V(0, 0.035 * k + 0.01, 0.02)); bulge.scale.set(bs * 1.5, bs, bs);
  bulge.visible = A.g.visible;
  return { pel, shR, hR, hL, chestY, bicep: bulge.position.clone() };
}

// ---------------- the x-ray arm set (side view, x-y plane) ----------------
const plat = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.18, 0.06, 48), mat('#8f6cd6', { roughness: 0.5 }));
plat.position.set(LX + 0.3, 0.03, 0); plat.receiveShadow = true; scene.add(plat);
const platRing = new THREE.Mesh(new THREE.TorusGeometry(1.14, 0.02, 8, 80), glowMat('#ffd23f', 1.2));
platRing.rotation.x = Math.PI / 2; platRing.position.set(LX + 0.3, 0.065, 0); scene.add(platRing);
const xray = new THREE.Group(); scene.add(xray);
const skinX = new THREE.MeshStandardMaterial({ color: '#f6c29b', roughness: 0.5, transparent: true, opacity: 0.38, depthWrite: false });
const boneM = mat('#f4efe2', { roughness: 0.4 });
const muscleM = mat('#e0475a', { roughness: 0.45, emissive: '#ff2040', emissiveIntensity: 0.15 });
const SH = V(LX, 1.95, 0), EL = V(LX, 1.15, 0);          // shoulder, elbow (upper arm 0.8)
const FORE = 0.77, INS = 0.11;                            // elbow->hand, elbow->insertion (ratio 7)
const shoulderBall = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), skinX); shoulderBall.position.copy(SH); xray.add(shoulderBall);
const upperSkin = capsule(0.13, skinX); upperSkin.castShadow = false; xray.add(upperSkin); bone(upperSkin, SH, EL);
const humerus = capsule(0.035, boneM); xray.add(humerus); bone(humerus, SH.clone().add(V(-0.02, -0.04, 0)), EL.clone().add(V(-0.02, 0.03, 0)));
const foreSkin = capsule(0.105, skinX); foreSkin.castShadow = false; xray.add(foreSkin);
const radius = capsule(0.028, boneM); xray.add(radius);
const fist = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 16), skinX); xray.add(fist);
const pivot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 16), glowMat(COL.cyan, 1.0)); pivot.position.copy(EL).add(V(0, 0, 0.06)); xray.add(pivot);
const pivotRing = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 8, 40), glowMat(COL.cyan, 1.4)); pivotRing.position.copy(pivot.position); xray.add(pivotRing);
const muscle = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), muscleM); muscle.castShadow = true; xray.add(muscle);
const tendonM = glowMat(COL.yellow, 0.5);
const tendon = capsule(0.012, tendonM); xray.add(tendon);
const tendonTop = capsule(0.012, tendonM); xray.add(tendonTop);
const insDot = new THREE.Mesh(new THREE.SphereGeometry(0.028, 16, 12), glowMat(COL.yellow, 1.2)); xray.add(insDot);
// dumbbell (1 kg)
const db = new THREE.Group(); xray.add(db);
{
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.36, 12), mat('#c9c9d9', { metalness: 0.8, roughness: 0.25 }));
  bar.rotation.x = Math.PI / 2; db.add(bar);
  for (const z of [-0.14, 0.14]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 24), mat('#3a3a5a', { roughness: 0.4 }));
    p.rotation.x = Math.PI / 2; p.position.z = z; p.castShadow = true; db.add(p);
  }
}
// distance bars (under the forearm)
const barShort = capsule(0.016, glowMat(COL.cyan, 1.2)); xray.add(barShort);
const barLong = capsule(0.016, glowMat(COL.yellow, 1.2)); xray.add(barLong);
// motion arcs (scene 4): insertion arc (small) and hand arc (big)
const TH0 = -0.05, TH1 = 1.25;
function arcTube(r, col, rad) {
  const pts = []; for (let i = 0; i <= 60; i++) { const a = TH0 + (TH1 - TH0) * i / 60; pts.push(V(EL.x + r * Math.cos(a), EL.y + r * Math.sin(a), 0.14)); }
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, rad, 8, false);
  const m = new THREE.Mesh(g, glowMat(col, 1.3)); xray.add(m); m.userData.n = g.index.count; return m;
}
const arcS = arcTube(INS, COL.cyan, 0.014), arcL = arcTube(FORE, COL.yellow, 0.02);
const arrW = makeArrow(COL.pink), arrB = makeArrow(COL.orange);

const L0 = SH.clone().add(V(0.07, -0.12, 0)).distanceTo(EL.clone().add(V(INS, 0, 0)));
// place the arm with forearm angle th (0 = horizontal, toward +x); returns key points
function placeArm(th, glow = 0) {
  const d = V(Math.cos(th), Math.sin(th), 0);
  const H = EL.clone().addScaledVector(d, FORE), I = EL.clone().addScaledVector(d, INS);
  bone(foreSkin, EL, H.clone().addScaledVector(d, -0.05)); bone(radius, EL.clone().addScaledVector(d, 0.02), H.clone().addScaledVector(d, -0.06));
  fist.position.copy(H);
  db.position.copy(H);
  insDot.position.copy(I).add(V(0, 0, 0.04));
  // biceps: belly between origin O (near the shoulder) and the insertion I; volume kept constant
  const O = SH.clone().add(V(0.07, -0.12, 0));
  const Ltot = O.distanceTo(I), Lm = Ltot - 0.2;
  const len = (Lm - 0.32) * 0.5, r = 0.075 * Math.sqrt((L0 - 0.52) / (Lm - 0.32));      // r^2 * len = const (belly)
  const a = O.clone().lerp(I, 0.1), b = I.clone().lerp(O, 0.12);
  const c = a.clone().lerp(b, 0.5);
  const dir = new THREE.Vector3().subVectors(b, a).normalize();
  const n = V(-dir.y, dir.x, 0);           // push the belly in front of the bone
  if (n.x < 0) n.multiplyScalar(-1);
  muscle.position.copy(c).addScaledVector(n, 0.06 + 0.4 * (r - 0.075));
  muscle.quaternion.setFromUnitVectors(V(0, 1, 0), dir);
  muscle.scale.set(r * 1.05, len + 0.07, r);
  bone(tendon, muscle.position.clone().addScaledVector(dir, len * 0.85), I);
  bone(tendonTop, O, muscle.position.clone().addScaledVector(dir, -len * 0.85));
  muscleM.emissiveIntensity = 0.15 + 0.9 * glow;
  return { H, I, O, d, r, belly: muscle.position.clone() };
}

// ---------------- per-frame ----------------
export function renderAt(T) {
  let i = 0; for (let j = 0; j < S.length; j++) if (S[j] <= T) i = j;
  const t = T - S[i], L = (i + 1 < S.length ? S[i + 1] : TOTAL) - S[i];
  const pts = {};
  let m = 0;
  [arrW, arrB].forEach(a => a.visible = false);
  barShort.visible = barLong.visible = false; arcS.visible = arcL.visible = false; db.visible = false;

  // which set: character (hook + finale) or x-ray arm
  const finale = i === 5 && t >= 2.5;
  const charSet = i === 0 || finale;
  A.setVisible(charSet); heart.visible = false;
  stage.visible = charSet; park.visible = charSet; plat.visible = platRing.visible = xray.visible = !charSet;

  // ---------- character ----------
  let fk = 0, hk = 0;
  if (i === 0) { fk = 0.45 + 0.55 * ease(t / 0.6); hk = clamp((t - HEART_T) / 0.25); }
  else if (finale) { const u = t - 2.5; fk = u < 0.2 ? 0.0 : ease((u - 0.2) / 0.45); hk = clamp((u - 0.75) / 0.25); }
  const fp = flexPose(T, fk, i === 0 && t > 3.2 ? 'strain' : 'smile');
  if (charSet && hk > 0) {
    heart.visible = true;
    const s = hk < 1 ? 0.3 + 0.9 * ease(hk) + 0.15 * Math.sin(hk * 9) : 1 + 0.06 * Math.sin(T * 7);
    heart.position.copy(V(0.33, fp.chestY + 0.12, 0.12)); heart.scale.setScalar(0.75 * s);
    heart.rotation.set(0, 0.25 + 0.15 * Math.sin(T * 1.5), Math.PI);
    heart.rotation.z = 0;
    heartM.emissiveIntensity = 0.7 + 0.5 * Math.max(0, Math.sin(T * 6));
  }
  if (charSet) { pts.bicep = project(fp.bicep); pts.heart = project(V(0.33, fp.chestY + 0.12, 0.12)); pts.head = project(V(0, 2.0, 0)); }

  // ---------- x-ray arm ----------
  let th = 0.0, glow = 0;
  if (i === 1) th = 0.0 + 0.08 * Math.sin(t * 2.0);
  else if (i === 2 || i === 3) th = 0.0;
  else if (i === 4) {
    // curl up and back down, slowly enough to see the two arcs
    th = t < 0.6 ? TH0 : (t < 3.0 ? lerp(TH0, TH1, easeIO((t - 0.6) / 2.4)) : lerp(TH1, 0.3, easeIO((t - 3.0) / (L - 3.0))));
  } else if (i === 5) th = lerp(0.0, 1.35, easeIO(clamp(t / 1.6)));
  if (i === 3) glow = ease((t - 0.6) / 0.6);
  if (i === 5) glow = clamp(t / 1.6);
  const arm = placeArm(th, glow);
  db.visible = !charSet && i !== 1;

  if (!charSet) {
    pts.pivot = project(pivot.position);
    pts.forearm = project(EL.clone().addScaledVector(arm.d, 0.45).add(V(0, 0.12, 0)));
    pts.ins = project(arm.I);
    pts.hand = project(arm.H);
    pts.belly = project(arm.belly);
    pts.r = arm.r;
    pivotRing.scale.setScalar(1 + 0.25 * Math.max(0, Math.sin(T * 6)) * (i === 1 ? 1 : 0.3));
  }
  if (i === 2) {
    const k1 = ease((t - 0.5) / 0.5), k2 = ease((t - 1.9) / 1.2);
    const off = V(0, -0.15, 0.12);
    if (k1 > 0) { barShort.visible = true; bone(barShort, EL.clone().add(off), EL.clone().add(off).add(V(INS * k1, 0, 0))); }
    if (k2 > 0) { barLong.visible = true; bone(barLong, EL.clone().add(off).add(V(0, -0.08, 0)), EL.clone().add(off).add(V(FORE * k2, -0.08, 0))); }
    pts.k1 = k1; pts.k2 = k2;
    pts.barS = project(EL.clone().add(off).add(V(INS / 2, 0, 0)));
    pts.barL = project(EL.clone().add(off).add(V(FORE * k2, -0.08, 0)));
  }
  if (i === 3) {
    const kw = ease((t - 0.3) / 0.4), kb = ease((t - 1.3) / 0.9);
    if (kw > 0) arrW.set(arm.H.clone().add(V(0, -0.1, 0.18)), arm.H.clone().add(V(0, -0.1 - 0.12 * kw, 0.18)));
    if (kb > 0) arrB.set(arm.I.clone().add(V(0, 0.0, 0.2)), arm.I.clone().add(V(0, 0.84 * kb, 0.2)));
    pts.kw = kw; pts.kb = kb;
    pts.wTip = project(arm.H.clone().add(V(0, -0.3, 0.18)));
    pts.bTip = project(arm.I.clone().add(V(0, 0.0 + 1.12 * kb, 0.2)));
  }
  if (i === 4) {
    const f = clamp((th - TH0) / (TH1 - TH0));
    const reveal = t < 3.0 ? f : 1;
    for (const a of [arcS, arcL]) { a.visible = reveal > 0.01; a.geometry.setDrawRange(0, Math.floor(a.userData.n * reveal / 6) * 6); }
    pts.f = f;
  }

  // ---------- mood ----------
  if (i === 0) m = 0.2; else if (i === 1) m = 0; else if (i === 2) m = 0.1; else if (i === 3) m = 0.3 + 0.6 * glow; else if (i === 4) m = -0.6; else m = finale ? 0.35 : 0.5;
  mood(m);
  tick(T, Math.max(0, Math.cos(Math.PI * 2 * T / 0.5)) ** 4);

  // ---------- camera ----------
  const hook = [3.1, 0.3, 0.05, 0.15, 1.45];
  let c;
  if (i === 0) {
    if (t < 2.4) c = [lerp(3.1, 2.8, easeIO(t / 2.4)), lerp(0.3, 0.15, t / 2.4), 0.05, 0.15, lerp(1.45, 1.47, t / 2.4)];
    else { const k = easeIO((t - 2.4) / (L - 2.4)); c = [lerp(2.8, 2.6, k), lerp(0.15, 0.85, k), lerp(0.05, 0.1, k), lerp(0.15, 0.3, k), lerp(1.47, 1.5, k)]; }
  } else if (i === 1) { const k = easeIO(t / L); c = [lerp(6.0, 6.5, k), lerp(0.55, 0.2, k), lerp(0.1, 0.05, k), LX + 0.35, 1.42]; }
  else if (i === 2) { const k = easeIO(clamp((t - 0.3) / 3.5)); c = [lerp(6.5, 6.0, k), lerp(0.2, -0.1, k), 0.04, LX + 0.35, lerp(1.42, 1.38, k)]; }
  else if (i === 3) { const k = easeIO(clamp(t / L)); c = [lerp(6.4, 6.9, k), lerp(-0.25, 0.25, k), lerp(0.05, 0.12, k), LX + 0.35, lerp(1.3, 1.32, k)]; }
  else if (i === 4) { const k = easeIO(clamp(t / L)); c = [lerp(6.2, 6.7, k), lerp(0.3, -0.15, k), 0.06, LX + 0.3, 1.5]; }
  else if (!finale) { const k = easeIO(clamp(t / 2.5)); c = [lerp(5.4, 4.6, k), lerp(-0.2, 0.15, k), 0.05, LX + 0.12, 1.6]; }
  else {
    const u = t - 2.5, Lf = L - 2.5;
    c = [3.5, -0.25, 0.06, 0.15, 1.45];
    if (u < Lf - 0.9) { const k = easeIO(u / (Lf - 0.9)); c = [lerp(3.5, 3.2, k), lerp(-0.25, 0.1, k), 0.06, 0.15, 1.45]; }
    else { const k = easeIO((u - (Lf - 0.9)) / 0.8); c = [lerp(3.2, hook[0], k), lerp(0.1, hook[1], k), lerp(0.06, hook[2], k), lerp(0.15, hook[3], k), lerp(1.45, hook[4], k)]; }
  }
  cam(...c);

  // anchors again after the camera move
  if (charSet) { pts.bicep = project(fp.bicep); pts.heart = project(V(0.33, fp.chestY + 0.12, 0.12)); pts.head = project(V(0, 2.0, 0)); pts.hk = hk; }
  else {
    pts.pivot = project(pivot.position);
    pts.forearm = project(EL.clone().addScaledVector(arm.d, 0.45).add(V(0, 0.12, 0)));
    pts.ins = project(arm.I); pts.hand = project(arm.H); pts.belly = project(arm.belly);
    if (i === 2) { const off = V(0, -0.15, 0.12); pts.barS = project(EL.clone().add(off).add(V(INS / 2, 0, 0))); pts.barL = project(EL.clone().add(off).add(V(FORE * (pts.k2 || 0), -0.08, 0))); }
    if (i === 3) { pts.wTip = project(arm.H.clone().add(V(0, -0.3, 0.18))); pts.bTip = project(arm.I.clone().add(V(0, 0.84 * (pts.kb || 0), 0.2))); pts.wMid = project(arm.H.clone().add(V(0, -0.16, 0.18))); }
    if (i === 4) { pts.arcS = project(EL.clone().add(V(INS * Math.cos(0.6), INS * Math.sin(0.6), 0.14))); pts.arcL = project(EL.clone().add(V(FORE * Math.cos(0.6), FORE * Math.sin(0.6), 0.14))); }
  }
  pts.charSet = charSet;
  return pts;
}
