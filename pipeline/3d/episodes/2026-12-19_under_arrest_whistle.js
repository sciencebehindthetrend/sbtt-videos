// TREND PHYSICS #25 — ILLIT "You're Under Arrest" dance challenge (point, raise an arm, BLOW A WHISTLE with a hip
// sway, ... finger guns; official challenge posted Oct 18 2026, Rising on maketrendai Dec 18: 2.2K videos/day, +17%).
// Signature: the line "You're under arrest!" + the whistle blow (+ finger guns).
// Physics of a pea whistle: breath leaves the mouthpiece as a thin jet aimed at a sharp edge; the jet is unstable and
// flips between going out of the window and into the chamber, thousands of times a second; each flip pushes on the
// air in the round chamber, which resonates (like blowing across a bottle, a Helmholtz resonator) and sets the pitch;
// smaller chamber = higher pitch. The pea whirls round the chamber and periodically chops/modulates the flow = the trill.
// Structure copied from the reference episode (S -> scene index -> state -> camera -> anchors).
import { THREE, V, ease, easeIO, clamp, lerp, scene, mat, glowMat, capsule, bone, makeHumanoid, makeArrow, COL, M,
  stage, park, mood, cam, project, tick } from '../kit.js';

const S = [0.0, 4.6, 7.85, 12.75, 18.25, 22.9], TOTAL = 27.85;   // scene starts = narration line starts
const BLOW0 = [1.4, 1.95], BLOW1 = [26.4, 26.95];                  // whistle blasts in the audio
export const CLOSE_START = 24.55;                                    // "And you? You're under arrest!"
const GUNS1 = 25.3;                                                  // "You're under arrest" (final)

// ---------------- whistle geometry (local: chamber centre at origin, mouthpiece toward -x) ----------------
const R = 0.4, D = 0.3, JY = 0.34, XE = -0.15, XK = 0.17, XM = -0.85;
const metal = mat('#ffd23f', { metalness: 0.55, roughness: 0.28, side: THREE.DoubleSide });
const backM = mat('#43256e', { roughness: 0.6, side: THREE.DoubleSide });
const glassM = new THREE.MeshStandardMaterial({ color: '#c8f4ff', transparent: true, opacity: 0.12, roughness: 0.05, depthWrite: false });
function makeWhistle(cut) {
  const g = new THREE.Group(); scene.add(g);
  const a0 = 135 * Math.PI / 180, a1 = 418 * Math.PI / 180, n = 44;
  for (let j = 0; j < n; j++) {
    const a = a0 + (a1 - a0) * (j + 0.5) / n, len = (R + 0.02) * (a1 - a0) / n * 1.08;
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.045, len, D), metal);
    b.position.set((R + 0.022) * Math.cos(a), (R + 0.022) * Math.sin(a), 0); b.rotation.z = a; b.castShadow = true; g.add(b);
  }
  const sh = new THREE.Shape(); sh.moveTo(XK, JY); sh.lineTo(0.27, JY + 0.05); sh.lineTo(0.25, JY - 0.07); sh.lineTo(XK, JY);
  const wedge = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: D, bevelEnabled: false }), metal);
  wedge.position.z = -D / 2; wedge.castShadow = true; g.add(wedge);
  const top = new THREE.Mesh(new THREE.BoxGeometry(XE - XM, 0.045, D), metal); top.position.set((XM + XE) / 2, R + 0.022, 0); g.add(top);
  const xb = -0.283;
  const bot = new THREE.Mesh(new THREE.BoxGeometry(xb - XM, 0.045, D), metal); bot.position.set((XM + xb) / 2, 0.283 - 0.022, 0); g.add(bot);
  [top, bot].forEach(m => m.castShadow = true);
  // back + front plates (front = glass on the cutaway)
  for (const z of [-D / 2 - 0.012, D / 2 + 0.012]) {
    const m = z < 0 ? (cut ? backM : metal) : (cut ? glassM : metal);
    const c = new THREE.Mesh(new THREE.CircleGeometry(R + 0.045, 48), m); c.position.z = z; g.add(c);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(XE - XM + 0.1, 0.165), m); p.position.set((XM + XE) / 2 - 0.05, R - 0.06, z); g.add(p);
  }
  // ring for a lanyard
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 8, 20), metal); loop.position.set(0.36, -0.36, 0); g.add(loop);
  return g;
}

// ---------------- giant cutaway whistle (scenes 1-4, 5a) ----------------
const WG = makeWhistle(true); WG.position.set(0.2, 0.98, 0);
const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.5, 16), mat('#8f6cd6')); ped.position.set(0, -0.62, 0); WG.add(ped);
const airM = new THREE.MeshBasicMaterial({ color: COL.cyan, transparent: true, opacity: 0, depthWrite: false });
const airDisc = new THREE.Mesh(new THREE.CircleGeometry(R * 0.97, 48), airM); airDisc.position.z = -D / 2 + 0.01; WG.add(airDisc);
const pea = new THREE.Mesh(new THREE.SphereGeometry(0.09, 24, 16), mat('#e8bf86', { roughness: 0.9 })); pea.castShadow = true; WG.add(pea);
// jet particles
const NP = 46, DT = 0.05, VJ = 0.9;
const pM = glowMat(COL.cyan, 1.1);
const parts = []; for (let j = 0; j < NP; j++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), pM.clone()); WG.add(p); parts.push(p); }
const hash = j => { const x = Math.sin(j * 127.1) * 43758.5453; return x - Math.floor(x); };
// jet state: amp A (flap), frequency f (visual slow-mo), chop(tE) -> 0..1 flow
function setJet(T, A, f, chop = () => 1, split = false) {
  const t0 = T - NP * DT;
  for (let j = 0; j < NP; j++) {
    const k = Math.floor(t0 / DT) + j + 1, tEm = k * DT, age = T - tEm, p = parts[j];
    const yj = JY + (hash(k) - 0.5) * 0.05, zj = (hash(k + 7) - 0.5) * 0.18;
    const tExit = tEm + (XE - XM) / VJ;            // time it leaves the channel
    const phase = Math.sin(2 * Math.PI * f * tExit);
    const side = split ? (k % 2 ? 1 : -1) : (phase >= 0 ? 1 : -1);
    let x, y, vis = 1;
    const s = age * VJ;                             // distance travelled
    if (s < XE - XM) { x = XM + s; y = yj; }
    else if (s < XK - XM) {
      x = XM + s; const u = (x - XE) / (XK - XE);
      y = yj + A * Math.pow(u, 1.4) * (split ? side * 0.6 * u : phase);
    } else {
      const s2 = s - (XK - XM);
      const yK = yj + (split ? side * 0.6 * A : A * phase);
      if (side > 0) { x = XK + s2 * 0.55; y = yK + s2 * 0.85; vis = clamp(1 - s2 / 0.55); }
      else {
        const r = Math.hypot(XK, yK) * 0.85, th0 = Math.atan2(yK, XK);
        const th = th0 - s2 / r; x = r * Math.cos(th); y = r * Math.sin(th); vis = clamp(1 - s2 / 0.8);
      }
    }
    vis *= clamp(age / 0.05) * chop(tExit);
    p.visible = vis > 0.04 && age >= 0; p.position.set(x, y, zj); p.scale.setScalar(0.4 + 0.6 * vis);
  }
}
// sound rings (half arcs) from a point, in world space
const ringPool = []; for (let j = 0; j < 7; j++) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 6, 48, Math.PI), new THREE.MeshBasicMaterial({ color: COL.yellow, transparent: true, opacity: 0, depthWrite: false }));
  scene.add(m); ringPool.push(m);
}
function setRings(T, center, period, speed, maxR, k = 1, gate = () => 1) {
  ringPool.forEach((m, j) => {
    const n = Math.floor(T / period) - j, age = T - n * period, r = 0.12 + speed * age;
    m.visible = k > 0 && r < maxR; m.position.copy(center); m.scale.setScalar(r);
    m.material.opacity = 0.85 * k * clamp(1 - r / maxR) * gate(n * period);
  });
}
const hideRings = () => ringPool.forEach(m => m.visible = false);

// bottle (scene 3)
const bottle = new THREE.Group(); scene.add(bottle); bottle.position.set(1.55, 0.08, 0);
{
  const pts = [[0, 0], [0.2, 0], [0.22, 0.05], [0.22, 0.5], [0.12, 0.66], [0.07, 0.72], [0.07, 0.86], [0.085, 0.88], [0.07, 0.9]].map(([x, y]) => new THREE.Vector2(x, y));
  const b = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), new THREE.MeshStandardMaterial({ color: '#7dffb0', transparent: true, opacity: 0.5, roughness: 0.05, metalness: 0.1, side: THREE.DoubleSide }));
  b.castShadow = true; bottle.add(b);
  const airB = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), new THREE.MeshBasicMaterial({ color: COL.cyan, transparent: true, opacity: 0, depthWrite: false }));
  airB.position.y = 0.3; airB.scale.y = 1.25; bottle.add(airB); bottle.air = airB;
}
const arrBlow = makeArrow(COL.cyan);

// ---------------- the officer (hook + close) ----------------
const A = makeHumanoid({ top: mat('#24306e'), bottom: mat('#1a2050') });
const capG = new THREE.Group(); A.head.add(capG);
{
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.15, 0.11, 32), mat('#1d2860')); crown.position.y = 0.13; crown.castShadow = true; capG.add(crown);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.152, 0.152, 0.035, 32), mat('#10163a')); band.position.y = 0.09; capG.add(band);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.018, 24, 1, false, -Math.PI / 2, Math.PI), M.ink); brim.position.set(0, 0.075, 0.12); brim.scale.set(1.25, 1, 0.9); capG.add(brim);
  const badge = new THREE.Mesh(new THREE.OctahedronGeometry(0.035, 0), glowMat(COL.yellow, 0.6)); badge.position.set(0, 0.14, 0.168); badge.scale.z = 0.4; capG.add(badge);
  capG.rotation.x = -0.12;
}
const chestBadge = new THREE.Mesh(new THREE.OctahedronGeometry(0.04, 0), glowMat(COL.yellow, 0.5)); chestBadge.scale.z = 0.4; scene.add(chestBadge);
const SW = makeWhistle(false); SW.scale.setScalar(0.11);
const lanyard = capsule(0.008, mat('#ff4d8d')); scene.add(lanyard);
const fingers = [0, 1].map(() => { const f = capsule(0.022, M.skin); scene.add(f); return f; });
const thumbs = [0, 1].map(() => { const f = capsule(0.018, M.skin); scene.add(f); return f; });
const miniRings = []; for (let j = 0; j < 4; j++) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.006, 6, 40, Math.PI * 0.7), new THREE.MeshBasicMaterial({ color: COL.yellow, transparent: true, opacity: 0, depthWrite: false }));
  scene.add(m); miniRings.push(m);
}

// pose: g = finger guns amount (0..1), b = whistle-blow amount (0..1), sway = hip sway phase
function officer(T, g, b, sway) {
  const hx = 0.06 * Math.sin(sway) * b;
  const pel = V(hx, 0.95, 0);
  const lUp = V(-0.42, 1.95, 0.05), rWh = V(0.05, 1.57, 0.2);
  const gunL = V(-0.24, 1.52, 0.4), gunR = V(0.24, 1.52, 0.4);
  const rest = [V(-0.3, 0.75, 0.05), V(0.3, 0.75, 0.05)];
  let hl = rest[0].clone().lerp(gunL, g), hr = rest[1].clone().lerp(gunR, g);
  hl.lerp(lUp, b); hr.lerp(rWh, b);
  const j = A.pose({ pelvis: pel, feet: [V(-0.15, 0.1, 0.03), V(0.15, 0.1, 0.03)], hands: [hl, hr], face: b > 0.5 ? 'wow' : 'smile',
    elbowHint: sg => V(sg, -0.5, -0.3) });
  chestBadge.position.copy(j.chest).add(V(-0.1, -0.08, 0.16));
  // whistle: hangs on the chest, or in the mouth while blowing
  const hang = j.chest.clone().add(V(0.02, -0.16, 0.2)), mouth = j.head.clone().add(V(0.0, -0.075, 0.2));
  SW.position.copy(hang.clone().lerp(mouth, b));
  SW.rotation.set(0, lerp(0, -Math.PI / 2 + 0.55, b), lerp(Math.PI / 2, 0, b));
  bone(lanyard, j.chest.clone().add(V(0, 0.05, 0.12)), SW.position.clone());
  // finger guns: index forward, thumb up
  [hl, hr].forEach((h, i) => {
    const show = g > 0.6 && !(i === 1 && b > 0.3) && !(i === 0 && b > 0.3);
    fingers[i].visible = thumbs[i].visible = show;
    if (show) { const sg = i ? 1 : -1; bone(fingers[i], h, h.clone().add(V(-sg * 0.07, 0.03, 0.09))); bone(thumbs[i], h, h.clone().add(V(0, 0.07, 0.02))); }
  });
  return j;
}

function hideAll() {
  A.setVisible(false); SW.visible = false; lanyard.visible = false; chestBadge.visible = false;
  fingers.forEach(f => f.visible = false); thumbs.forEach(f => f.visible = false); miniRings.forEach(m => m.visible = false);
  WG.visible = false; bottle.visible = false; arrBlow.visible = false; hideRings();
  stage.visible = true; park.visible = true; WG.scale.setScalar(1); airM.opacity = 0; pea.visible = false;
}

const HOOKCAM = [2.6, 0.0, 0.04, 0, 1.58, 0];   // dist, az, el, tx, ty, tz  (close-up: officer + whistle)
const W2 = (x, y, z = 0) => WG.localToWorld(V(x, y, z));

export function renderAt(T) {
  let i = 0; for (let j = 0; j < S.length; j++) if (S[j] <= T) i = j;
  const t = T - S[i], L = (i + 1 < S.length ? S[i + 1] : TOTAL) - S[i];
  const pts = { scene: i };
  hideAll();
  let beat = 0, m = 0;

  if (i === 0 || (i === 5 && T >= CLOSE_START)) {
    // ---- the officer: "You're under arrest!" (finger guns) + whistle blast ----
    A.setVisible(true); SW.visible = true; lanyard.visible = true; chestBadge.visible = true;
    const blow = i === 0 ? BLOW0 : BLOW1;
    const bk = clamp((T - (blow[0] - 0.12)) / 0.12) * clamp((blow[1] + 0.15 - T) / 0.15);
    let g;
    if (i === 0) g = T < blow[0] ? 1 : clamp(1 - (T - blow[1]) / 0.3) * 0;   // guns at the start, then relaxed
    else g = T < GUNS1 ? clamp((T - CLOSE_START) / 0.2) * 0.75 : (T < blow[0] - 0.1 ? 1 : (T > blow[1] ? clamp((T - blow[1]) / 0.25) : 0));
    if (i === 0 && T < 0.05) g = 1;
    const j = officer(T, g, bk, T * 22);
    pts.mode = bk > 0.3 ? 'blow' : (g > 0.6 ? 'guns' : 'q');
    SW.updateMatrixWorld(true);
    if (bk > 0.3) {     // little sound rings from the whistle
      const c = SW.localToWorld(V(0.03, 0.45, 0));
      miniRings.forEach((r, q) => {
        const age = ((T * 3 + q / 4) % 1), rr = 0.03 + 0.22 * age;
        r.visible = true; r.position.copy(c); r.scale.setScalar(rr); r.material.opacity = 0.9 * (1 - age) * bk; r.rotation.z = 0.2;
      });
    }
    beat = bk;
    m = bk > 0.3 ? 0.5 : 0.1;
    if (i === 0) {
      if (T < 2.0) { const k = ease(T / 2.0); cam(lerp(HOOKCAM[0], 2.35, k), 0, HOOKCAM[2], 0, HOOKCAM[4], 0); }
      else {   // question: push in on the whistle, then orbit to the side
        const k = easeIO((T - 2.0) / 1.4), k2 = easeIO((T - 3.3) / 1.3);
        const wp = SW.position;
        cam(lerp(2.35, 3.3, k), lerp(0, 0.6, k2), lerp(0.04, 0.12, k), 0, lerp(1.58, 1.52, k), 0);
      }
    } else {
      const loop = T > TOTAL - 0.9;
      if (!loop) { const k = ease((T - CLOSE_START) / 2.0); cam(lerp(2.9, 2.4, k), lerp(-0.25, 0.05, k), 0.04, 0, 1.58, 0); }
      else { const k = ease((T - (TOTAL - 0.9)) / 0.8); cam(lerp(2.4, HOOKCAM[0], k), lerp(0.05, 0, k), 0.04, 0, 1.58, 0); }
    }
    pts.face = project(j.head.clone().add(V(0, 0.3, 0)));
    pts.whistle = project(SW.position.clone());
  } else {
    // ---- the giant cutaway whistle ----
    WG.visible = true; WG.updateMatrixWorld(true); bottle.updateMatrixWorld(true);
    const F = 1.6;   // slow-motion flap frequency (real: thousands per second)
    if (i === 1) {
      const A0 = 0;
      setJet(T, A0, F, () => 1, true);
      const k = easeIO(t / L);
      cam(lerp(6.2, 5.3, k), lerp(-0.18, 0.12, k), lerp(0.12, 0.06, k), -0.02, 1.0, 0);
      pts.edge = project(W2(XK + 0.05, JY + 0.02));
      pts.jet = project(W2(-0.55, JY - 0.02));
      pts.mouth = project(W2(XM, JY));
      pts.showEdge = t > 1.2;
      m = -0.1;
    } else if (i === 2) {
      const amp = 0.05 * clamp(t / 0.6);
      setJet(T, amp, F);
      const ph = Math.sin(2 * Math.PI * F * (T - (XK - XM) / VJ + (XK - XE) / VJ));
      airM.opacity = 0.12 + 0.12 * Math.sin(2 * Math.PI * F * (T - 0.35));
      const k = easeIO(t / L);
      const tgt = W2(0.0, JY - 0.02);
      cam(lerp(3.6, 3.0, k), lerp(-0.3, 0.3, k), lerp(0.1, 0.18, k), tgt.x - 0.08, tgt.y - 0.12, 0);
      // OUT / IN label anchors follow the side the jet currently goes
      pts.out = project(W2(XK + 0.15, JY + 0.3));
      pts.inn = project(W2(XK - 0.08, JY - 0.32));
      // which side are particles reaching the edge on right now?
      const tExitAtEdge = T - (XK - XE) / VJ;
      pts.side = Math.sin(2 * Math.PI * F * tExitAtEdge) >= 0 ? 'out' : 'in';
      beat = 0.5 + 0.5 * Math.sin(2 * Math.PI * F * T);
      m = 0.3;
    } else if (i === 3) {
      setJet(T, 0.05, F);
      airM.opacity = 0.18 + 0.2 * Math.max(0, Math.sin(2 * Math.PI * F * (T - 0.35)));
      setRings(T, W2(0.02, R + 0.04, 0.16), 1 / F, 0.55, 1.0, t < 3.0 ? 1 : clamp(1 - (t - 3.0) / 0.4));
      bottle.visible = true;
      const kb = easeIO((t - 2.6) / 1.2);
      if (t > 2.9) {
        const top = bottle.localToWorld(V(0, 0.9, 0));
        arrBlow.set(top.clone().add(V(-0.42, 0.1, 0.05)), top.clone().add(V(0.05, 0.03, 0.05)));
        bottle.air.material.opacity = 0.15 + 0.2 * Math.max(0, Math.sin(2 * Math.PI * 2.2 * T));
        if (t > 3.3) setRings(T, top.clone().add(V(0, 0.02, 0.05)), 0.4, 0.5, 0.7, clamp((t - 3.3) / 0.3));
        pts.bottle = project(bottle.localToWorld(V(0, 1.15, 0)));
      }
      cam(lerp(5.3, 3.4, kb), lerp(0.08, -0.08, easeIO(t / L)), 0.08, lerp(0, 1.4, kb), lerp(1.02, 0.8, kb), 0);
      pts.air = project(W2(0, -0.05));
      pts.ring = project(W2(0.02, R + 0.45));
      m = 0.5;
    } else if (i === 4) {
      pea.visible = true;
      // pea whirls clockwise round the chamber; when it passes the top it blocks the jet
      const om = 2 * Math.PI * 0.75;
      const ang = (Math.PI / 2 + 0.5) - om * t;
      pea.position.set(0.27 * Math.cos(ang), 0.27 * Math.sin(ang), 0);
      pea.rotation.z = ang * 3;
      const near = tt => { const a = (Math.PI / 2 + 0.5) - om * (tt - S[4]); const d = Math.atan2(Math.sin(a - 1.85), Math.cos(a - 1.85)); return 1 - 0.85 * Math.exp(-(d * d) / 0.18); };
      setJet(T, 0.05, F, near);
      airM.opacity = (0.12 + 0.15 * Math.max(0, Math.sin(2 * Math.PI * F * (T - 0.35)))) * near(T);
      setRings(T, W2(0.02, R + 0.04, 0.16), 1 / F, 0.55, 1.0, 1, near);
      pts.chop = near(T) < 0.5;
      pts.pea = project(pea.getWorldPosition(V(0, 0, 0)).add(V(0, -0.17, 0)));
      const k = easeIO(t / L);
      cam(lerp(4.8, 5.4, k), lerp(0.4, -0.35, k), lerp(0.2, 0.08, k), 0, 1.0, 0);
      pts.trillK = near(T);
      m = 0.6;
      beat = 1 - near(T);
    } else {
      // 5a: smaller chamber = higher pitch (rings come faster and closer)
      const k = easeIO((t - 0.25) / 0.9);
      WG.scale.setScalar(lerp(1, 0.6, k));
      WG.position.set(lerp(0.2, 0.12, k), lerp(0.98, 1.0, k), 0); WG.updateMatrixWorld(true);
      setJet(T, 0.05, lerp(1.6, 2.8, k));
      airM.opacity = 0.15;
      setRings(T, W2(0.02, R + 0.04, 0.16), 1 / lerp(1.6, 3.4, k), lerp(0.55, 0.65, k), 0.95);
      cam(lerp(5.2, 4.0, k), lerp(-0.1, 0.1, easeIO(t / 1.65)), 0.08, 0, 1.02, 0);
      pts.small = project(W2(-0.1, -R - 0.15));
      pts.k = k;
      m = 0.7;
    }
  }
  mood(m);
  tick(T, beat);
  return pts;
}
