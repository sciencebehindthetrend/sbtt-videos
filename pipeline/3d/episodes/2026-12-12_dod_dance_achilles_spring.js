// TREND PHYSICS #18 — D.O.D. dance ("I ain't never ran"): why the springy bounce is so cheap.
// The Achilles tendon works like a spring: landing on the toes stretches it, push-off lets it recoil and
// return most (~90 %) of the stored energy while the calf mostly holds steady. Kangaroos hop on the same trick.
// Structure copied from the reference episode (S -> scene index -> state -> camera -> anchors).
import { THREE, V, ease, easeIO, clamp, lerp, scene, mat, glowMat, bone, capsule, makeHumanoid, makeArrow, COL, M,
  stage, park, mood, cam, project, tick } from '../kit.js';

const S = [0.0, 5.613, 8.686, 11.674, 16.305, 21.127], TOTAL = 25.946;   // scene starts = narration line starts
const BEAT = 0.5;                       // dance beat (s)
const LX = 9.0;                         // x of the "x-ray leg" set
const KX = LX + 2.7;                    // x of the kangaroo

// ---------------- dancers (matching Christmas pyjamas) ----------------
const red = mat('#d8283c', { roughness: 0.6 }), green = mat('#1f8a52', { roughness: 0.6 });
const A = makeHumanoid({ top: red, bottom: green });
const B = makeHumanoid({ top: green, bottom: red, hairMat: mat('#c47a3a', { roughness: 0.8 }) });
for (const h of [A, B]) {   // little Santa hats
  const r = h.P.headR;
  const hat = new THREE.Mesh(new THREE.ConeGeometry(r * 0.95, r * 2.0, 16), red);
  hat.position.set(0, r * 1.3, -r * 0.1); hat.rotation.set(-0.3, 0, 0.3); hat.castShadow = true; h.head.add(hat);
  const brim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.92, r * 0.17, 8, 24), M.white); brim.position.set(0, r * 0.5, -r * 0.05); brim.rotation.x = Math.PI / 2 - 0.3; h.head.add(brim);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(r * 0.24, 12, 10), M.white); pom.position.set(r * 0.55, r * 2.15, -r * 0.5); h.head.add(pom);
}

// dance pose. mode: 'bounce' | 'kneeR' | 'kneeL' | 'kick' | 'up' | 'wide'; leap: {k in [0,1], from, to, h}
function dance(h, x, T, mode = 'bounce', face = 'smile') {
  const b = T / BEAT, fr = b - Math.floor(b), side = Math.floor(b) % 2;
  const bob = Math.abs(Math.sin(Math.PI * b));
  let pel = V(x, 0.85 + 0.06 * bob, 0), lean = 0.04;
  const wide = mode === 'wide' ? 0.12 : 0;
  let feet = [V(x - 0.13 - wide, 0.07, 0.05), V(x + 0.13 + wide, 0.07, 0.05)];
  feet[side].y += 0.1 * Math.sin(Math.PI * fr);
  const sw = Math.sin(Math.PI * b);
  let hands = [V(x - 0.34 - wide, 0.98 + 0.12 * sw, 0.12 + 0.12 * sw), V(x + 0.34 + wide, 0.98 - 0.12 * sw, 0.12 - 0.12 * sw)];
  if (mode === 'wide') hands = [V(x - 0.55, 1.2 + 0.3 * sw, 0.15), V(x + 0.55, 1.2 - 0.3 * sw, 0.15)];
  if (mode === 'kneeR' || mode === 'kneeL') {
    const i = mode === 'kneeR' ? 1 : 0;
    pel.y = 0.89; feet = [V(x - 0.13, 0.07, 0.05), V(x + 0.13, 0.07, 0.05)];
    feet[i] = V(x + (i ? 0.12 : -0.12), 0.52, 0.28);
    hands = [V(x - 0.3, 1.25, i ? 0.3 : -0.05), V(x + 0.3, 1.25, i ? -0.05 : 0.3)];
  }
  if (mode === 'kick') {
    pel.y = 0.88; lean = -0.12;
    feet = [V(x - 0.13, 0.07, 0.0), V(x + 0.1, 0.55, 0.62)];
    hands = [V(x - 0.5, 1.3, -0.05), V(x + 0.5, 1.3, -0.05)];
  }
  if (mode === 'up') {
    pel.y = 0.86 + 0.03 * bob;
    hands = [V(x - 0.3, 1.9, 0.05), V(x + 0.3, 1.9, 0.05)];
  }
  h.pose({ pelvis: pel, feet, hands, lean, face, kneeHint: V(0, 0.2, 1), headRot: [0, 0.15 * Math.sin(T * 1.7)],
    elbowHint: sg => V(sg, -0.3, 0.3) });
  return pel;
}
// sideways leap from x0 to x1 (k in [0,1])
function leap(h, x0, x1, k, T) {
  const x = lerp(x0, x1, k), y = 0.86 + 0.55 * Math.sin(Math.PI * k), dir = Math.sign(x1 - x0);
  const pel = V(x, y, 0);
  h.pose({ pelvis: pel, feet: [V(x - 0.25 * dir - 0.1, y - 0.62, -0.05), V(x + 0.3 * dir + 0.1, y - 0.55, 0.1)],
    hands: [V(x - 0.45, y + 0.75, 0.05), V(x + 0.45, y + 0.75, 0.05)], lean: 0.05, face: 'wow',
    kneeHint: V(dir, 0.2, 1), headRot: [0, 0.3 * dir], elbowHint: sg => V(sg, 0, 0.2) });
  return pel;
}

// ---------------- the x-ray leg set ----------------
const plat = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.08, 0.06, 48), mat('#8f6cd6', { roughness: 0.5 }));
plat.position.set(LX + 0.6, 0.03, 0); plat.receiveShadow = true; scene.add(plat);
const platRing = new THREE.Mesh(new THREE.TorusGeometry(1.04, 0.02, 8, 80), glowMat('#ffd23f', 1.2));
platRing.rotation.x = Math.PI / 2; platRing.position.set(LX + 0.6, 0.065, 0); scene.add(platRing);
const skinX = new THREE.MeshStandardMaterial({ color: '#f6c29b', roughness: 0.5, transparent: true, opacity: 0.5, depthWrite: false });
const boneM = mat('#f4efe2', { roughness: 0.4 });
const shinSkin = capsule(0.13, skinX); shinSkin.castShadow = false; scene.add(shinSkin);
const tibia = capsule(0.035, boneM); scene.add(tibia);
const calf = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), mat('#e0475a', { roughness: 0.5 })); calf.castShadow = true; scene.add(calf);
const foot = new THREE.Group(); scene.add(foot);
{
  const fs = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.42, 8, 16), skinX); fs.rotation.z = Math.PI / 2; fs.position.set(0.14, -0.1, 0); fs.scale.set(1, 1, 0.9); foot.add(fs);
  const heel = new THREE.Mesh(new THREE.SphereGeometry(0.065, 16, 12), boneM); heel.position.set(-0.15, -0.1, 0); heel.castShadow = true; foot.add(heel);
  const mt = capsule(0.025, boneM); mt.rotation.z = Math.PI / 2 + 0.15; mt.scale.y = 0.38; mt.position.set(0.1, -0.11, 0); foot.add(mt);
  const ankleB = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), boneM); foot.add(ankleB);
}
// the tendon spring: a helix along +y (unit length), stretched with bone()
const helixPts = [];
for (let i = 0; i <= 240; i++) { const u = i / 240, a = u * Math.PI * 2 * 8; helixPts.push(V(0.06 * Math.cos(a), u, 0.06 * Math.sin(a))); }
const springM = glowMat(COL.yellow, 0.6);
const spring = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helixPts), 480, 0.02, 8, false), springM);
spring.castShadow = true; scene.add(spring);
const arrW = makeArrow(COL.pink), arrUp = makeArrow(COL.cyan);

const BALL = [0.3, -0.14], HEELA = [-0.17, 0.0], CALFA = [-0.11, 0.36];
const PHI_UP = 0.55, PHI_DOWN = -0.05, STANCE = 0.45, HOP = 0.32;
function rot(p, phi) { return [p[0] * Math.cos(phi) + p[1] * Math.sin(phi), -p[0] * Math.sin(phi) + p[1] * Math.cos(phi)]; }
// leg state at hop phase p (0 = touchdown, STANCE = toe-off)
function legState(p) {
  p = ((p % 1) + 1) % 1;
  let phi, ank, e = 0;
  const G = [LX + 0.32, 0.06];
  const ankAt = ph => { const b = rot(BALL, ph); return [G[0] - b[0], G[1] - b[1]]; };
  if (p < STANCE) {
    const s = p / STANCE; phi = PHI_UP - (PHI_UP - PHI_DOWN) * Math.sin(Math.PI * s);
    ank = ankAt(phi); e = Math.sin(Math.PI * s);
  } else {
    const f = (p - STANCE) / (1 - STANCE); phi = PHI_UP + 0.08 * Math.sin(Math.PI * f);
    const a0 = ankAt(PHI_UP); ank = [a0[0], a0[1] + HOP * Math.sin(Math.PI * f)];
  }
  return { phi, ank, e, stance: p < STANCE };
}
function placeLeg(st, glow) {
  const a = V(st.ank[0], st.ank[1], 0), knee = a.clone().add(V(0, 0.75, 0));
  bone(shinSkin, a.clone().add(V(-0.02, 0.05, 0)), knee); bone(tibia, a.clone().add(V(0.01, 0.06, 0)), knee);
  calf.position.copy(a).add(V(-0.1, 0.52, 0)); calf.scale.set(0.1, 0.2, 0.11);
  foot.position.copy(a); foot.rotation.z = -st.phi;
  const h = rot(HEELA, st.phi), top = a.clone().add(V(CALFA[0], CALFA[1], 0)), heelP = a.clone().add(V(h[0], h[1], 0));
  bone(spring, heelP, top);
  springM.emissiveIntensity = 0.5 + 2.2 * glow;
  calf.material.emissive = new THREE.Color('#ff2040'); calf.material.emissiveIntensity = 0;
  return { a, heelP, top, knee };
}

// ---------------- kangaroo ----------------
const roo = new THREE.Group(); scene.add(roo);
const fur = mat('#b8743f', { roughness: 0.75 }), furL = mat('#e6b98a', { roughness: 0.75 });
const rooParts = {};
{
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), fur); body.scale.set(0.26, 0.42, 0.24); body.castShadow = true; roo.add(body); rooParts.body = body;
  const belly = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), furL); belly.scale.set(0.2, 0.33, 0.12); roo.add(belly); rooParts.belly = belly;
  const head = new THREE.Group(); roo.add(head); rooParts.head = head;
  const hs = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 14), fur); hs.castShadow = true; head.add(hs);
  const snout = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), furL); snout.scale.set(0.12, 0.08, 0.08); snout.position.set(0.12, -0.04, 0); head.add(snout);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), M.ink); nose.position.set(0.235, -0.02, 0); head.add(nose);
  for (const sg of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.2, 10), fur); ear.position.set(-0.04, 0.17, sg * 0.07); ear.rotation.set(sg * 0.25, 0, 0.35); head.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), M.ink); eye.position.set(0.09, 0.04, sg * 0.08); head.add(eye);
  }
  rooParts.thighs = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), fur); m.scale.set(0.17, 0.2, 0.09); m.castShadow = true; roo.add(m); return m; });
  rooParts.shins = [0, 1].map(() => { const m = capsule(0.04, fur); roo.add(m); return m; });
  rooParts.feet = [0, 1].map(() => { const m = capsule(0.045, fur); roo.add(m); return m; });
  rooParts.tend = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1, 6), glowMat(COL.yellow, 1)); roo.add(m); return m; });
  rooParts.arms = [0, 1].map(() => { const m = capsule(0.03, fur); roo.add(m); return m; });
  rooParts.tail = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.075, 1, 10), fur); rooParts.tail.castShadow = true; roo.add(rooParts.tail);
}
roo.position.set(KX, 0, 0);
function placeRoo(p, glow) {
  p = ((p % 1) + 1) % 1;
  let y, crouch, ang;
  if (p < 0.4) { const s = p / 0.4; crouch = Math.sin(Math.PI * s); y = 0; ang = 0.15 * Math.sin(Math.PI * s); }
  else { const f = (p - 0.4) / 0.6; crouch = 0; y = 0.38 * Math.sin(Math.PI * f); ang = -0.1 * Math.sin(Math.PI * f); }
  const hipY = 0.5 + y - 0.13 * crouch, hipX = -0.05;
  const R = rooParts;
  R.body.position.set(0.05, hipY + 0.32, 0); R.body.rotation.z = -0.45 + ang;
  R.belly.position.set(0.14, hipY + 0.3, 0); R.belly.rotation.z = -0.45 + ang;
  R.head.position.set(0.25, hipY + 0.78, 0); R.head.rotation.z = 0.1 * Math.sin(p * Math.PI * 2);
  for (const i of [0, 1]) {
    const z = i ? 0.12 : -0.12;
    R.thighs[i].position.set(hipX + 0.02, hipY + 0.06, z); R.thighs[i].rotation.z = 0.6;
    const knee = V(hipX + 0.17, hipY - 0.08, z), ank = V(hipX - 0.12 - 0.05 * crouch, y + 0.07 + 0.12 * (1 - crouch) * (p >= 0.4 ? 1 : 0.3), z);
    bone(R.shins[i], knee, ank);
    const toe = V(ank.x + 0.34, y + 0.04 + (p >= 0.4 ? 0.05 : 0), z);
    bone(R.feet[i], ank, toe);
    bone(R.tend[i], V(knee.x - 0.07, knee.y - 0.02, z * 1.15), V(ank.x - 0.04, ank.y + 0.02, z * 1.15));
    R.tend[i].material.emissiveIntensity = 0.6 + 2.4 * glow * crouch;
    bone(R.arms[i], V(0.2, hipY + 0.55, z * 0.8), V(0.33, hipY + 0.38, z * 0.9));
  }
  bone(R.tail, V(-0.08, hipY + 0.1, 0), V(-0.72, y + 0.04 + 0.05 * (p >= 0.4 ? 1 : 0), 0));
  return V(KX + 0.05, hipY + 0.95, 0);
}

// ---------------- per-frame ----------------
export function renderAt(T) {
  let i = 0; for (let j = 0; j < S.length; j++) if (S[j] <= T) i = j;
  const t = T - S[i], L = (i + 1 < S.length ? S[i + 1] : TOTAL) - S[i];
  const pts = {};
  let m = 0;
  [arrW, arrUp].forEach(a => a.visible = false);

  // dancers (always posed; B parked off stage unless used)
  B.setVisible(false);
  let pa;
  if (i === 0) {
    let mode = 'bounce';
    if (t >= 2.2 && t < 2.55) mode = 'kneeR'; else if (t >= 2.55 && t < 2.9) mode = 'kneeL'; else if (t >= 2.9 && t < 3.5) mode = 'kick';
    pa = dance(A, 0, T, mode, mode === 'kick' ? 'wow' : 'smile');
    pts.mode = mode;
  } else if (i === 5) {
    B.setVisible(true);
    if (t < 0.5) { pa = leap(A, 0, -3.2, ease(t / 0.8), T); dance(B, 3.5, T); }
    else if (t < 1.4) { const kb = ease((t - 0.5) / 0.9); if (t < 0.8) leap(A, 0, -3.2, ease(t / 0.8), T); else leap(A, -3.2, -3.2, 0, T); pa = leap(B, 3.2, 0, kb, T); }
    else if (t < 1.7) { leap(A, -3.2, -3.2, 0, T); pa = dance(B, 0, T, 'wide'); }
    else if (t < 2.4) { const k = ease((t - 1.7) / 0.7); leap(A, -3.2, -0.5, k, T); pa = dance(B, lerp(0, 0.5, k), T, 'wide'); }
    else if (t < L - 0.9) { pa = dance(A, -0.5, T, 'up', 'wow'); dance(B, 0.5, T, 'up', 'wow'); }
    else { const k = easeIO((t - (L - 0.9)) / 0.8); pa = dance(A, lerp(-0.5, 0, k), T); if (k < 1) leap(B, 0.5, 3.4, k, T); else B.setVisible(false); }
    
  } else { dance(A, 0, T); }
  stage.visible = true; park.visible = (i === 0 || i === 5); plat.visible = platRing.visible = !park.visible;

  // leg + kangaroo (always simulated; off camera in the stage scenes)
  let p = 0, glow = 0;
  if (i === 1) p = 0.75 + t / 1.4;
  else if (i === 2) p = 0.7 + 0.55 * easeIO(clamp(t / 2.4));           // descend, touch down, heel drops to max stretch (p=0.225)
  else if (i === 3) { p = t < 0.9 ? 0.2 + 0.25 * easeIO(t / 0.9) : (t < 1.6 ? 0.45 + 0.55 * ((t - 0.9) / 0.7) : 1 + (t - 1.6) / 0.7); }
  else if (i === 4) p = (t / 0.62);
  else p = 0.75 + T / 1.4;
  const st = legState(p);
  glow = st.e;
  const lg = placeLeg(st, glow);
  const rooHead = placeRoo(i === 4 ? (t + 0.1) / 0.62 : T / 0.62, 1);
  pts.e = st.e;
  if (i === 4 && t < 2.2) { calf.material.emissiveIntensity = 0.35 + 0.25 * Math.sin(t * 8); }

  // arrows
  if (i === 2 && st.stance) { const k = ease((t - 1.2) / 0.3); arrW.set(lg.knee.clone().add(V(0.4, 0.1, 0.1)), lg.knee.clone().add(V(0.4, 0.1 - 0.55 * k, 0.1))); pts._w = lg.knee.clone().add(V(0.4, -0.15, 0.1)); }
  if (i === 3 && t > 0.3 && t < 1.4) { const k = ease((t - 0.3) / 0.3); arrUp.set(lg.a.clone().add(V(0.5, -0.05, 0.1)), lg.a.clone().add(V(0.5, -0.05 + 0.7 * k, 0.1))); pts._p = lg.a.clone().add(V(0.5, -0.12, 0.1)); }

  // ---------- mood ----------
  if (i === 0) m = 0.1; else if (i === 1) m = 0; else if (i === 2) m = 0.3 + 0.5 * st.e; else if (i === 3) m = t < 1 ? 0.8 : 0.4; else if (i === 4) m = -0.5; else m = 0.2;
  mood(m);
  tick(T, Math.max(0, Math.cos(Math.PI * 2 * T / BEAT)) ** 4);

  // ---------- camera ----------
  const hook = [7.6, 0.22, 0.04, 0, 0.95];
    let c;
  if (i === 0) {
    if (t < 2.0) c = [lerp(7.6, 7.0, t / 2), 0.22, 0.04, 0, 0.95];
    else if (t < 3.5) { const k = easeIO((t - 2.0) / 1.5); c = [lerp(7.0, 8.0, k), lerp(0.22, -0.45, k), lerp(0.04, 0.1, k), 0, 0.95]; }
    else { const k = easeIO((t - 3.5) / (L - 3.5)); c = [lerp(8.0, 3.0, k), lerp(-0.45, -0.6, k), lerp(0.1, 0.02, k), lerp(0, 0.1, k), lerp(0.95, 0.3, k)]; }
  } else if (i === 1) { const k = easeIO(t / L); c = [lerp(4.6, 5.2, k), lerp(0.5, 0.15, k), lerp(0.02, 0.06, k), LX + 0.2, 0.52]; }
  else if (i === 2) { const k = easeIO(clamp((t - 0.8) / 2.0)); c = [lerp(5.2, 4.7, k), lerp(0.15, -0.25, k), 0.05, lerp(LX + 0.2, LX + 0.1, k), lerp(0.52, 0.5, k)]; }
  else if (i === 3) { const k = easeIO(clamp((t - 1.4) / 2.2)); c = [lerp(4.7, 5.6, k), lerp(-0.25, 0.25, k), lerp(0.05, 0.1, k), lerp(LX + 0.1, LX + 0.25, k), lerp(0.5, 0.6, k)]; }
  else if (i === 4) {
    const k = easeIO(clamp((t - 2.0) / 1.3));
    c = [lerp(5.6, 7.4, k), lerp(0.25, -0.15, k), 0.08, lerp(LX + 0.25, KX - 0.15, k), lerp(0.6, 0.85, k)];
  } else {
    c = [8.6, 0.0, 0.08, 0, 1.12];
    if (t > L - 0.9) { const k = easeIO((t - (L - 0.9)) / 0.8); c = c.map((v, j) => lerp(v, hook[j], k)); }
  }
  cam(...c);

  // ---------- anchors ----------
  if (pts._w) { pts.weight = project(pts._w); delete pts._w; }
  if (pts._p) { pts.push = project(pts._p); delete pts._p; }
  pts.tendon = project(lg.heelP.clone().lerp(lg.top, 0.5));
  pts.calf = project(calf.position.clone().add(V(-0.12, 0.0, 0)));
  pts.heel = project(lg.heelP);
  pts.roo = project(rooHead);
  pts.rooT = project(V(KX - 0.1, 0.3, 0.15));
  pts.feet = project(V(0, 0.1, 0.05));
  pts.dancer = project(V(pa ? pa.x : 0, 2.0, 0));
  return pts;
}
