// TREND PHYSICS #27 — Santa hat jump ("jumping into the holidays": a Santa hat hangs from a doorway or ceiling, people
// take turns jumping up so their head lands exactly inside it, cut on the beat; many Reels Dec 6-19 2026, one at 2M views).
// Signature: the hanging Santa hat + the jump into it (and the pose).
// Physics (projectile motion): push off -> takeoff speed v0; gravity removes the same speed every instant; at the apex
// v = 0 while gravity still pulls. y = 4h u(1-u): y > 3/4 h for u in [1/4, 3/4], i.e. HALF the airtime is spent in the top
// quarter. Height v0^2/2g and airtime 2 v0/g do not depend on mass. 2D layer: episodes/2026-12-21_santa_hat_jump.py
import { THREE, V, ease, easeIO, clamp, lerp, scene, mat, glowMat, capsule, bone, makeHumanoid, makeHead, makeArrow, COL, M,
  stage, park, ground, mood, cam, project, tick } from '../kit.js';

const S = [0.0, 3.95, 8.82, 14.44, 18.45, 23.07], TOTAL = 28.1;
export const LOOP0 = TOTAL - 0.9;
const HJ = 0.4;                          // jump height (rise of the body), m
const AIR = 2 * Math.sqrt(2 * HJ / 9.81);  // real airtime ~0.57 s
const rise = u => (u <= 0 || u >= 1) ? 0 : 4 * HJ * u * (1 - u);

// ---------------- living room + doorway ----------------
stage.visible = false; park.visible = false; ground.visible = false;
const wallM = mat('#2f6f78', { roughness: 0.9 });
const wall = new THREE.Mesh(new THREE.PlaneGeometry(30, 16), wallM); wall.position.set(0, 6, -1.6); wall.receiveShadow = true; scene.add(wall);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), mat('#a5653f', { roughness: 0.8 })); floor.rotation.x = -Math.PI / 2; floor.position.z = 10; floor.receiveShadow = true; scene.add(floor);
for (let j = 0; j < 14; j++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.004, 14), mat('#7d4a2e')); p.position.set(-3.6 + j * 0.55, 0.003, 4); scene.add(p); }
const rug = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 0.012, 48), mat('#f3e9dc', { roughness: 1 })); rug.position.y = 0.006; rug.receiveShadow = true; scene.add(rug);
const arch = new THREE.Group(); scene.add(arch);
{
  const w = mat('#fff3e2', { roughness: 0.6 });
  for (const sg of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.95, 0.2), w); p.position.set(sg * 1.28, 1.475, -0.12); p.castShadow = true; arch.add(p); }
  const b = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.18, 0.24), w); b.position.set(0, 3.0, -0.12); b.castShadow = true; arch.add(b);
  const cols = [COL.yellow, COL.pink, COL.cyan];
  for (let j = 0; j < 27; j++) {
    const x = -1.4 + j * 2.8 / 26;
    const l = new THREE.Mesh(new THREE.IcosahedronGeometry(0.085, 0), mat(j % 2 ? '#2fae7a' : '#238a5e', { flatShading: true })); l.position.set(x, 3.0 + 0.03 * Math.sin(j * 2.1), 0.03); l.rotation.set(j, j * 2, 0); arch.add(l);
    if (j % 3 === 0) { const g = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), glowMat(cols[(j / 3) % 3], 1.2)); g.position.set(x, 2.96, 0.13); arch.add(g); }
  }
}
const tree = new THREE.Group(); scene.add(tree); tree.position.set(-1.0, 0, -1.0);
{
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.3, 8), mat('#6b4226')); tr.position.y = 0.15; tree.add(tr);
  const cols = [COL.yellow, COL.pink, COL.cyan, COL.orange];
  for (let j = 0; j < 4; j++) {
    const r = 0.56 - j * 0.12, y = 0.55 + j * 0.36;
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, 0.6, 10), mat(j % 2 ? '#2fae7a' : '#238a5e', { flatShading: true })); c.position.y = y; c.castShadow = true; tree.add(c);
    for (let q = 0; q < 6; q++) { const a = q * 1.047 + j * 0.5; const g = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), glowMat(cols[(q + j) % 4], 1.1)); g.position.set(r * 0.86 * Math.cos(a), y - 0.22, r * 0.86 * Math.sin(a)); tree.add(g); }
  }
  const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), glowMat(COL.yellow, 1.4)); st.position.y = 1.98; tree.add(st);
  [[0.75, 0.13, 0.2, '#ff4d8d'], [2.1, 0.17, 0.0, '#3ddcff'], [1.75, 0.1, 0.3, '#ffd23f']].forEach(([x, s, z, c]) => {
    const g = new THREE.Mesh(new THREE.BoxGeometry(2 * s, 2 * s, 2 * s), mat(c)); g.position.set(x, s, z); g.castShadow = true; tree.add(g);
    const r = new THREE.Mesh(new THREE.BoxGeometry(2 * s + 0.01, 2 * s + 0.01, 0.05), M.white); r.position.copy(g.position); tree.add(r); });
}

// ---------------- the Santa hat ----------------
function makeHat(string = true) {
  const g = new THREE.Group(); scene.add(g);
  const nv = 22, nr = 28, pos = [], idx = [];
  const path = v => V(0.27 * Math.max(0, v) ** 2.2, 0.3 * Math.sin(v * 2.25), 0);
  for (let i = 0; i <= nv; i++) {
    const v = i / nv, p = path(v), d = path(v + 0.01).sub(path(v - 0.01)).normalize(), nx = V(d.y, -d.x, 0);
    const r = 0.168 * (1 - v) ** 0.85 + 0.018;
    for (let j = 0; j <= nr; j++) { const a = j / nr * 2 * Math.PI; const q = p.clone().addScaledVector(nx, r * Math.cos(a)).add(V(0, 0, r * Math.sin(a))); pos.push(q.x, q.y, q.z); }
  }
  for (let i = 0; i < nv; i++) for (let j = 0; j < nr; j++) { const a = i * (nr + 1) + j, b = a + nr + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const cone = new THREE.Mesh(geo, mat('#e3202f', { side: THREE.DoubleSide, roughness: 0.75 })); cone.castShadow = true; g.add(cone);
  const fur = mat('#ffffff', { roughness: 1 });
  const brim = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.043, 14, 40), fur); brim.rotation.x = Math.PI / 2; brim.castShadow = true; g.add(brim);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.055, 18, 14), fur); pom.position.copy(path(1.0)); pom.castShadow = true; g.add(pom);
  const str = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 6), mat('#fff3c4')); str.visible = string; scene.add(str);
  g.put = (x, y, z = 0.03, swing = 0) => { g.visible = true; g.position.set(x, y, z); g.rotation.z = swing; if (string) { str.visible = true; bone(str, V(x + 0.09, y + 0.26, z), V(x + 0.09, 2.95, z)); } };
  g.hide = () => { g.visible = false; str.visible = false; };
  return g;
}
const hat = makeHat(), hat2 = makeHat();
const HAT_Y = 1.67 + HJ + 0.075;           // brim height that fits a head at the top of the jump

// ---------------- people ----------------
const A = makeHumanoid({ top: mat('#ff8a2a'), bottom: mat('#3946a8') });
const B = makeHumanoid({ top: mat('#2fae7a'), bottom: mat('#5a3a8e'), hairMat: mat('#c98a3a', { roughness: 0.8 }) });
const red = mat('#d8202f');
const SA = makeHumanoid({ top: red, bottom: red, hairMat: mat('#ffffff', { roughness: 1 }) });
const K = makeHumanoid({ kid: true });
const white = mat('#ffffff', { roughness: 1 });
{ const b = new THREE.Mesh(new THREE.SphereGeometry(0.115, 20, 16), white); b.position.set(0, -0.125, 0.075); b.scale.set(1.05, 0.85, 0.8); SA.head.add(b); }
const belly = new THREE.Mesh(new THREE.SphereGeometry(0.25, 28, 20), red); belly.scale.set(1.12, 0.95, 0.95); belly.castShadow = true; SA.g.add(belly);
const belt = new THREE.Mesh(new THREE.TorusGeometry(0.262, 0.03, 8, 40), M.ink); belt.rotation.x = Math.PI / 2; belt.scale.set(1.1, 0.95, 1.6); SA.g.add(belt);
const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.09, 0.03), glowMat(COL.yellow, 0.4)); SA.g.add(buckle);

const POSES = {   // hand offsets from the chest centre, for scale 1
  star: [V(-0.62, 0.34, 0.08), V(0.62, 0.34, 0.08)],
  hips: [V(-0.24, -0.42, 0.14), V(0.24, -0.42, 0.14)],
  point: [V(-0.3, -0.4, 0.12), V(0.56, 0.4, 0.1)],
  down: [V(-0.36, -0.5, 0.05), V(0.36, -0.5, 0.05)],
  flare: [V(-0.5, -0.32, 0.05), V(0.5, -0.32, 0.05)],
  back: [V(-0.36, -0.42, -0.25), V(0.36, -0.42, -0.25)],
};
// base x; r = rise of the body; cr = crouch 0..1; arms = pose name(s) blended by k; tuck = feet pulled up
function person(h, x, r, { cr = 0, a0 = 'down', a1 = 'down', k = 0, tuck = 0, spread = 0, face = 'smile', s = 1 } = {}) {
  const pel = V(x, 0.95 * s + r - 0.3 * s * cr, 0);
  const chest = pel.clone().add(V(0, 0.5 * s, 0));
  const lean = 0.55 * cr; chest.z += 0.25 * s * cr; chest.y -= 0.07 * s * cr;
  const hands = [0, 1].map(i => chest.clone().addScaledVector(POSES[a0][i].clone().lerp(POSES[a1][i], k), s));
  const fy = 0.1 * s + r + tuck * s, w = (0.13 + 0.22 * spread) * s;
  const j = h.pose({ pelvis: pel, feet: [V(x - w, fy, -0.12 * tuck * 4 * s), V(x + w, fy, -0.12 * tuck * 4 * s)], hands, lean, face, kneeHint: V(0, 0, 1) });
  if (h === SA) { belly.position.copy(pel).add(V(0, 0.2, 0.05 + 0.1 * cr)); belt.position.copy(pel).add(V(0, 0.13, 0.04 + 0.06 * cr)); buckle.position.copy(pel).add(V(0, 0.13, 0.3 + 0.06 * cr)); }
  return j;
}
const air = u => ease(clamp(Math.min(u, 1 - u) / 0.25));   // how "opened" the air pose is

// ---------------- arrows, strobe heads ----------------
const aFloor = [makeArrow(COL.yellow), makeArrow(COL.yellow)], aV = makeArrow(COL.green), aG = makeArrow(COL.pink), aS = makeArrow(COL.yellow), aK = makeArrow(COL.yellow);
[...aFloor, aV, aG].forEach(a => a.scale.set(1.35, 1, 1.35));
const line = capsule(0.014, glowMat(COL.yellow, 1.1)); scene.add(line); line.castShadow = false;
const NS = 9, strobe = new THREE.Group(); scene.add(strobe);
const X3 = u => -0.7 + 1.4 * u, H3 = 0.8, Y3 = u => 1.0 + 4 * H3 * u * (1 - u);
const heads = [...Array(NS)].map((_, j) => { const h = makeHead(0.15, M.skin, M.hair, false); h.scale.setScalar(0.52); const u = j / (NS - 1); h.position.set(X3(u), Y3(u), 0); strobe.add(h); return h; });
const sHats = heads.map((h, j) => { const t = makeHat(false); strobe.add(t); t.position.copy(h.position).add(V(0, 0.04, 0)); return t; });
const bandM = new THREE.MeshBasicMaterial({ color: COL.yellow, transparent: true, opacity: 0.3, depthWrite: false });
const band = new THREE.Mesh(new THREE.PlaneGeometry(1.9, H3 / 4 + 0.16), bandM); band.position.set(0, 1.0 + H3 * 0.875 + 0.03, -0.2); strobe.add(band);
const panel = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), mat('#1d2f55', { roughness: 0.9 })); panel.position.set(0, 1.4, -0.6); strobe.add(panel);

const swingAt = dt => dt < 0 ? 0 : 0.09 * Math.sin(dt * 9) * Math.exp(-dt * 2.2);

export function renderAt(T) {
  let i = 0; for (let j = 0; j < S.length; j++) if (S[j] <= T) i = j;
  const t = T - S[i], L = (i + 1 < S.length ? S[i + 1] : TOTAL) - S[i];
  const pts = { scene: i };
  [A, B, SA, K].forEach(h => h.setVisible(false)); [aV, aG, aS, aK, ...aFloor, line].forEach(a => a.visible = false);
  strobe.visible = false; sHats.forEach(h => { h.visible = false; }); hat2.hide(); hat.put(0, HAT_Y); arch.visible = tree.visible = rug.visible = true;
  let m = 0, beat = 0;
  const HOOK = [5.0, 0, 0.02, 0, 1.97, 0];

  if (i === 0) {
    // rapid cuts, a new person pops into the hat every time (the trend's own edit); Santa freezes at the top
    let c;
    if (T < 0.75) { c = 0; const u = 0.5 + Math.max(0, T - 0.32) / AIR; A.setVisible(true); person(A, 0, rise(u), { a0: 'down', a1: 'star', k: air(u), tuck: 0.16 * air(u), spread: air(u), face: 'smile' }); cam(...HOOK); hat.put(0, HAT_Y, 0.03, 0); pts.pop = T < 0.6; }
    else if (T < 1.5) { c = 1; const u = Math.min(0.5, (T - 0.75) / AIR); B.setVisible(true); person(B, 0, rise(u), { a0: 'down', a1: 'point', k: air(u), tuck: 0.16 * air(u), face: 'smile' }); cam(4.8, -0.22, 0.0, 0, 1.97); hat.put(0, HAT_Y, 0.03, swingAt(T - 1.04)); pts.pop = u >= 0.5; }
    else { c = 2; const u = Math.min(0.5, (T - 1.5) / AIR); SA.setVisible(true); person(SA, 0, rise(u), { a0: 'down', a1: 'star', k: air(u), tuck: 0.16 * air(u), spread: 0.6 * air(u), face: 'wow' });
      const k = easeIO((T - 1.9) / 2.0); cam(lerp(5.0, 4.1, k), lerp(0.2, -0.32, k), 0.02, 0, lerp(1.97, 2.03, k)); hat.put(0, HAT_Y, 0.03, swingAt(T - 1.79)); pts.freeze = T > 1.95; }
    m = 0.2;
  } else if (i === 1) {
    // legs push the floor (slow motion), takeoff, then the speed arrow shrinks under a constant gravity arrow
    A.setVisible(true);
    const t0 = 1.75;
    const cr = t < 0.45 ? easeIO(t / 0.45) : (t < t0 ? 1 - Math.pow(clamp((t - 0.75) / (t0 - 0.75)), 2) : 0);
    const u = t < t0 ? 0 : 0.42 * (1 - Math.pow(1 - clamp((t - t0) / (L - t0)), 1.25));
    const r = rise(u), v = 1 - 2 * u;
    person(A, 0, r, { cr, a0: t < t0 ? 'back' : 'down', a1: t < t0 ? 'down' : 'star', k: t < t0 ? 1 - cr : ease(u / 0.35), tuck: 0.1 * ease(u / 0.35), spread: ease(u / 0.35), face: t < t0 ? 'strain' : 'smile' });
    const k = easeIO(t / L);
    cam(lerp(11.0, 10.4, k), lerp(-0.5, 0.25, k), lerp(0.1, 0.03, k), 0, lerp(1.2, 1.32, k), 0);
    if (t > 0.6 && t < t0 + 0.05) { const f = ease((t - 0.6) / 0.35); aFloor.forEach((a, q) => a.set(V(q ? 0.42 : -0.42, 0.02, 0.25), V(q ? 0.42 : -0.42, 0.02 + 0.75 * f, 0.25))); pts.floor = project(V(0, 0.45, 0.5)); }
    if (t >= t0) { const yb = 0.95 + r; aV.set(V(0.86, yb - 0.25, 0.1), V(0.86, yb - 0.25 + 1.15 * v, 0.1)); pts.v = project(V(0.86, yb - 0.36, 0.1)); }
    if (t > 2.7) { const g = ease((t - 2.7) / 0.3); aG.set(V(-0.86, 1.6, 0.1), V(-0.86, 1.6 - 0.7 * g, 0.1)); pts.g = project(V(-0.86, 1.72, 0.1)); }
    pts.vel = v; m = t < t0 ? 0.7 : 0.2;
  } else if (i === 2) {
    // close-up: speed -> 0 at the top, gravity still pulls, then the fall begins
    A.setVisible(true);
    let u;
    if (t < 1.9) u = 0.42 + 0.08 * (1 - (1 - t / 1.9) ** 1.0); else if (t < 4.7) u = 0.5; else u = 0.5 + 0.2 * ((t - 4.7) / (L - 4.7)) ** 1.6;
    const r = rise(u), v = 1 - 2 * u;
    person(A, 0, r, { a1: 'flare', k: 1, tuck: 0.12, spread: 1, face: t > 1.9 && t < 4.7 ? 'wow' : 'smile' });
    const k = easeIO(t / 1.9), k2 = easeIO((t - 2.2) / 3.2);
    cam(lerp(5.8, 4.8, k), lerp(0.3, 0.0, k) - 0.25 * k2, 0.02, 0, lerp(1.9, 1.98, k), 0);
    aV.scale.set(1.1, 1, 1.1); const vy = 1.88 + r - HJ;
    if (Math.abs(v) > 0.03) aV.set(V(0.5, vy, 0.25), V(0.5, vy + 1.6 * v + 0.05 * Math.sign(v), 0.25));
    pts.v = project(V(0.5, vy - 0.08, 0.25)); pts.vel = v; pts.zero = t >= 1.85;
    aG.set(V(-0.5, 2.3, 0.25), V(-0.5, 1.88, 0.25)); pts.g = project(V(-0.5, 1.8, 0.25));
    hat.put(0, HAT_Y, 0.03, swingAt(t - 1.9) * 0.5); m = t > 1.9 && t < 4.7 ? -0.6 : 0.1;
  } else if (i === 3) {
    // stroboscope: heads at equal time steps along the jump, crowded near the top
    strobe.visible = true; arch.visible = tree.visible = rug.visible = false; hat.hide();
    const k = clamp((t - 0.1) / 1.5); const n = k * (NS - 1);
    heads.forEach((h, j) => { h.visible = n >= j - 0.02; const top = j >= 2 && j <= 6 && t > 2.0; const s = 0.52 * (0.6 + 0.4 * ease((n - j) / 0.6 + (k >= 1 ? 1 : 0))); h.scale.setScalar(s);
      const kh = ease((t - 2.0 - 0.12 * (j - 2)) / 0.25); if (top && kh > 0) { sHats[j].visible = true; sHats[j].scale.setScalar(0.52 * kh); } h.setFace(top ? 'wow' : 'smile'); });
    bandM.opacity = 0.38 * ease((t - 1.7) / 0.4);
    const kk = easeIO(t / L); cam(lerp(6.9, 6.5, kk), lerp(-0.22, 0.16, kk), 0.04, 0, 1.28, 0);
    pts.k = k; pts.band = t > 1.7; m = -0.4;
  } else if (i === 4) {
    // Santa and a kid leave the floor with the same speed: same rise, same airtime
    SA.setVisible(true); K.setVisible(true); const xS = -0.52, xK = 0.5, hk = 0.55 * (0.95 + 0.5 + 0.33);
    hat.put(xS, HAT_Y); hat2.put(xK, hk + HJ + 0.075, 0.02); rug.visible = false;
    let cr = 0, u = 0;
    const jump = (t0, d) => { if (t > t0 - 0.35 && t < t0) cr = Math.sin(Math.PI * clamp((t - t0 + 0.35) / 0.35)); if (t >= t0 && t < t0 + d) u = (t - t0) / d; };
    jump(0.4, 1.5); jump(2.35, 2.1);
    const r = rise(u), o = { cr, a1: 'star', k: air(u), tuck: 0, spread: 0, face: u > 0.3 && u < 0.7 ? 'wow' : 'smile' };
    person(SA, xS, r, o); person(K, xK, r, { ...o, s: 0.55 });
    if (r > 0.03) { line.visible = true; bone(line, V(-1.05, r, 0.28), V(1.02, r, 0.28)); aS.set(V(-0.98, 0, 0.3), V(-0.98, r, 0.3)); aK.set(V(0.95, 0, 0.3), V(0.95, r, 0.3)); }
    pts.r = r / HJ; pts.mid = project(V(0, r, 0.3)); pts.S = project(V(xS, 1.05 + r, 0.3)); pts.K = project(V(xK, 0.62 + r, 0.3));
    const k = easeIO(t / L); cam(lerp(11.0, 10.5, k), lerp(0.3, -0.22, k), lerp(0.05, 0.09, k), 0, 1.26, 0); m = -0.3;
  } else {
    // the tip: hang the hat where the head peaks, then jump -> back to the hook frame
    A.setVisible(true); const tu = 26.2, u = T < tu ? 0 : Math.min(0.5, 0.5 * (1 - (1 - (T - tu) / (LOOP0 - tu)) ** 1.6) || 0);
    const uu = T >= LOOP0 ? 0.5 : u; const cr = T > 25.7 && T < tu ? Math.sin(Math.PI * clamp((T - 25.7) / 0.5)) : 0;
    person(A, 0, rise(uu), { cr, a0: 'down', a1: 'star', k: uu > 0 ? ease(uu / 0.4) : 0, tuck: 0.16 * ease(uu / 0.4), spread: ease(uu / 0.4), face: 'smile' });
    const kh = easeIO((t - 0.5) / 1.1); hat.put(0, lerp(HAT_Y + 0.36, HAT_Y, kh), 0.03, 0.05 * Math.sin(t * 7) * (1 - kh));
    if (T < tu) { line.visible = true; const y = 1.67 + HJ + 0.03; const kl = ease((t - 0.3) / 0.5); bone(line, V(-0.7 * kl, y, 0.05), V(0.7 * kl + 0.001, y, 0.05)); aS.set(V(0.55, 1.67, 0.1), V(0.55, 1.67 + HJ * ease((t - 0.9) / 0.6), 0.1)); pts.peak = project(V(0, y, 0.05)); }
    const k = easeIO((T - 26.0) / (LOOP0 - 26.0)), k0 = easeIO(t / 2.6); const c0 = [lerp(10.2, 8.9, k0), lerp(-0.3, 0.2, k0), 0.05, 0, lerp(1.33, 1.5, k0), 0];
    cam(...c0.map((q, j) => lerp(q, HOOK[j], k))); m = 0.2; pts.pop = T >= LOOP0 - 0.02;
  }
  pts.hat = project(V(0, HAT_Y, 0));
  wallM.color.set('#2f6f78').lerp(new THREE.Color(m > 0 ? '#8a3a4a' : '#23508f'), Math.abs(m) * 0.7);
  mood(m); tick(T, beat);
  return pts;
}
