// TREND PHYSICS #32 — the "Merry Christmas candle game" (Christmas party game: a row of tea lights on a table, you try
// to blow out as many as you can in one breath just by SAYING "Merry Christmas" at them; popularised on TikTok in Dec
// 2024 (Demi Moore & daughters, Marie Claire 28 Dec 2024), back in the Dec 2026 Christmas party-game wave: vidIQ
// outliers @denise.rodri "Merry Christmas Candle Game.. rating each family member" 140K = 47x median, Dec 24 2026).
// Signature: "Merry Christmas!" said at the row of candles, candles going out one by one.
// Physics: a candle flame burns wax vapour rising from the wick; air pushing it off the wick faster than it can burn
// back blows it out. "Merry" = voiced sounds, little airflow (the M goes out through the nose). "Christmas": the K is
// a burst (pressure builds behind the tongue and pops out), the S squeezes air through a narrow gap = a fast jet.
// A jet spreads and slows with distance, so the far candles survive. Lean in = the candles meet the jet while it is fast.
// 2D layer: episodes/2026-12-26_merry_christmas_candle_game.py
import { THREE, V, ease, easeIO, clamp, lerp, scene, mat, glowMat, makeHumanoid, makeArrow, COL,
  stage, park, mood, cam, project, tick } from '../kit.js';

const S = [0.0, 4.005, 7.562, 12.356, 16.275, 21.133, 25.181], TOTAL = 29.914;
export const LOOP0 = TOTAL - 0.9;

// ---------------- set: table + Christmas tree ----------------
const TOP = 0.9;
const set = new THREE.Group(); scene.add(set);
{
  const wood = mat('#8a5a3a', { roughness: 0.6 });
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.05, 1.75), wood); top.position.set(0, TOP - 0.025, 0.05);
  top.castShadow = top.receiveShadow = true; set.add(top);
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.006, 1.7), mat('#d8213a', { roughness: 0.8 }));
  cloth.position.set(0, TOP + 0.003, 0.05); cloth.receiveShadow = true; set.add(cloth);
  for (const [x, z] of [[-0.34, -0.75], [0.34, -0.75], [-0.34, 0.85], [0.34, 0.85]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, TOP - 0.05, 0.06), wood); leg.position.set(x, (TOP - 0.05) / 2, z); leg.castShadow = true; set.add(leg);
  }
  const tx = 1.05, tz = -1.1;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.3, 8), mat('#6b4226')); trunk.position.set(tx, 0.15, tz); set.add(trunk);
  [[0.62, 0.85, 0.62], [0.5, 0.75, 1.1], [0.34, 0.62, 1.55]].forEach(([r, h, y]) => {
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 9), mat('#2fae7a', { flatShading: true, roughness: 0.8 }));
    c.position.set(tx, y, tz); c.castShadow = true; set.add(c);
  });
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), glowMat(COL.yellow, 1.2)); star.position.set(tx, 1.92, tz); set.add(star);
  const oc = [COL.pink, COL.cyan, COL.yellow, COL.orange, COL.purple];
  for (let k = 0; k < 18; k++) {
    const y = 0.4 + (k % 9) * 0.15, r = 0.56 - (y - 0.3) * 0.33, a = k * 2.4;
    const o = new THREE.Mesh(new THREE.SphereGeometry(0.038, 12, 8), glowMat(oc[k % 5], 0.7));
    o.position.set(tx + Math.cos(a) * r * 0.9, y, tz + Math.abs(Math.sin(a)) * r * 0.9 + 0.03); set.add(o);
  }
}

// ---------------- the player: leaning over the table end, facing +z down the row ----------------
const P = makeHumanoid({ top: mat('#2a9d5c'), bottom: mat('#3946a8') });
const hat = new THREE.Group(); scene.add(hat);
{
  const red = mat('#e0213a', { roughness: 0.7 }), fur = mat('#ffffff', { roughness: 0.95 });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.3, 24), red); cone.position.set(0, 0.17, 0); cone.rotation.x = -0.35; cone.castShadow = true; hat.add(cone);
  const brim = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.035, 12, 32), fur); brim.rotation.x = Math.PI / 2; brim.position.y = 0.03; hat.add(brim);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), fur); pom.position.set(0, 0.3, -0.1); hat.add(pom);
}
const HR = 0.15;
function player(lean, face, dz = 0) {
  const pelvis = V(0, 0.9, -1.08 + dz);
  const j = P.pose({ pelvis, feet: [V(-0.13, 0.08, -1.12 + dz), V(0.13, 0.08, -1.12 + dz)],
    hands: [V(-0.27, TOP + 0.04, -0.66 + dz * 0.5), V(0.27, TOP + 0.04, -0.66 + dz * 0.5)],
    lean, face, headRot: [0.12, 0], kneeHint: V(0, 0, 1), elbowHint: sg => V(sg, -0.2, -0.4) });
  hat.position.copy(j.head).add(V(0, HR * 0.72, -0.02));
  const mouth = j.head.clone().add(V(0, -HR * 0.42, HR * 0.95));
  const nose = j.head.clone().add(V(0, -HR * 0.06, HR * 1.05));
  return { head: j.head, mouth, nose };
}

// ---------------- tea lights ----------------
const NC = 6, CZ = [-0.42, -0.18, 0.06, 0.3, 0.54, 0.78];
function glowTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,220,140,1)'); r.addColorStop(0.35, 'rgba(255,170,60,0.45)'); r.addColorStop(1, 'rgba(255,120,20,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
}
const GT = glowTex();
const candles = CZ.map(z => {
  const g = new THREE.Group(); g.position.set(0, TOP + 0.006, z); scene.add(g);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.035, 28), mat('#d9dde6', { metalness: 0.8, roughness: 0.25 }));
  cup.position.y = 0.0175; cup.castShadow = true; g.add(cup);
  const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.041, 0.006, 28), mat('#fff7ea', { roughness: 0.4 })); wax.position.y = 0.033; g.add(wax);
  const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.014, 6), mat('#201510')); wick.position.y = 0.042; g.add(wick);
  const fl = new THREE.Group(); fl.position.y = 0.046; g.add(fl);
  const outer = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: '#ffad33', transparent: true, opacity: 0.95 }));
  outer.scale.set(0.014, 0.036, 0.014); outer.position.y = 0.028; fl.add(outer);
  const core = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), new THREE.MeshBasicMaterial({ color: '#fff4c2' }));
  core.scale.set(0.007, 0.018, 0.007); core.position.y = 0.016; fl.add(core);
  const blue = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), new THREE.MeshBasicMaterial({ color: '#4aa8ff', transparent: true, opacity: 0.8 }));
  blue.scale.set(0.009, 0.006, 0.009); blue.position.y = 0.004; fl.add(blue);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: GT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  glow.scale.set(0.16, 0.16, 1); glow.position.y = 0.03; fl.add(glow);
  const smoke = [0, 1, 2, 3, 4].map(() => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: '#cfc8d8', transparent: true, opacity: 0.5, depthWrite: false }));
    g.add(s); return s;
  });
  return { g, fl, glow, smoke, outer };
});
const lamp = new THREE.PointLight('#ffb347', 0, 2.5, 1.6); lamp.position.set(0, TOP + 0.25, 0.15); scene.add(lamp);

// state: bend 0..1 (pushed away from the player = +z), out = seconds since it went out (< 0 = still lit)
function candle(j, T, { bend = 0, out = -1 } = {}) {
  const c = candles[j], fl = c.fl;
  const fk = 1 + 0.08 * Math.sin(T * 23 + j * 1.7) + 0.05 * Math.sin(T * 37 + j);
  if (out < 0) {
    fl.visible = true; fl.position.set(0, 0.046, 0); fl.rotation.x = 0.95 * bend; fl.scale.set(1 - 0.25 * bend, fk * (1 + 0.25 * bend), 1 - 0.25 * bend);
    c.glow.material.opacity = 1 - 0.3 * bend;
  } else if (out < 0.18) {                  // torn off the wick: flies away and shrinks
    const q = out / 0.18; fl.visible = true; fl.rotation.x = 1.3;
    fl.position.set(0, 0.046 + 0.02 * q, 0.06 * q); fl.scale.setScalar(1 - q); c.glow.material.opacity = 1 - q;
  } else fl.visible = false;
  c.smoke.forEach((s, k) => {
    const a = out - k * 0.12;
    if (out < 0 || a < 0 || a > 1.6) { s.visible = false; return; }
    s.visible = true; const r = 0.006 + 0.012 * a;
    s.scale.setScalar(r); s.position.set(0.01 * Math.sin(a * 6 + k), 0.05 + 0.16 * a, 0.03 * a);
    s.material.opacity = 0.45 * (1 - a / 1.6);
  });
  return out < 0 ? 1 : 0;
}
function lightAll(T, bends) { let n = 0; for (let j = 0; j < NC; j++) n += candle(j, T, { bend: bends ? bends[j] : 0 }); return n; }

// ---------------- breath particles ----------------
const NP = 70;
const parts = Array.from({ length: NP }, (_, k) => {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: '#aef3ff', transparent: true, opacity: 0.6, depthWrite: false }));
  m.renderOrder = 5; scene.add(m);
  const a = k * 2.399, rr = Math.sqrt(((k * 0.618) % 1));
  m.userData = { u: Math.cos(a) * rr, v: Math.sin(a) * rr, e: (k * 0.3819) % 1 };
  return m;
});
function hideParts() { parts.forEach(p => p.visible = false); }
// emit along dir for `dur` s; each particle decelerates (range reached ~asymptotically); spread = cone half-width/len
function breath(o, dir, t, { dur = 0.6, range = 1.2, spread = 0.25, k = 1, life = 0.9, n = NP, size = 0.012 } = {}) {
  const d = dir.clone().normalize();
  const s1 = new THREE.Vector3().crossVectors(d, V(0, 1, 0)); if (s1.length() < 0.1) s1.set(1, 0, 0); s1.normalize();
  const s2 = new THREE.Vector3().crossVectors(d, s1).normalize();
  parts.forEach((p, j) => {
    if (j >= n) { p.visible = false; return; }
    const a = t - p.userData.e * dur;
    if (a < 0 || a > life || k <= 0) { p.visible = false; return; }
    const x = range * (1 - Math.exp(-a * 3.2)) / (1 - Math.exp(-life * 3.2));
    const lat = x * spread;
    p.visible = true;
    p.position.copy(o).addScaledVector(d, x).addScaledVector(s1, lat * p.userData.u).addScaledVector(s2, lat * p.userData.v);
    p.scale.setScalar(size * (1 + 2.2 * x / range));
    p.material.opacity = 0.65 * k * (1 - a / life);
  });
}

// speed arrows over the row (scene 5)
function thinArrow(col) {
  const g = new THREE.Group(), m = glowMat(col, 0.5);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 10), m), tip = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.07, 14), m);
  g.add(shaft, tip); scene.add(g);
  g.set = (a, b) => { const d = new THREE.Vector3().subVectors(b, a), L = d.length(); g.visible = true; g.position.copy(a);
    g.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); const sl = Math.max(0.01, L - 0.07); shaft.scale.y = sl; shaft.position.y = sl / 2; tip.position.y = sl + 0.035; };
  return g;
}
const sArrows = CZ.map(() => { const a = thinArrow(COL.cyan); a.visible = false; return a; });

// ---------------- cameras ----------------
const HOOK = () => cam(2.5, 0.36, 0.12, 0.0, 1.08, -0.3);

export function renderAt(T) {
  let i = 0; for (let j = 0; j < S.length; j++) if (S[j] <= T) i = j;
  const t = T - S[i], L = (i + 1 < S.length ? S[i + 1] : TOTAL) - S[i];
  const pts = { scene: i };
  stage.visible = false; park.visible = true; hideParts(); sArrows.forEach(a => a.visible = false);
  let m = 0.3, beat = 0, lit = NC;
  const cp = j => (candles[j].g.position.clone().add(V(0, 0.1, 0)));

  if (i === 0 || T >= LOOP0) {                 // hook: close-up down the row of candles, player behind, about to say it
    const tt = T >= LOOP0 ? 0 : T;
    const talk = tt > 2.55 && tt < 3.75;
    const b = player(0.82, talk ? 'wow' : 'smile');
    let bends = CZ.map(() => 0);
    if (talk) {
      const q = tt - 2.55;
      breath(b.mouth, V(0, -0.45, 1), q, { dur: 0.9, range: 0.75, spread: 0.3, k: 0.8 });
      bends = CZ.map((z, j) => clamp((q - 0.15 - j * 0.08) * 3) * Math.max(0, 0.9 - j * 0.17));
    }
    lit = lightAll(T, bends);
    if (T >= LOOP0) HOOK(); else { const k = easeIO(tt / 4.0); cam(lerp(2.5, 2.15, k), lerp(0.36, 0.24, k), lerp(0.12, 0.15, k), 0, lerp(1.08, 1.06, k), -0.3); }
    pts.face = (b.head); pts.row = cp(5);
    m = 0.4;
  } else if (i === 1) {                        // the game: "MERRY CHRISTMAS!" -> candles out one by one, 2 survive
    const tC = 0.62;                           // "Christmas" in the line
    const b = player(0.82, t > 0.15 && t < 1.25 ? 'wow' : 'smile');
    if (t > 0.15 && t < 2.0) breath(b.mouth, V(0, -0.42, 1), t - 0.15, { dur: 1.0, range: 1.05, spread: 0.28, k: t > tC ? 1 : 0.35 });
    const outs = [0.72, 0.86, 1.0, 1.18];
    lit = 0;
    for (let j = 0; j < NC; j++) {
      if (j < 4) lit += candle(j, T, { out: t - outs[j], bend: clamp((t - outs[j] + 0.25) * 4) });
      else lit += candle(j, T, { bend: t > 0.9 && t < 1.8 ? 0.45 - 0.15 * (j - 4) : 0 });
    }
    pts.words = t > 0.15 && t < 1.6; pts.tw = t - 0.15; pts.mouth = (b.mouth);
    pts.survive = t > 1.9 ? [cp(4), cp(5)] : null;
    const k = easeIO(t / L); cam(lerp(3.5, 4.0, k), lerp(0.7, 0.62, k), lerp(0.2, 0.26, k), 0, 1.1, lerp(-0.3, 0.2, k));
    m = 0.5; beat = t > 0.7 && t < 1.3 ? 1 : 0;
  } else if (i === 2) {                        // macro: the flame burns wax vapour; a gust pushes it off the wick
    player(0.82, 'smile');
    const tG = 2.45, tOut = 3.15;
    const j = 2;
    for (let q = 0; q < NC; q++) if (q !== j) candle(q, T);
    let bend = 0;
    if (t > tG) bend = clamp((t - tG) / 0.5);
    lit = NC - 1 + candle(j, T, { bend, out: t - tOut });
    const c0 = candles[j].g.position;
    if (t > tG - 0.15 && t < tOut + 0.6) breath(c0.clone().add(V(0, 0.06, -0.35)), V(0, -0.05, 1), t - tG + 0.15, { dur: 0.9, range: 0.55, spread: 0.12, k: 1, life: 0.6 });
    pts.wick = (c0.clone().add(V(0, 0.046, 0))); pts.flame = (c0.clone().add(V(0, 0.09, 0)));
    pts.gust = t > tG && t < tOut; pts.out = t > tOut;
    const k = easeIO(t / L); cam(lerp(1.25, 0.95, k), lerp(1.25, 1.45, k), lerp(0.08, 0.14, k), 0, TOP + 0.09, c0.z);
    m = t > tOut ? -0.3 : 0.6;
  } else if (i === 3) {                        // "MERRY": almost no airflow; the M goes out through the nose
    const mOn = t > 0.0 && t < 1.2;
    const b = player(0.82, t < 0.55 ? 'smile' : 'wow');
    if (mOn) breath(b.mouth, V(0, -0.45, 1), t, { dur: 0.9, range: 0.22, spread: 0.6, k: 0.6, n: 25 });
    if (t > 1.2) breath(b.nose, V(0, -1, 0.35), t - 1.2, { dur: 1.6, range: 0.22, spread: 0.5, k: 0.85, n: 40, life: 0.8 });
    lit = lightAll(T, CZ.map((z, j) => j === 0 ? 0.08 + 0.05 * Math.sin(T * 9) : 0));
    pts.mouth = (b.mouth); pts.nose = (b.nose); pts.push = mOn ? 0.12 : 0.06; pts.noseOn = t > 1.25;
    const k = easeIO(t / L); cam(lerp(3.0, 2.6, k), lerp(1.45, 1.3, k), lerp(0.12, 0.08, k), 0, lerp(1.24, 1.28, k), -0.5);
    m = -0.7;
  } else if (i === 4) {                        // "CHRISTMAS": the K bursts, the S fires a jet -> candles go out
    const tK = 1.85, tS = 3.15;
    const b = player(0.82, t > tK - 0.1 ? 'wow' : 'smile');
    if (t > tK && t < tK + 0.9) breath(b.mouth, V(0, -0.42, 1), t - tK, { dur: 0.25, range: 0.75, spread: 0.32, k: 1, life: 0.7 });
    if (t > tS) breath(b.mouth, V(0, -0.38, 1), t - tS, { dur: 1.2, range: 1.3, spread: 0.13, k: 1, life: 0.8, size: 0.009 });
    const outs = [tK + 0.18, tK + 0.3, tS + 0.2, tS + 0.35];
    lit = 0;
    for (let j = 0; j < NC; j++) {
      if (j < 4) lit += candle(j, T, { out: t - outs[j], bend: clamp((t - outs[j] + 0.2) * 5) });
      else lit += candle(j, T, { bend: t > tS + 0.3 ? 0.35 : 0 });
    }
    pts.k = t > tK && t < tS; pts.s = t > tS; pts.mouth = (b.mouth);
    pts.push = t < tK ? 0.06 : (t < tS ? 0.75 * Math.exp(-(t - tK) * 2.5) + 0.1 : 0.92);
    pts.row = cp(2);
    const k = easeIO(t / L); cam(lerp(3.2, 3.6, k), lerp(1.45, 1.0, k), lerp(0.18, 0.28, k), 0, lerp(1.18, 1.1, k), lerp(-0.45, -0.25, k));
    m = t > tK ? 0.9 : 0.2; beat = t > tK ? 0.6 + 0.4 * Math.sin(t * 12) ** 2 : 0;
  } else if (i === 5) {                        // the jet spreads and slows -> the far candles survive
    const b = player(0.82, 'wow');
    breath(b.mouth, V(0, -0.38, 1), (t % 1.6), { dur: 1.2, range: 1.45, spread: 0.28, k: 1, life: 1.0 });
    lit = 0;
    for (let j = 0; j < NC; j++) {
      if (j < 4) lit += candle(j, T, { out: 5 });
      else lit += candle(j, T, { bend: 0.3 - 0.12 * (j - 4) + 0.05 * Math.sin(T * 11 + j) });
      const z = CZ[j], len = clamp(t / 0.4 - j * 0.2) * Math.max(0.09, 0.32 * Math.pow(0.7, j));
      if (len > 0.02) sArrows[j].set(V(0, TOP + 0.2, z - len / 2), V(0, TOP + 0.2, z + len / 2));
    }
    pts.near = (V(0, TOP + 0.28, CZ[1])); pts.far = (V(0, TOP + 0.3, CZ[5]));
    pts.survive = t > 1.6 ? [cp(4), cp(5)] : null; pts.spread = (V(0.1, TOP + 0.15, CZ[3]));
    const k = easeIO(t / L); cam(lerp(3.9, 3.6, k), lerp(0.9, 1.0, k), lerp(0.48, 0.42, k), 0, 1.0, 0.3);
    m = -0.2;
  } else {                                     // lean in + punch the K -> all out ... then back to the hook
    const tK = 1.25;
    const lean = lerp(0.82, 1.05, ease(t / 0.8));
    const b = player(lean, t > tK - 0.1 && t < 2.6 ? 'wow' : 'smile', lerp(0, 0.12, ease(t / 0.8)));
    if (t > tK && t < 2.8) breath(b.mouth, V(0, -0.3, 1), t - tK, { dur: 0.7, range: 1.35, spread: 0.16, k: 1, life: 0.8 });
    lit = 0;
    for (let j = 0; j < NC; j++) lit += candle(j, T, { out: t - (tK + 0.15 + j * 0.12), bend: clamp((t - (tK + j * 0.12)) * 5) });
    pts.allOut = t > tK + 0.9; pts.mouth = (b.mouth); pts.lean = t < tK;
    const k = easeIO(t / (LOOP0 - S[6])); cam(lerp(3.6, 2.5, k), lerp(1.0, 0.36, k), lerp(0.25, 0.12, k), 0, lerp(1.12, 1.08, k), lerp(-0.3, -0.3, k));
    m = pts.allOut ? 0.8 : 0.3; beat = pts.allOut ? 1 : 0;
  }
  lamp.intensity = 0.35 * lit;
  mood(m); tick(T, beat);
  pts.lit = lit;
  for (const key in pts) {                     // project every anchor AFTER the camera is set for this frame
    const v = pts[key];
    if (v instanceof THREE.Vector3) pts[key] = project(v);
    else if (Array.isArray(v) && v[0] instanceof THREE.Vector3) pts[key] = v.map(project);
  }
  return pts;
}
