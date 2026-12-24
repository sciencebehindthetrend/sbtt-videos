// TREND PHYSICS #30 — "Don't let the bells jingle!" (the "Silent Night" Christmas party game, Dec 2026: family and
// friends pass a strand of jingle bells from hand to hand without letting it make a sound — anyone who jingles is out;
// part of the Christmas party-game wave of Dec 2026, vidIQ outliers: @jkhlh25 "Silent Night Game" 318K = 217x median).
// Signature: "Don't let the bells jingle!" + the slow, careful hand-off of the strand of bells.
// Physics: a jingle bell = hollow shell + loose metal ball. Jerk the shell and the ball stays put (inertia, Newton's
// first law) until the wall slams into it -> the shell rings. Steady speed makes no sound; a sudden CHANGE of speed
// (acceleration) does. Slow, smooth moves = tiny accelerations = the ball rolls along gently. Swinging = bells hit each other.
// 2D layer: episodes/2026-12-24_jingle_bells_inertia.py
import { THREE, V, ease, easeIO, clamp, lerp, scene, mat, glowMat, makeHumanoid, makeArrow, COL,
  stage, park, mood, cam, project, tick } from '../kit.js';

const S = [0.0, 3.543, 8.174, 13.615, 17.905, 22.77, 26.057], TOTAL = 29.489;
export const LOOP0 = TOTAL - 0.9;
const TAU = Math.PI * 2;

const gold = mat('#ffc83d', { metalness: 0.75, roughness: 0.25, emissive: '#7a4a00', emissiveIntensity: 0.25 });
const slitM = mat('#2a1a08', { roughness: 0.6 });
const xray = (c, o = 1) => new THREE.MeshBasicMaterial({ color: c, depthTest: false, transparent: true, opacity: o });

// ---------------- set: Christmas tree + presents ----------------
const xmas = new THREE.Group(); scene.add(xmas);
{
  const tx = 1.0, tz = -0.95;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.3, 8), mat('#6b4226')); trunk.position.set(tx, 0.15, tz); xmas.add(trunk);
  [[0.5, 0.7, 0.55], [0.4, 0.6, 0.95], [0.28, 0.5, 1.3]].forEach(([r, h, y]) => {
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), mat('#2fae7a', { flatShading: true, roughness: 0.8 }));
    c.position.set(tx, y, tz); c.castShadow = true; xmas.add(c);
  });
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), glowMat(COL.yellow, 1.2)); star.position.set(tx, 1.62, tz); xmas.add(star);
  const oc = [COL.pink, COL.cyan, COL.yellow, COL.orange, COL.purple];
  for (let k = 0; k < 14; k++) {
    const y = 0.35 + (k % 7) * 0.16, r = 0.46 - (y - 0.3) * 0.33, a = k * 2.4;
    const o = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 8), glowMat(oc[k % 5], 0.6));
    o.position.set(tx + Math.cos(a) * r, y, tz + Math.abs(Math.sin(a)) * r * 0.9 + 0.05); xmas.add(o);
  }
  [[0.62, -0.62, '#ff4d8d', 0.22], [1.38, -0.55, '#3ddcff', 0.18]].forEach(([x, z, c, s]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), mat(c)); b.position.set(x, 0.08 + s / 2, z); b.castShadow = true; xmas.add(b);
    const rb = new THREE.Mesh(new THREE.BoxGeometry(s + 0.01, s + 0.01, 0.03), mat('#ffd23f')); rb.position.copy(b.position); xmas.add(rb);
  });
}

// ---------------- small jingle bell + the strand ----------------
function smallBell(r) {
  const g = new THREE.Group();
  const s = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), gold); s.castShadow = true; g.add(s);
  const sl = new THREE.Mesh(new THREE.BoxGeometry(r * 1.5, r * 0.18, r * 0.5), slitM); sl.position.y = -r * 0.86; g.add(sl);
  const lp = new THREE.Mesh(new THREE.TorusGeometry(r * 0.32, r * 0.1, 6, 16), gold); lp.position.y = r * 1.12; g.add(lp);
  return g;
}
const SL = 0.36;                                   // strand length
const strand = new THREE.Group(); scene.add(strand);
const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, SL, 8), mat('#e0213a', { roughness: 0.5 }));
ribbon.position.y = -SL / 2; ribbon.castShadow = true; strand.add(ribbon);
const bells = [];
for (let k = 0; k < 5; k++) {
  const piv = new THREE.Group(); piv.position.y = -0.06 - k * 0.07; strand.add(piv);
  const b = smallBell(0.03); b.position.set((k % 2 ? 1 : -1) * 0.034, -0.03, 0); piv.add(b);
  piv.userData = { side: k % 2 ? 1 : -1 }; bells.push(piv);
}
// top = hand point; swing = angle of the whole strand; jit = trembling; lag = extra swing of each bell (knocking)
function placeStrand(top, swing = 0, jit = 0, T = 0, lag = 0) {
  strand.visible = true; strand.position.copy(top); strand.rotation.set(0, 0, swing);
  bells.forEach((p, k) => {
    p.rotation.z = jit * Math.sin(T * 37 + k * 1.7) + lag * Math.sin(T * 9 + k * 1.3) * p.userData.side;
    p.rotation.x = jit * 0.6 * Math.sin(T * 29 + k);
  });
}
const strandBottom = () => strand.localToWorld(V(0, -SL - 0.03, 0));

// ---------------- the big cut-away bell ----------------
const BR = 0.22, IR = 0.15;                        // shell radius, radius of the ball's path inside
const BB = new THREE.Group(); scene.add(BB);
const shellM = new THREE.MeshStandardMaterial({ color: '#ffd36a', metalness: 0.4, roughness: 0.2, transparent: true, opacity: 0.3,
  emissive: '#ffb000', emissiveIntensity: 0.18, depthWrite: false, side: THREE.DoubleSide });
const shell = new THREE.Mesh(new THREE.SphereGeometry(BR, 48, 32), shellM); shell.renderOrder = 5; BB.add(shell);
const rimE = new THREE.Mesh(new THREE.TorusGeometry(BR, 0.006, 8, 64), glowMat('#ffe08a', 0.6)); rimE.rotation.x = Math.PI / 2; BB.add(rimE);
const rimV = new THREE.Mesh(new THREE.TorusGeometry(BR, 0.005, 8, 64), glowMat('#ffe08a', 0.4)); BB.add(rimV);
const bigSlit = new THREE.Mesh(new THREE.BoxGeometry(BR * 1.3, 0.016, BR * 0.35), slitM); bigSlit.position.y = -BR * 0.93; BB.add(bigSlit);
const bigLoop = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.014, 8, 24), gold); bigLoop.position.y = BR + 0.045; BB.add(bigLoop);
const ball = new THREE.Mesh(new THREE.SphereGeometry(0.06, 32, 24), mat('#d9dde8', { metalness: 0.85, roughness: 0.2 }));
ball.castShadow = true; scene.add(ball);
const ballGlow = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.007, 8, 40), xray(COL.cyan, 0.9)); ballGlow.renderOrder = 12; scene.add(ballGlow);
// shell centre C, ball angle th (0 = resting at the bottom, + = toward +x)
function placeBig(C, th) {
  BB.visible = ball.visible = ballGlow.visible = true; BB.position.copy(C);
  ball.position.copy(C).add(V(IR * Math.sin(th), -IR * Math.cos(th), 0));
  ballGlow.position.copy(ball.position);
}
const waves = [0, 1, 2].map(() => { const w = new THREE.Mesh(new THREE.TorusGeometry(BR * 1.05, 0.01, 8, 64), xray(COL.yellow, 1)); w.renderOrder = 11; scene.add(w); return w; });
function ring(C, dt) {   // sound waves dt seconds after a hit
  waves.forEach((w, k) => {
    const q = dt - k * 0.12; w.visible = q > 0 && q < 0.8;
    if (w.visible) { w.position.copy(C); w.scale.setScalar(1 + q * 2.2); w.material.opacity = 1 - q / 0.8; }
  });
}
const AR = makeArrow(COL.yellow); AR.scale.setScalar(0.55);
AR.children.forEach(c => { c.material = xray(COL.yellow); c.renderOrder = 13; });
function moveArrow(C, dir, len) {   // arrow above the shell showing which way it moves (group scaled 0.55)
  const from = C.clone().add(V(-dir * len * 0.5, BR + 0.16, 0));
  AR.set(from, from.clone().add(V(dir * len / 0.55, 0, 0)));
}

// ---------------- the two players ----------------
const A = makeHumanoid({ top: mat('#e0213a'), bottom: mat('#3946a8') });            // passer (red sweater)
const Bp = makeHumanoid({ top: mat('#2fae7a'), bottom: mat('#2a2a5a'), hairMat: mat('#8a4a20', { roughness: 0.8 }) });   // receiver
const AX = -0.42, BX = 0.42, FL = 0.08;
const HOLD = V(-0.04, 1.16, 0.28);
function poseA(hand, face = 'strain', other) {
  A.pose({ pelvis: V(AX, FL + 0.86, 0), feet: [V(AX - 0.14, FL + 0.02, 0.02), V(AX + 0.14, FL + 0.02, 0.02)],
    hands: [other || V(AX - 0.3, 0.92, 0.08), hand], lean: 0.05, face, headRot: [0.35, 0.45] });
}
function poseB(hand, face = 'strain') {
  Bp.pose({ pelvis: V(BX, FL + 0.86, 0), feet: [V(BX - 0.14, FL + 0.02, 0.02), V(BX + 0.14, FL + 0.02, 0.02)],
    hands: [hand, V(BX + 0.3, 0.92, 0.08)], lean: 0.05, face, headRot: [0.35, -0.45] });
}
const B_REST = V(0.2, 1.0, 0.2), B_REACH = V(0.06, 1.13, 0.29);
const showPeople = v => { A.setVisible(v); Bp.setVisible(v); };

// cameras
const HOOKT = V(0.0, 0.98, 0.28);
const hookCam = k => cam(lerp(2.25, 2.05, k), lerp(0.18, 0.28, k), 0.1, HOOKT.x, HOOKT.y, HOOKT.z);
const WIDE = (k, a0, a1) => cam(lerp(5.8, 5.3, k), lerp(a0, a1, k), 0.1, 0.05, 1.2, 0);
const BIGC = V(0, 1.3, 0.3);

function hideAll() { [BB, ball, ballGlow, AR, ...waves].forEach(o => o.visible = false); strand.visible = false; }

export function renderAt(T) {
  let i = 0; for (let j = 0; j < S.length; j++) if (S[j] <= T) i = j;
  const t = T - S[i], L = (i + 1 < S.length ? S[i + 1] : TOTAL) - S[i];
  const pts = { scene: i };
  hideAll(); showPeople(true); stage.visible = true; park.visible = true; xmas.visible = true;
  let m = 0, beat = 0;

  if (i === 0 || T >= LOOP0) {          // hook: close-up on the careful hand-off
    const tt = T >= LOOP0 ? 0.3 * (T - LOOP0) : T;
    if (T >= LOOP0 || T < 1.9) {
      const k = tt / 1.9;
      poseA(HOLD); poseB(B_REST.clone().lerp(B_REACH, 0.55 + 0.25 * k));
      placeStrand(HOLD, 0, 0.07, T);
      hookCam(T >= LOOP0 ? 0 : k); m = 0.2;
    } else {                          // pull back: the players, the tree, the game
      const k = easeIO((T - 1.9) / (L - 1.9));
      poseA(HOLD); poseB(B_REST.clone().lerp(B_REACH, 0.8 + 0.2 * k));
      placeStrand(HOLD, 0, 0.05, T);
      WIDE(k, 0.3, 0.12); m = 0.1;
    }
    pts.bell = project(strandBottom());
  } else if (i === 1) {                 // a hollow shell with a loose ball inside (orbit around the cut-away bell)
    showPeople(false);
    const k = easeIO(t / L), th = 0.12 * Math.sin(t * 2.2) * (1 - ease(t / 2));
    placeBig(BIGC, th);
    cam(lerp(3.0, 2.6, k), lerp(-0.6, 0.35, k), lerp(0.25, 0.08, k), BIGC.x, BIGC.y, BIGC.z);
    pts.shell = project(BIGC.clone().add(V(-BR * 0.75, BR * 0.75, 0)));
    pts.ball = project(ball.position.clone());
    m = -0.3;
  } else if (i === 2) {                 // jerk (slow motion): the ball stays put, then the wall slams into it
    showPeople(false);
    const tS = 4.45, x0 = -0.08, DC = IR * Math.sin(1.1);   // shell displacement at the moment of contact
    let xs, th;
    if (t < 0.2) { xs = x0; th = 0; }
    else if (t < tS) { const q = (t - 0.2) / (tS - 0.2); xs = x0 + DC * q * q; th = -Math.asin(clamp((xs - x0) / IR, 0, 1)); }
    else { const q = t - tS; xs = x0 + DC + 0.16 * ease(q / 0.4); th = -1.1 * Math.cos(q * 18) * Math.exp(-q * 5); }
    const C = V(xs, BIGC.y, BIGC.z); placeBig(C, th);
    if (t > 0.2 && t < tS) moveArrow(C, 1, 0.28);
    if (t >= tS) { ring(C, t - tS); pts.hit = true; }
    pts.ball = project(ball.position.clone()); pts.c = project(C.clone().add(V(0, BR + 0.05, 0)));
    pts.slowmo = t > 0.2 && t < tS;
    const k = easeIO(t / L); cam(lerp(2.7, 2.3, k), lerp(0.25, 0.0, k), 0.06, 0.0, BIGC.y, BIGC.z);
    m = t >= tS ? 0.8 : -0.2; beat = t >= tS ? 1 : 0;
  } else if (i === 3) {                 // steady speed: silent ... sudden stop: jingle
    showPeople(false);
    const v = 0.4, tStop = 2.42;
    let xs, th;
    if (t < tStop) { xs = -0.78 + v * t; th = 0; moveArrow(V(xs, BIGC.y, BIGC.z), 1, 0.3); }
    else {
      xs = -0.78 + v * tStop; const q = t - tStop, tc = (IR * Math.sin(1.1)) / v;
      th = q < tc ? Math.asin(clamp(v * q / IR, 0, 1)) : 1.1 * Math.cos((q - tc) * 18) * Math.exp(-(q - tc) * 5);
      if (q >= tc) { ring(V(xs, BIGC.y, BIGC.z), q - tc); pts.hit = true; }
    }
    const C = V(xs, BIGC.y, BIGC.z); placeBig(C, th);
    pts.steady = t < tStop; pts.ball = project(ball.position.clone()); pts.c = project(C.clone().add(V(0, -BR - 0.1, 0)));
    cam(lerp(3.1, 2.8, easeIO(t / L)), -0.12, 0.05, 0.55 * xs - 0.05, BIGC.y, BIGC.z);
    m = pts.hit ? 0.8 : -0.4; beat = pts.hit ? 1 : 0;
  } else if (i === 4) {                 // slow + smooth: tiny accelerations, the ball rolls along gently
    if (t < 3.2) {
      showPeople(false);
      const q = clamp((t - 0.2) / 2.8), D = 0.7;
      const xs = -0.35 + D * easeIO(q);
      const h = 0.01, f = x => easeIO(clamp(x)); const acc = D * (f(q + h) - 2 * f(q) + f(q - h)) / (h * h) / (2.8 * 2.8);
      const th = -0.4 * acc;
      const C = V(xs, BIGC.y, BIGC.z); placeBig(C, th);
      pts.ball = project(ball.position.clone()); pts.c = project(C.clone().add(V(0, -BR - 0.1, 0)));
      cam(lerp(3.0, 2.9, q), lerp(0.2, -0.1, q), 0.08, 0.6 * xs, BIGC.y, BIGC.z);
      pts.glide = true; m = -0.5;
    } else {                          // back to the game: a slow, smooth hand-off
      const k = easeIO((t - 3.2) / (L - 3.2));
      const top = HOLD.clone().lerp(V(0.02, 1.16, 0.28), k);
      poseA(top); poseB(B_REACH.clone().lerp(top.clone().add(V(0.05, 0, 0)), k));
      placeStrand(top, 0, 0.0, T);
      cam(lerp(2.6, 2.4, k), lerp(-0.3, -0.15, k), 0.1, 0.0, 0.96, 0.2);
      pts.bell = project(strandBottom()); m = -0.4;
    }
  } else if (i === 5) {                 // no swinging: the bells knock into each other
    const sw = 0.55 * Math.sin(TAU * t / 1.1) * ease(t / 0.5);
    const top = V(-0.04, 1.2, 0.28);
    poseA(top, 'wow'); poseB(B_REST, 'wow');
    placeStrand(top, sw, 0.02, T, 0.5 * ease((t - 0.3) / 0.6));
    const knocks = [1.6, 2.3]; let dk = 99; knocks.forEach(kk => { if (t >= kk) dk = t - kk; });
    pts.knock = dk < 0.7 ? dk : null;
    pts.bell = project(strandBottom());
    const k = easeIO(t / L); cam(lerp(2.4, 2.25, k), lerp(0.2, 0.32, k), 0.1, -0.04, 0.96, 0.28);
    m = pts.knock !== null ? 0.7 : 0.2; beat = pts.knock !== null ? 1 : 0;
  } else {                              // the challenge: pass it without a single jingle
    const k = easeIO(t / (LOOP0 - S[6]));
    const top = V(lerp(0.02, 0.1, k), 1.16, 0.28);
    poseA(k < 0.6 ? top.clone().add(V(-0.05, 0, 0)) : top.clone().add(V(-0.05, 0, 0)).lerp(V(AX + 0.25, 0.95, 0.15), (k - 0.6) / 0.4), 'smile');
    poseB(top.clone().add(V(0.04, 0, 0)), 'strain');
    placeStrand(top, 0, 0.03, T);
    WIDE(k, -0.2, 0.0);
    pts.bell = project(strandBottom()); m = 0.3; beat = 0.3;
  }
  mood(m); tick(T, beat);
  return pts;
}
