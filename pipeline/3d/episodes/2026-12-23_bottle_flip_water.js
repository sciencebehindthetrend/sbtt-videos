// TREND PHYSICS #29 — Bottle flip (the 2016 water-bottle-flip challenge is back in December 2026: couples, friends and
// families flipping water / protein-shake bottles to land them upright; vidIQ outliers Dec 2026: @roccoandmaddie 26.4M,
// House of Highlights 7.5M, "Last Color Standing" bottle-flip game 9M; part of the "2026 is the new 2016" nostalgia).
// Signature: the flip itself — the bottle turning over and landing upright on its base ("Bottle flip!" ... "sticks!").
// Physics (Dekker et al., Am. J. Phys. 2018, Univ. of Twente): an empty or full bottle spins like a rigid body at a
// steady rate, so it is very hard to land; partly filled (~20-40 %), the water spreads out along the bottle in flight,
// the moment of inertia grows while the angular momentum stays the same (no torque in the air), so the rotation slows
// sharply and the bottle almost hangs upright when it comes down -> it lands on its base.
// 2D layer: episodes/2026-12-23_bottle_flip_water.py
import { THREE, V, ease, easeIO, clamp, lerp, scene, mat, glowMat, capsule, makeHumanoid, makeArrow, COL,
  stage, park, mood, cam, project, tick } from '../kit.js';

const S = [0.0, 4.13, 8.69, 11.66, 15.61, 20.62, 23.87], TOTAL = 27.65;
export const LOOP0 = TOTAL - 0.9;
const TAU = Math.PI * 2;

// ---------------- set: table ----------------
const TOP = 0.84;   // table top height
const table = new THREE.Group(); scene.add(table);
{
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.05, 0.7), mat('#c98a4e', { roughness: 0.6 }));
  top.position.set(0.1, TOP - 0.025, 0); top.castShadow = top.receiveShadow = true; table.add(top);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.012, 0.72), glowMat(COL.yellow, 0.5)); edge.position.set(0.1, TOP - 0.05, 0); table.add(edge);
  for (const x of [-0.5, 0.7]) for (const z of [-0.28, 0.28]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, TOP - 0.1, 10), mat('#8a5a32'));
    leg.position.set(x, 0.08 + (TOP - 0.1) / 2 - 0.02, z); leg.castShadow = true; table.add(leg);
  }
}

// ---------------- bottle factory ----------------
const R = 0.042, YB = -0.15, YT = 0.07;          // body radius, body bottom / top (local, centre of mass ~ origin)
const BODY = YT - YB;
const plastic = () => new THREE.MeshStandardMaterial({ color: '#e6f7ff', transparent: true, opacity: 0.32, roughness: 0.1,
  emissive: '#9fdcff', emissiveIntensity: 0.15, depthWrite: false });
const waterMat = new THREE.MeshStandardMaterial({ color: '#2a9dff', emissive: '#1a7dff', emissiveIntensity: 0.45, roughness: 0.2 });
function makeBottle(labelCol) {
  const g = new THREE.Group(); scene.add(g);
  const pm = plastic();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(R, R, BODY, 32, 1, true), pm); body.position.y = (YB + YT) / 2; body.renderOrder = 5;
  const base = new THREE.Mesh(new THREE.CircleGeometry(R, 32), pm); base.rotation.x = Math.PI / 2; base.position.y = YB; base.renderOrder = 5;
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.017, R, 0.045, 32, 1, true), pm); sh.position.y = YT + 0.0225; sh.renderOrder = 5;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.018, 20, 1, true), pm); neck.position.y = YT + 0.054; neck.renderOrder = 5;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.022, 20), mat('#2bb7e0', { roughness: 0.4 })); cap.position.y = YT + 0.073; cap.castShadow = true;
  const label = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.002, R + 0.002, 0.06, 32, 1, true), mat(labelCol, { side: THREE.DoubleSide }));
  label.position.y = -0.03; label.castShadow = true;
  const rimB = new THREE.Mesh(new THREE.TorusGeometry(R, 0.004, 6, 32), glowMat('#ffffff', 0.4)); rimB.rotation.x = Math.PI / 2; rimB.position.y = YB;
  const rimT = rimB.clone(); rimT.position.y = YT;
  const shadowCore = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.9, R * 0.9, BODY, 12), new THREE.MeshBasicMaterial({ colorWrite: false }));
  shadowCore.position.y = (YB + YT) / 2; shadowCore.castShadow = true; shadowCore.renderOrder = -1;
  const w1 = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.005, R - 0.005, 1, 28), waterMat);   // bottom water
  const w2 = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.005, R - 0.005, 1, 28), waterMat);   // water at the cap end
  w1.renderOrder = w2.renderOrder = 1;
  w1.castShadow = w2.castShadow = true;
  g.add(w1, w2, label, cap, body, base, sh, neck, rimB, rimT);
  // fill: 0 empty, 1 full; spread s in [0,1]: share of the water that moved to the cap end
  g.water = (fill, s = 0) => {
    const L = fill * (BODY - 0.006);
    const l1 = L * (1 - 0.5 * s), l2 = L * 0.5 * s;
    w1.visible = l1 > 0.002; w2.visible = l2 > 0.002;
    w1.scale.y = Math.max(l1, 1e-3); w1.position.y = YB + 0.003 + l1 / 2;
    w2.scale.y = Math.max(l2, 1e-3); w2.position.y = YT - 0.003 - l2 / 2;
  };
  g.place = (C, phi) => { g.position.copy(C); g.rotation.set(0, 0, phi); };
  g.local = (p) => g.localToWorld(p.clone());
  return g;
}
const B = makeBottle('#ff4d8d');      // the hero bottle (1/3 water)
const BE = makeBottle('#b478ff');     // empty
const BF = makeBottle('#ff8a2a');     // full

// ---------------- flipper ----------------
const P = makeHumanoid({ top: mat('#2fae7a'), bottom: mat('#3946a8') });
const PX = -0.45, PZ = -0.62, FL = 0.08;
function placePerson(handUp, face = 'smile', cheer = 0) {
  const pel = V(PX, FL + 0.86, PZ);
  const rest = V(C0.x - 0.04, 1.0, -0.2), up = V(C0.x - 0.01, 1.16, -0.16);
  const rh = rest.clone().lerp(up, handUp);
  const lh = V(PX - 0.3, 0.92, PZ + 0.22);
  const ch = [V(PX - 0.34, 1.75, PZ + 0.05), V(PX + 0.34, 1.75, PZ + 0.05)];
  P.pose({ pelvis: pel, feet: [V(PX - 0.14, FL + 0.02, PZ + 0.02), V(PX + 0.14, FL + 0.02, PZ + 0.02)],
    hands: [lh.clone().lerp(ch[0], cheer), rh.clone().lerp(ch[1], cheer)], lean: 0.06, face, headRot: [0.25 * (1 - cheer), 0.25 * (1 - cheer)] });
}

// ---------------- flight ----------------
const C0 = V(-0.17, 1.06, -0.18), C1 = V(0.25, TOP - YB, -0.05), APEX = 0.27;
const flightC = s => V(lerp(C0.x, C1.x, s), lerp(C0.y, C1.y, s) + APEX * 4 * s * (1 - s), lerp(C0.z, C1.z, s));
// 1/3 bottle: spread grows quickly after release, water slams back down just before landing
const spreadAt = s => ease(s / 0.28) * (1 - easeIO((s - 0.9) / 0.1));
const K = 2.6;   // moment of inertia grows up to (1 + K) x  -> spin drops by the same factor
const ACC = (() => { let a = 0; for (let j = 0; j < 400; j++) a += 1 / (1 + K * spreadAt((j + 0.5) / 400)) / 400; return a; })();
function phiThird(s) { const n = 60; let a = 0; for (let j = 0; j < n; j++) a += 1 / (1 + K * spreadAt((j + 0.5) / n * s)) * (s / n); return -TAU * a / ACC; }
const phiRigid = s => -TAU * 1.2 * s;     // steady spin: arrives a quarter turn too far -> side first

// ---------------- markers ----------------
const xray = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, depthTest: false, transparent: true, opacity: o });
function makeSpin(col) {
  const g = new THREE.Group(); scene.add(g);
  const SA = 1.5 * Math.PI, m = xray(col, 0.95);
  const arc = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.011, 8, 70, SA), m); arc.renderOrder = 12; g.add(arc);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.07, 16), m); tip.renderOrder = 12;
  tip.position.set(0.24 * Math.cos(SA), 0.24 * Math.sin(SA), 0);
  tip.quaternion.setFromUnitVectors(V(0, 1, 0), V(-Math.sin(SA), Math.cos(SA), 0)); g.add(tip);
  g.rotation.y = Math.PI;   // arrow runs clockwise as seen from the front (same sense as the flip)
  const wrap = new THREE.Group(); scene.add(wrap); wrap.add(g);
  wrap.set = (C, a, sc) => { wrap.visible = true; wrap.position.copy(C); g.rotation.z = -a; wrap.scale.setScalar(sc); };
  return wrap;
}
const SP = makeSpin(COL.cyan), SP2 = makeSpin(COL.cyan);
const mkA = (col) => { const a = makeArrow(col); a.scale.setScalar(0.3); a.children.forEach(c => { c.material = xray(col); c.renderOrder = 13; }); return a; };
const AU = mkA(COL.yellow), AD = mkA(COL.yellow);
const fillLine = new THREE.Mesh(new THREE.TorusGeometry(R + 0.012, 0.005, 6, 40), xray(COL.yellow)); fillLine.renderOrder = 13; fillLine.rotation.x = Math.PI / 2; B.add(fillLine);
const hideAll = () => { [SP, SP2, AU, AD, fillLine, BE, BF].forEach(o => o.visible = false); };

// arrows from the middle of the bottle toward both ends, scaled 0.3 => length param in world units / 0.3
function spreadArrows(b, k) {
  if (k <= 0.02) { AU.visible = AD.visible = false; return; }
  const mid = b.local(V(0, -0.04, 0)), a = b.local(V(0, -0.04 + 0.1 * k, 0)), d = b.local(V(0, -0.04 - 0.09 * k, 0));
  const off = b.local(V(R + 0.06, 0, 0)).sub(b.local(V(0, 0, 0)));
  const s = 1 / 0.3;
  AU.set(mid.clone().add(off), mid.clone().add(off).add(a.clone().sub(mid).multiplyScalar(s)));
  AD.set(mid.clone().add(off), mid.clone().add(off).add(d.clone().sub(mid).multiplyScalar(s)));
}

// cameras: [dist, az, el, tx, ty, tz]
const HOOKC = flightC(0.42);
const HOOK = [1.3, 0.45, 0.06, HOOKC.x, HOOKC.y - 0.02, HOOKC.z];
const hookPose = (T) => { const s = 0.36 + 0.05 * T; B.place(flightC(s), phiThird(s)); B.water(1 / 3, spreadAt(s)); P.setVisible(false); return s; };

export function renderAt(T) {
  let i = 0; for (let j = 0; j < S.length; j++) if (S[j] <= T) i = j;
  const t = T - S[i], L = (i + 1 < S.length ? S[i + 1] : TOTAL) - S[i];
  const pts = { scene: i };
  hideAll(); B.visible = true; P.setVisible(true); stage.visible = true; park.visible = true; table.visible = true;
  let m = 0, beat = 0;

  if (i === 0) {
    if (T < 1.8) {   // straight into the flip, slow motion close-up
      hookPose(T); const k = T / 1.8;
      cam(HOOK[0] - 0.1 * k, HOOK[1] + 0.1 * k, HOOK[2], HOOK[3], HOOK[4], HOOK[5]); m = 0.2;
    } else {         // pull back: the flipper, the bottle, a little water
      const k = easeIO((T - 1.8) / (L - 1.8));
      B.place(C0, 0); B.water(1 / 3, 0); placePerson(0, 'smile');
      cam(lerp(5.6, 5.0, k), lerp(0.25, 0.1, k), 0.12, -0.1, 1.2, -0.3);
      fillLine.visible = T > 2.6; fillLine.position.y = YB + BODY / 3; pts.fill = project(B.local(V(R + 0.03, YB + BODY / 3, 0)));
      m = 0;
    }
  } else if (i === 1) {   // empty vs full: rigid bodies, steady spin (slow orbit around both)
    B.visible = false; P.setVisible(false);
    const a = 4.4 * t;   // steady
    const CE = V(-0.12, 1.32, 0.12), CF = V(0.32, 1.32, 0.12);
    BE.visible = BF.visible = true;
    BE.place(CE, -a - 0.3); BE.water(0); BF.place(CF, -a); BF.water(1);
    SP.set(CE, a, 0.95); SP2.set(CF, a, 0.95);
    pts.e = project(CE.clone().add(V(0, -0.27, 0))); pts.f = project(CF.clone().add(V(0, -0.27, 0)));
    const k = easeIO(t / L); cam(lerp(2.8, 2.5, k), lerp(-0.45, 0.25, k), lerp(0.02, 0.1, k), 0.1, 1.3, 0.1);
    m = -0.2; beat = 0.4 + 0.4 * Math.sin(a);
  } else if (i === 2) {   // the full bottle: keeps turning, crashes on its side
    B.visible = false; BF.visible = true; BF.water(1);
    const tf = 1.45, sF = clamp(t / tf);
    let face = 'smile';
    if (t < tf) { BF.place(flightC(sF), phiRigid(sF)); SP.set(flightC(sF), -phiRigid(sF), 0.9); }
    else {        // lands cap-side first and topples onto its side
      const k = easeIO((t - tf) / 0.3), b = Math.abs(Math.sin((t - tf) * 14)) * Math.exp(-(t - tf) * 7) * 0.04;
      const phi = lerp(phiRigid(1), -TAU - 0.5 * Math.PI, k);
      BF.place(V(C1.x + 0.12 * k, lerp(C1.y, TOP + R, k) + b, C1.z), phi); pts.crash = true; face = 'strain';
      pts.hit = project(V(C1.x + 0.1, TOP + 0.05, C1.z));
    }
    placePerson(t < 0.25 ? 1 - t / 0.25 : 0, face);
    const k = easeIO(t / L); cam(lerp(2.9, 2.7, k), lerp(0.05, -0.05, k), 0.12, 0.16, 1.1, -0.05);
    m = pts.crash ? 0.7 : 0.1; beat = pts.crash ? 1 : 0;
  } else if (i === 3) {   // about a third of water: the water spreads to both ends (push in, slow motion)
    P.setVisible(false);
    if (t < 1.3) {        // at rest: one third full
      B.place(V(C0.x, TOP - YB, C0.z), 0); B.water(1 / 3, 0); fillLine.visible = true; fillLine.position.y = YB + BODY / 3;
      pts.fill = project(B.local(V(R + 0.03, YB + BODY / 3, 0))); pts.third = true;
      const k = easeIO(t / 1.3); cam(lerp(1.5, 1.15, k), 0.45, 0.05, C0.x, TOP - YB + 0.02, C0.z);
    } else {              // released: slow motion, water flies to both ends
      const s = 0.3 * easeIO((t - 1.3) / (L - 1.3)), C = flightC(s);
      B.place(C, phiThird(s)); B.water(1 / 3, spreadAt(s));
      spreadArrows(B, spreadAt(s)); pts.spread = spreadAt(s);
      pts.top = project(B.local(V(0, YT + 0.12, 0))); pts.bot = project(B.local(V(0, YB - 0.05, 0)));
      const k = easeIO((t - 1.3) / (L - 1.3)); cam(lerp(1.15, 1.1, k), lerp(0.45, 0.25, k), 0.05, C.x, C.y, C.z);
    }
    m = -0.1;
  } else if (i === 4) {   // spread-out mass = harder to spin = the same spin turns it slower (isolated, orbit)
    P.setVisible(false); table.visible = false;
    const C = V(0.1, 1.3, 0.0), tS = 1.4;
    const sp = easeIO((t - tS) / 0.6);              // water moves out
    const w0 = 6.5;                                 // same angular momentum: omega = w0 / (1 + K sp)
    let a = 0; const n = 80; for (let j = 0; j < n; j++) { const q = (j + 0.5) / n * t; a += w0 / (1 + K * easeIO((q - tS) / 0.6)) * t / n; }
    B.place(C, -a); B.water(1 / 3, sp);
    SP.set(C, a, lerp(0.95, 1.15, sp)); spreadArrows(B, t > tS - 0.2 && t < tS + 1.6 ? 1 : 0);
    pts.sp = sp; pts.c = project(C.clone().add(V(0, -0.36, 0)));
    const k = easeIO(t / L); cam(lerp(1.7, 1.45, k), lerp(0.3, -0.35, k), lerp(0.12, 0.0, k), C.x, C.y, C.z);
    m = sp > 0.5 ? -0.5 : 0.3;
  } else if (i === 5) {   // the real flip: almost hangs upright... lands on its base (low side camera)
    const tl = 2.2;
    // time warp: normal speed, then slow motion around the near-vertical hang, then normal for the landing
    const sAt = q => { q = clamp(q / tl); return q < 0.4 ? q * 1.4 : (q < 0.8 ? 0.56 + (q - 0.4) * 0.75 : 0.86 + (q - 0.8) * 0.7); };
    const s = Math.min(1, sAt(t));
    if (t < tl) { const C = flightC(s); B.place(C, phiThird(s)); B.water(1 / 3, spreadAt(s)); pts.hang = s > 0.55 && s < 0.9;
      pts.b = project(C.clone().add(V(0, 0.25, 0))); }
    else { const b = Math.abs(Math.sin((t - tl) * 18)) * Math.exp(-(t - tl) * 9) * 0.012;
      B.place(V(C1.x, C1.y + b, C1.z), 0); B.water(1 / 3, 0); pts.stick = true; pts.land = project(V(C1.x, C1.y + 0.02, C1.z)); }
    placePerson(t < 0.25 ? 1 - t / 0.25 : 0, t >= tl ? 'wow' : 'smile', t >= tl ? ease((t - tl) / 0.4) : 0);
    const k = easeIO(t / L); cam(lerp(2.9, 2.7, k), lerp(-0.05, 0.05, k), 0.1, 0.16, lerp(1.1, 1.06, k), -0.08);
    m = t >= tl ? 0.6 : -0.1; beat = t >= tl ? 1 : 0;
  } else {                // the payoff, then back to the hook framing (loop)
    if (T < LOOP0) {
      B.place(C1, 0); B.water(1 / 3, 0); fillLine.visible = t > 0.6; fillLine.position.y = YB + BODY / 3;
      placePerson(0, 'wow', 1 - 0.6 * ease((t - 1.6) / 0.8));
      const k = easeIO(t / (LOOP0 - S[6])); cam(lerp(5.4, 4.8, k), lerp(0.3, 0.12, k), 0.12, -0.05, 1.2, -0.25);
      pts.fill = project(B.local(V(R + 0.03, YB + BODY / 3, 0)));
      m = 0.4; beat = 0.6;
    } else {
      hookPose(0.4 * (T - LOOP0));
      cam(...HOOK); m = 0.2;
    }
  }
  mood(m); tick(T, beat);
  return pts;
}
