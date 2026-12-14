// TREND PHYSICS #20 — "Copy the Monkey" challenge (toss a stuffed monkey, everyone freezes in the pose it lands in).
// Physics: mid-air the toy spins and flails, but its center of mass follows a smooth parabola (gravity gives every part
// the same acceleration, so spinning can't bend it). On landing the body is stopped by the floor, the floppy limbs keep
// moving (inertia) and flop into a random pose. A slightly different toss = different spin = a totally different pose.
// Structure copied from the reference episode (S -> scene index -> state -> camera -> anchors).
import { THREE, V, ease, easeIO, clamp, lerp, scene, mat, glowMat, capsule, makeHumanoid, COL, M,
  stage, park, mood, cam, project, tick } from '../kit.js';

const S = [0.0, 4.098, 10.051, 14.725, 19.931, 24.839], TOTAL = 29.274;   // scene starts = narration line starts

// ---------------- the stuffed monkey ----------------
const FUR = mat('#8a5a34', { roughness: 0.9 }), FACE = mat('#f2c79a', { roughness: 0.85 });
const MS = 1.3;                                  // monkey scale (a big plush, ~0.7 m)
const ARM = 0.2, LEG = 0.17;
function makeMonkey(scarfCol) {
  const g = new THREE.Group(); scene.add(g);
  const inner = new THREE.Group(); inner.scale.setScalar(MS); g.add(inner);
  const sph = (r, m, p, s) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), m); o.position.copy(p); if (s) o.scale.set(...s); o.castShadow = true; inner.add(o); return o; };
  sph(1, FUR, V(0, 0, 0), [0.12, 0.15, 0.11]);
  sph(1, FACE, V(0, -0.015, 0.065), [0.08, 0.105, 0.05]);
  const head = new THREE.Group(); head.position.set(0, 0.215, 0); inner.add(head);
  const hs = (r, m, p, s) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), m); o.position.copy(p); if (s) o.scale.set(...s); o.castShadow = true; head.add(o); return o; };
  hs(0.105, FUR, V(0, 0, 0));
  hs(1, FACE, V(0, -0.025, 0.07), [0.075, 0.06, 0.045]);
  hs(1, FACE, V(0, 0.035, 0.075), [0.07, 0.04, 0.03]);
  for (const sg of [-1, 1]) {
    hs(0.045, FUR, V(sg * 0.105, 0.015, -0.005));
    hs(1, FACE, V(sg * 0.118, 0.015, 0.012), [0.026, 0.03, 0.012]);
    hs(0.017, M.ink, V(sg * 0.035, 0.035, 0.1));
    hs(0.006, M.white, V(sg * 0.035 - 0.006, 0.042, 0.114));
  }
  const sm = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.006, 8, 20, Math.PI), M.ink);
  sm.rotation.z = Math.PI; sm.position.set(0, -0.03, 0.113); head.add(sm);
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.028, 10, 32), glowMat(scarfCol, 0.35));
  scarf.rotation.x = Math.PI / 2; scarf.position.set(0, 0.135, 0); inner.add(scarf);
  // tail
  const tp = []; for (let k = 0; k <= 12; k++) { const a = k / 12; tp.push(V(0.1 * Math.sin(a * 4), -0.1 + 0.18 * a, -0.1 - 0.12 * Math.sin(a * 2.5))); }
  const tail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tp), 40, 0.018, 8, false), FUR); tail.castShadow = true; inner.add(tail);
  // limbs: pivots [armL, armR, legL, legR]; side -1 = -x
  const piv = [], tips = [];
  const defs = [[-1, V(-0.1, 0.07, 0), ARM], [1, V(0.1, 0.07, 0), ARM], [-1, V(-0.065, -0.11, 0.02), LEG], [1, V(0.065, -0.11, 0.02), LEG]];
  for (const [sg, p, L] of defs) {
    const pv = new THREE.Group(); pv.position.copy(p); inner.add(pv);
    const c = capsule(0.034, FUR); c.scale.set(1, L, 1); c.position.y = -L / 2; pv.add(c);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), FACE); tip.position.y = -L - 0.01; tip.castShadow = true; pv.add(tip);
    pv.userData.sg = sg; piv.push(pv); tips.push(tip);
  }
  const mk = { g, piv, tips, head };
  // ang = [[out, fwd] x4] in rad; out = away from the body, fwd = toward the viewer
  mk.pose = (pos, spin, ang, yaw = 0) => {
    g.position.copy(pos); g.rotation.set(0, yaw, spin);
    ang.forEach(([o, f], k) => piv[k].rotation.set(-f, 0, o * piv[k].userData.sg));
    g.updateMatrixWorld(true);
  };
  mk.tipW = k => tips[k].getWorldPosition(new THREE.Vector3());
  mk.headW = () => head.getWorldPosition(new THREE.Vector3()).add(V(0, 0.08, 0));
  return mk;
}
const mkA = makeMonkey(COL.yellow), mkB = makeMonkey(COL.cyan);

// ---------------- the toss (real physics, shown in slow motion) ----------------
const G = 9.81, P0 = V(-0.62, 1.38, 0.35), APEX = 2.15, YL = 0.3, XL = 0.2;
const VY = Math.sqrt(2 * G * (APEX - P0.y)), TUP = VY / G, TF = TUP + Math.sqrt(2 * (APEX - YL) / G), VX = (XL - P0.x) / TF;
const flightPos = (u, dx = 0) => V(P0.x + dx + VX * u, P0.y + VY * u - 0.5 * G * u * u, P0.z);
const FINAL_A = [[1.5, 0.05], [2.75, 0.1], [0.35, 1.35], [1.05, 1.25]];          // arm out, arm UP, leg fwd, leg kicked out
const FINAL_B = [[0.35, 0.6], [1.2, 0.2], [2.3, 0.4], [0.25, 1.3]];
const SPIN_A = -2 * Math.PI + 0.12, SPIN_B = -2 * Math.PI * 1.13 + 0.12;
function airAng(u, ph = 0) {
  const b = [[1.3, 0.2], [1.3, 0.2], [0.5, 0.5], [0.5, 0.5]];
  return b.map(([o, f], k) => [o + 0.75 * Math.sin(10 * u + k * 1.7 + ph), f + 0.35 * Math.sin(8 * u + k * 2.3 + ph)]);
}
// monkey state at flight time u (s); after landing tau = u - TF: body stopped, limbs keep swinging then settle
function tossState(u, variant = 0) {
  const fin = variant ? FINAL_B : FINAL_A, spinTot = variant ? SPIN_B : SPIN_A, ph = variant ? 0.9 : 0;
  if (u <= TF) return { pos: flightPos(u, 0), spin: spinTot * u / TF, ang: airAng(u, ph), landed: false };
  const tau = u - TF, a0 = airAng(TF, ph), dmp = Math.exp(-2.6 * tau) * Math.cos(5.5 * tau);
  const ang = fin.map(([o, f], k) => [o + (a0[k][0] - o) * dmp, f + (a0[k][1] - f) * dmp]);
  const sq = 0.035 * Math.exp(-8 * tau) * Math.sin(14 * tau);
  return { pos: V(XL, YL - sq, P0.z), spin: spinTot, ang, landed: true, tau };
}

// ---------------- the family ----------------
const A = makeHumanoid();                                                 // thrower
const B = makeHumanoid({ top: mat('#ff4d8d'), bottom: mat('#2b2b46') });
const K = makeHumanoid({ kid: true });
const PEOPLE = [[A, -0.9, -0.45, 1], [K, 0.05, -0.75, 0.55], [B, 0.95, -0.45, 1]];
// copy k: 0 = standing, looking up at the monkey; 1 = frozen in the monkey's pose. throwK: thrower's arms up
function posePeople(T, copyK, throwK = 0) {
  for (const [h, x, z, s] of PEOPLE) {
    const k = copyK, pelY = 0.08 + 0.86 * s;
    const pel = V(x - 0.05 * s * k, pelY - 0.02 * s * k, z);
    const chestY = pelY + 0.5 * s;
    const relaxL = V(x - 0.3 * s, pelY + 0.05 * s, z + 0.08), relaxR = V(x + 0.3 * s, pelY + 0.05 * s, z + 0.08);
    let hL = relaxL.clone().lerp(V(x - 0.8 * s, chestY + 0.02 * s, z + 0.05), k);
    let hR = relaxR.clone().lerp(V(x + 0.3 * s, chestY + 0.6 * s, z + 0.05), k);
    if (h === A && throwK > 0) { hL.lerp(V(x + 0.05, chestY + 0.45, z + 0.35), throwK); hR.lerp(V(x + 0.25, chestY + 0.45, z + 0.35), throwK); }
    const fL = V(x - 0.15 * s, 0.11, z + 0.03), fR = V(x + 0.15 * s, 0.11, z + 0.03).lerp(V(x + 0.5 * s, 0.11 + 0.3 * s, z + 0.12), k);
    const bob = 0.008 * Math.sin(T * 2 + x * 3) * (1 - k);
    h.pose({ pelvis: pel.add(V(0, bob, 0)), feet: [fL, fR], hands: [hL, hR], face: k > 0.5 ? 'strain' : 'wow',
      headRot: [-0.35 * (1 - k), 0], kneeHint: V(0, 0, 1),
      elbowHint: sg => sg > 0 ? V(1, -0.3, 0.2) : V(-1, -0.3 + 0.8 * k, 0.2) });
  }
}
const setPeople = v => PEOPLE.forEach(p => p[0].setVisible(v));

// ---------------- props: CoM dot + arc trail, gravity arrows, launch pads ----------------
const dot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 16), glowMat(COL.yellow, 1.6)); scene.add(dot);
const dotRing = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 8, 40), glowMat(COL.yellow, 1.6)); scene.add(dotRing);
function arcTube(dx, col, r) {
  const pts = []; for (let k = 0; k <= 80; k++) pts.push(flightPos(TF * k / 80, dx).add(V(0, 0, 0.12)));
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, r, 8, false);
  const m = new THREE.Mesh(g, glowMat(col, 1.3)); scene.add(m); m.userData.n = g.index.count; return m;
}
const arc = arcTube(0, COL.yellow, 0.022);
function slimArrow(col) {
  const g = new THREE.Group(), m = glowMat(col, 0.6);
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1, 12), m), tp = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.1, 16), m);
  g.add(sh, tp); scene.add(g);
  g.set = (from, to) => {
    const d = new THREE.Vector3().subVectors(to, from), L = d.length();
    if (L < 0.03) { g.visible = false; return; }
    g.visible = true; g.position.copy(from); g.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
    const sl = Math.max(0.01, L - 0.1); sh.scale.y = sl; sh.position.y = sl / 2; tp.position.y = sl + 0.05;
  };
  return g;
}
const gArr = [0, 1, 2, 3, 4].map(() => slimArrow(COL.pink));
const vArr = [0, 1, 2, 3].map(() => slimArrow(COL.cyan));
const pads = [-1, 1].map(sg => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.05, 32), glowMat(sg < 0 ? COL.yellow : COL.cyan, 0.8)); scene.add(p); return p; });

// ---------------- per-frame ----------------
export function renderAt(T) {
  let i = 0; for (let j = 0; j < S.length; j++) if (S[j] <= T) i = j;
  const t = T - S[i], L = (i + 1 < S.length ? S[i + 1] : TOTAL) - S[i];
  const pts = {};
  let m = 0, st, stB = null, c, copyK = 0, throwK = 0;
  gArr.forEach(a => a.visible = false); vArr.forEach(a => a.visible = false);
  dot.visible = dotRing.visible = false; arc.visible = false; pads.forEach(p => p.visible = false);
  mkB.g.visible = false; mkA.g.visible = true;
  setPeople(i !== 4); stage.visible = true; park.visible = true;

  const U0 = 0.36;                                   // hook: monkey near the top of its flight
  const loopOut = i === 5 && t > L - 0.9;
  const hookCam = u => { const p = flightPos(u); return [3.3, 0.12, 0.08, p.x + 0.05, p.y - 0.02, p.z]; };

  if (i === 0) {
    const u = U0 + 0.8 * t;
    st = tossState(u);
    const tl = (TF - U0) / 0.8;                       // landing time in the hook
    copyK = ease((t - tl - 0.7) / 0.35);
    if (t < tl) { const k = t / tl; const p = st.pos; const h = hookCam(U0); c = [lerp(h[0], 3.4, k), lerp(h[1], 0.2, k), 0.08, lerp(h[3], p.x, k), lerp(h[4], p.y + 0.1, k), P0.z]; }
    else { const k = easeIO((t - tl) / 1.6); c = [lerp(3.4, 7.4, k), lerp(0.2, 0.1, k), lerp(0.08, 0.1, k), lerp(XL, 0.05, k), lerp(YL + 0.1, 0.92, k), lerp(P0.z, 0.0, k)]; }
    pts.tl = tl; m = 0.25;
  } else if (i === 1) {
    const u = TF * clamp((t - 0.4) / 4.8) + 0.25 * clamp(t - 5.2);
    st = tossState(u);
    throwK = 1 - ease((t - 0.3) / 0.6);
    arc.visible = true; arc.geometry.setDrawRange(0, Math.floor(arc.userData.n * clamp(u / TF) / 6) * 6);
    dot.visible = dotRing.visible = true; dot.position.copy(st.pos).add(V(0, 0, 0.16)); dotRing.position.copy(dot.position);
    dotRing.scale.setScalar(1 + 0.3 * Math.max(0, Math.sin(T * 7)));
    const k = easeIO(t / L);
    c = [lerp(7.4, 8.6, k), lerp(-0.25, 0.25, k), lerp(0.05, 0.12, k), -0.2, lerp(1.25, 1.1, k), 0.1];
    pts.u = u; m = 0;
  } else if (i === 2) {
    const u = TF * lerp(0.12, 0.85, t / L);
    st = tossState(u);
    arc.visible = true; arc.geometry.setDrawRange(0, arc.userData.n);
    dot.visible = true; dot.position.copy(st.pos).add(V(0, 0, 0.16));
    const ka = ease((t - 0.5) / 0.5);
    mkA.pose(st.pos, st.spin, st.ang);
    const parts = [mkA.headW(), mkA.tipW(0), mkA.tipW(1), mkA.tipW(2), mkA.tipW(3)];
    parts.forEach((p, k) => { const kk = ease((t - 0.5 - 0.12 * k) / 0.4); if (kk > 0) gArr[k].set(p.clone().add(V(0, 0, 0.12)), p.clone().add(V(0, -0.34 * kk, 0.12))); });
    const k = easeIO(clamp(t / 2.2)), p = st.pos;
    c = [lerp(5.0, 3.6, k), lerp(0.3, -0.1, k), 0.06, lerp(-0.1, p.x, k), lerp(1.45, p.y - 0.05, k), P0.z];
    if (t > 2.2) { const k2 = easeIO((t - 2.2) / (L - 2.2)); c = [lerp(3.6, 3.9, k2), lerp(-0.1, 0.25, k2), 0.06, p.x, p.y - 0.05, P0.z]; }
    pts.ka = ka; m = -0.2;
  } else if (i === 3) {
    // slow-motion landing: last bit of flight, then body stops while the limbs keep swinging
    const u = t < 1.0 ? lerp(TF - 0.12, TF, t / 1.0) : TF + (t - 1.0) * 0.5;
    st = tossState(u);
    if (st.landed && st.tau < 1.4) {
      // velocity arrows on the limb tips (they keep moving)
      const dt = 0.03, s2 = tossState(u + dt);
      mkA.pose(s2.pos, s2.spin, s2.ang); const nxt = [0, 1, 2, 3].map(k => mkA.tipW(k));
      mkA.pose(st.pos, st.spin, st.ang); const now = [0, 1, 2, 3].map(k => mkA.tipW(k));
      const fade = 1 - clamp((st.tau - 0.9) / 0.5);
      now.forEach((p, k) => { const d = nxt[k].clone().sub(p).multiplyScalar(1 / dt); const sp = d.length(); if (sp > 0.05) vArr[k].set(p.clone().add(V(0, 0, 0.1)), p.clone().add(V(0, 0, 0.1)).addScaledVector(d.normalize(), Math.min(0.45, 0.12 + 0.12 * sp) * fade)); });
    }
    const k = easeIO(clamp(t / L));
    c = [lerp(3.2, 2.6, k), lerp(-0.5, 0.35, k), lerp(0.18, 0.08, k), XL, Math.max(YL + 0.12, st.pos.y + 0.05), P0.z];
    pts.landed = st.landed; pts.tau = st.tau || 0; m = 0.15;
  } else if (i === 4) {
    // two tosses, a tiny bit more spin on the right one
    const u = TF * clamp((t - 0.3) / 2.6) + 0.5 * clamp(t - 2.9);
    st = tossState(u, 0); stB = tossState(u, 1);
    const DX = 0.62;
    st.pos.x -= DX; stB.pos.x += DX;
    mkB.g.visible = true;
    pads.forEach((p, k) => { p.visible = true; p.position.set(P0.x + (k ? DX : -DX), 0.1, P0.z); });
    const k = easeIO(clamp(t / L));
    c = [lerp(8.8, 8.4, k), lerp(0.18, -0.12, k), lerp(0.08, 0.12, k), -0.2, 1.22, 0.2];
    if (t > 2.9) { const k2 = easeIO((t - 2.9) / 1.2); c = [lerp(c[0], 7.2, k2), lerp(c[1], 0, k2), lerp(c[2], 0.16, k2), lerp(-0.2, 0.2, k2), lerp(1.22, 0.55, k2), 0.3]; }
    pts.u = u; m = -0.45;
  } else {
    st = tossState(TF + 3);
    copyK = ease((t - 0.9) / 0.35);
    if (loopOut) {
      const k = easeIO((t - (L - 0.9)) / 0.9);
      copyK = 1 - ease(k / 0.5);
      throwK = 1 - k;
      const u = U0 * k; st = tossState(u);
      if (k < 0.02) st = tossState(TF + 3);
      c = [lerp(7.4, hookCam(U0)[0], k), lerp(0.1, 0.12, k), lerp(0.1, 0.08, k), lerp(0.05, hookCam(U0)[3], k), lerp(0.92, hookCam(U0)[4], k), lerp(0, P0.z, k)];
    } else {
      const k = easeIO(clamp(t / (L - 0.9)));
      c = [lerp(6.6, 7.4, k), lerp(-0.2, 0.1, k), lerp(0.14, 0.1, k), 0.05, 0.92, 0.0];
    }
    m = 0.4;
  }
  if (i !== 1) arc.visible = arc.visible && i === 2;
  posePeople(T, copyK, throwK);
  mkA.pose(st.pos, st.spin, st.ang);
  if (stB) mkB.pose(stB.pos, stB.spin, stB.ang);

  mood(m);
  tick(T, Math.max(0, Math.cos(Math.PI * 2 * T / 0.5)) ** 4);
  cam(...c);

  // ---------- 2D anchors ----------
  pts.mk = project(st.pos); pts.mkHead = project(mkA.headW());
  pts.dot = project(dot.position);
  if (stB) { pts.lA = project(st.pos.clone().add(V(0, 0.48, 0))); pts.lB = project(stB.pos.clone().add(V(0, 0.48, 0))); pts.mkB = project(stB.pos); pts.padA = project(pads[0].position); pts.padB = project(pads[1].position); }
  if (i === 3) { pts.hand = project(mkA.tipW(1)); pts.body = project(st.pos); }
  if (i === 1) pts.apex = project(flightPos(TUP).add(V(0, 0, 0.12)));
  pts.copyK = copyK; pts.loopOut = loopOut;
  return pts;
}
