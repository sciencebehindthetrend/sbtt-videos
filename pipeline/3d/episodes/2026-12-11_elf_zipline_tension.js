// TREND PHYSICS #17 — Elf on the Shelf "caught on camera" ziplining: why the zipline can never be pulled straight
// (rope tension T = W / (2 sin θ)). Structure copied from the reference episode (S → scene index → state → camera → anchors).
import { THREE, V, ease, easeIO, clamp, lerp, scene, mat, glowMat, bone, makeHumanoid, makeArrow, COL, M,
  stage, mood, cam, project, tick } from '../kit.js';

const S = [0.0, 4.973, 7.769, 13.402, 16.475, 20.743, 25.075], TOTAL = 29.617;   // scene starts = narration line starts
const HX = 1.5, HY = 2.2;                       // hooks at (±HX, HY)
const B0 = 0.55;                                // normal sag (m) at the middle
const B1DEG = HX * Math.tan(Math.PI / 180);     // sag for a 1° dip

stage.visible = false;

// ---------- set: two wooden posts with hooks, a little Christmas tree, presents ----------
const wood = mat('#8a5a34', { roughness: 0.8 }), metal = mat('#d9d9e8', { metalness: 0.8, roughness: 0.25 });
const posts = [-1, 1].map(sg => {
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.5, 12), wood);
  p.position.set(sg * (HX + 0.1), 1.25, -0.14); p.castShadow = true; p.receiveShadow = true; scene.add(p);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.08, 16), wood); base.position.set(sg * (HX + 0.1), 0.04, -0.14); base.castShadow = true; scene.add(base);
  return p;
});
const hooks = [-1, 1].map(() => {
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 8, 20), metal); h.castShadow = true; scene.add(h);
  return h;
});
const tree = new THREE.Group(); scene.add(tree);
{
  const tm = mat('#1f9a5a', { flatShading: true, roughness: 0.7 });
  [[0.7, 0.9, 0.55], [0.55, 0.75, 1.05], [0.38, 0.6, 1.5]].forEach(([r, h, y]) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), tm); c.position.y = y; c.castShadow = true; tree.add(c); });
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), glowMat(COL.yellow, 1.2)); star.position.y = 1.9; tree.add(star);
  const cols = [COL.pink, COL.cyan, COL.yellow, COL.orange];
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4, y = 0.35 + (i % 8) * 0.15, r = 0.62 - (y - 0.3) * 0.33;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), glowMat(cols[i % 4], 0.9)); b.position.set(Math.cos(a) * r, y, Math.sin(a) * r); tree.add(b);
  }
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.2, 8), wood); trunk.position.y = 0.1; tree.add(trunk);
  tree.position.set(-2.55, 0, -1.3);
  [[2.3, -0.9, '#ff4d8d', 0.4], [2.75, -1.4, '#3ddcff', 0.32], [-1.9, -0.5, '#ffd23f', 0.3]].forEach(([x, z, c, s]) => {
    const bx = new THREE.Mesh(new THREE.BoxGeometry(s, s * 0.8, s), mat(c, { roughness: 0.4 })); bx.position.set(x, s * 0.4, z); bx.castShadow = true; scene.add(bx);
    const rb = new THREE.Mesh(new THREE.BoxGeometry(s * 1.02, s * 0.82, s * 0.18), mat('#ffffff', { roughness: 0.3 })); rb.position.copy(bx.position); scene.add(rb);
  });
}

// ---------- zipline string (two straight segments) + trolley ----------
const ropeM = glowMat('#fff4e0', 0.5);
const segs = [0, 1].map(() => { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1, 8), ropeM); s.castShadow = true; scene.add(s); return s; });
const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.02, 8, 20), mat('#ff4150', { metalness: 0.4, roughness: 0.3 })); wheel.castShadow = true; scene.add(wheel);
const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 6), metal); scene.add(handle);
const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1, 6), metal); scene.add(bar);

// ---------- the elf: red suit, green trousers, pointy hat ----------
const elf = makeHumanoid({ kid: true, top: mat('#e8243c', { roughness: 0.5 }), bottom: mat('#1f9a5a', { roughness: 0.6 }) });
{
  const r = elf.P.headR;
  const hat = new THREE.Mesh(new THREE.ConeGeometry(r * 0.95, r * 2.4, 16), mat('#e8243c', { roughness: 0.5 }));
  hat.position.set(0, r * 1.45, -r * 0.15); hat.rotation.set(-0.35, 0, 0.25); hat.castShadow = true; elf.head.add(hat);
  const brim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.92, r * 0.16, 8, 24), M.white); brim.position.set(0, r * 0.5, -r * 0.05); brim.rotation.x = Math.PI / 2 - 0.35; elf.head.add(brim);
  const pom = new THREE.Mesh(new THREE.SphereGeometry(r * 0.25, 12, 10), M.white); pom.position.set(r * 0.32, r * 2.55, -r * 0.6); elf.head.add(pom);
}

// ---------- force arrows ----------
const arrT = [makeArrow(COL.cyan), makeArrow(COL.cyan)], arrW = makeArrow(COL.pink), arrUp = [makeArrow(COL.yellow), makeArrow(COL.yellow)];
const arrPull = [makeArrow(COL.orange), makeArrow(COL.orange)];
const allArrows = [...arrT, arrW, ...arrUp, ...arrPull];

// point on the string for horizontal position x when the middle sag is b (string of fixed length = ellipse with foci at the hooks)
function ropePt(x, b) {
  const a = Math.sqrt(HX * HX + b * b);
  return V(x, HY - b * Math.sqrt(Math.max(0, 1 - (x * x) / (a * a))), 0);
}

// place elf hanging below trolley point P; vx = horizontal speed (legs trail), face
function hang(P, vx, face, T) {
  const sw = 0.05 * Math.sin(T * 5);
  const pel = V(P.x - 0.06 * vx + sw * 0.3, P.y - 0.62, 0.02);
  const hands = [V(P.x - 0.07, P.y - 0.15, 0.02), V(P.x + 0.07, P.y - 0.15, 0.02)];
  const feet = [-1, 1].map(sg => V(pel.x + sg * 0.07 - 0.12 * vx + sw, pel.y - 0.44, 0.08));
  elf.pose({ pelvis: pel, feet, hands, lean: 0.05, face, kneeHint: V(0, 0.3, 1), headRot: [0.1, 0.25 * Math.sin(T * 1.3)],
    elbowHint: sg => V(sg, 0.2, 0.3) });
  wheel.position.copy(P); wheel.lookAt(P.x, P.y, P.z + 1);
  bone(handle, P, V(P.x, P.y - 0.15, P.z));
  bone(bar, V(P.x - 0.1, P.y - 0.15, 0.02), V(P.x + 0.1, P.y - 0.15, 0.02));
  return pel;
}

function zipX(u) { return lerp(-0.75, 0, easeIO(clamp(u))) + 0.05 * Math.sin(clamp(u) * 9) * clamp(u); }

export function renderAt(T) {
  let i = 0; for (let j = 0; j < S.length; j++) if (S[j] <= T) i = j;
  const t = T - S[i], L = (i + 1 < S.length ? S[i + 1] : TOTAL) - S[i];
  let b = B0, x = 0, vx = 0, face = 'smile', m = -0.6, shake = 0, ripped = 0;
  const hookP = [V(-HX, HY, 0), V(HX, HY, 0)];

  if (i === 0) { x = zipX(t / 2.4); vx = t < 2.4 ? 1 : 0; face = 'wow'; m = -0.9; }
  else if (i === 1) { b = lerp(B0, 0.22, easeIO(clamp((t - 0.3) / 1.6))); m = -0.5; }
  else if (i === 2) { b = 0.32; m = -0.3; }
  else if (i === 3) { b = lerp(0.42, 0.1, easeIO(clamp((t - 0.2) / 2.2))); m = lerp(-0.2, 0.6, clamp(t / 2.4)); face = t > 1.5 ? 'wow' : 'smile'; }
  else if (i === 4) { b = lerp(0.1, B1DEG, easeIO(clamp(t / 1.4))); m = 1; shake = clamp((t - 1.0) / 1.0); face = 'wow'; }
  else if (i === 5) { b = lerp(B1DEG, 0.0, clamp(t / 1.0)); m = 1; shake = 1; face = 'wow'; ripped = clamp((t - 1.5) / 1.2); }
  else if (i === 6) { b = B0; x = zipX(t / 2.6); vx = t < 2.6 ? 1 : 0; m = -0.9; face = 'wow';
    if (t > L - 0.9) x = zipX(lerp(1, 0, ease((t - (L - 0.9)) / 0.85))); }   // rewind toward the opening pose for the loop

  mood(m);
  tick(T, 0);
  // hook jitter under huge tension
  if (shake > 0 && ripped === 0) hookP.forEach((h, k) => { h.x += 0.012 * shake * Math.sin(T * 70 + k); h.y += 0.01 * shake * Math.sin(T * 53 + k * 2); });

  let P;
  if (ripped > 0) {
    // right hook rips out: it falls, the elf swings down on the left part of the string
    const R = 1.0;
    const tt = (T - S[5] - 1.5);
    hookP[1].set(HX + 0.6 * tt, Math.max(0.06, HY + 1.2 * tt - 4.9 * tt * tt), 0.15 * tt);
    const ph = (Math.PI / 2) * Math.exp(-1.6 * tt) * Math.cos(3.2 * tt);
    P = V(-HX + R * Math.sin(ph), HY - R * Math.cos(ph), 0);
    face = 'wow';
  } else P = ropePt(x, b);
  hooks.forEach((h, k) => { h.position.copy(hookP[k]); h.rotation.set(0, Math.PI / 2, ripped && k ? ripped * 6 : 0); });
  bone(segs[0], hookP[0], P); bone(segs[1], P, hookP[1]);
  const pel = hang(P, vx, face, T);

  // ---------- camera ----------
  const full = [10.8, 0, 0.1, 0, 1.75];
  const close = (px, py) => [5.2, 0.3, 0.06, px + 0.05, py - 0.33];
  let c = full;
  if (i === 0) {
    const cl = close(P.x, P.y);
    if (t < 2.6) { cl[1] = 0.3 - 0.08 * t; c = cl; }
    else { const k = easeIO((t - 2.6) / 1.4); c = [lerp(5.2, 10.8, k), lerp(0.09, 0, k), lerp(0.06, 0.1, k), lerp(cl[3], 0, k), lerp(cl[4], 1.75, k)]; }
  } else if (i === 1) { const k = ease(t / L); c = [lerp(10.8, 9.6, k), lerp(-0.25, 0.1, k), lerp(0.1, 0.16, k), 0, 1.8]; }
  else if (i === 2) {
    const k = easeIO(clamp(t / 1.8)), k2 = easeIO(clamp((t - 1.8) / 1.5)), k3 = easeIO(clamp((t - 3.3) / 1.6));
    c = [lerp(9.8, 8.2, k) + 1.6 * k3, lerp(0.1, 0.4, k2) - 0.4 * k3, 0.12, 0, lerp(1.8, 1.65, k) + 0.15 * k3];
  } else if (i === 3) { const k = easeIO(t / L); c = [lerp(9.8, 10.6, k), lerp(0.0, -0.3, k), lerp(0.12, 0.05, k), 0, 1.75]; }
  else if (i === 4) {
    const k = easeIO(clamp(t / 1.6)), k2 = easeIO(clamp((t - 1.8) / 1.6));
    c = [lerp(10.6, 7.6, k) + 3.0 * k2, lerp(-0.3, 0.3, k) - 0.3 * k2, lerp(0.05, -0.02, k), lerp(0, 0.45, k) - 0.45 * k2, lerp(1.75, 1.9, k) - 0.15 * k2];
  } else if (i === 5) { const k = easeIO(t / L); const kr = easeIO(clamp((t - 1.5) / 1.0)); c = [lerp(9.6, 10.6, k), lerp(0, 0.25, kr), 0.1, -1.0 * kr, lerp(1.75, 1.5, k)]; }
  else if (i === 6) {
    c = [10.8, 0.05, 0.1, 0, 1.75];
    if (t > L - 0.9) { const cl = close(P.x, P.y); cl[1] = 0.3; const k = easeIO((t - (L - 0.9)) / 0.8); c = c.map((v, j) => lerp(v, cl[j], k)); }
  }
  c = c.slice();
  if (shake > 0 && !ripped) { c[3] += 0.01 * shake * Math.sin(T * 61); c[4] += 0.01 * shake * Math.sin(T * 47); }
  if (ripped > 0 && ripped < 0.5) c[4] += 0.04 * Math.sin(T * 50) * (1 - ripped * 2);
  cam(...c);
  // tension (in elf weights) for the current symmetric sag
  const th = Math.atan2(HY - P.y, HX), tens = 1 / (2 * Math.sin(Math.max(th, 1e-3)));
  const WL = 0.42;                                         // arrow length of one elf weight
  allArrows.forEach(a => a.visible = false);
  const pts = { tens, deg: th * 180 / Math.PI };
  const dirs = hookP.map(h => new THREE.Vector3().subVectors(h, P).normalize());
  const tlen = Math.min(WL * tens, 1.42);
  const showT = (i === 2 && t > 0.3) || i === 3 || i === 4 || (i === 5 && !ripped);
  if (showT) {
    const k = i === 2 ? ease((t - 0.3) / 0.5) : 1;
    arrT.forEach((a, j) => a.set(P.clone().add(V(0, 0, 0.12)), P.clone().add(V(0, 0, 0.12)).addScaledVector(dirs[j], Math.max(0.06, tlen * k))));
    pts.pullR = project(P.clone().addScaledVector(dirs[1], tlen * 0.75).add(V(0, 0.18, 0.12)));
  }
  if ((i === 2 && t > 1.9) || i === 3) {
    const wTop = V(pel.x - 0.25, pel.y + 0.2, 0.15);
    arrW.set(wTop, wTop.clone().add(V(0, -WL * ease(i === 2 ? (t - 1.9) / 0.4 : 1), 0)));
    pts.weight = project(wTop.clone().add(V(-0.2, -WL * 0.5, 0)));
  }
  if (i === 2 && t > 3.3) {
    const k = ease((t - 3.3) / 0.4);
    arrUp.forEach((a, j) => { const tip = P.clone().addScaledVector(dirs[j], tlen); a.set(tip.clone().add(V(0, 0, 0.12)), tip.clone().add(V(0, WL / 2 * k + 0.12, 0.12))); });
    pts.upL = project(P.clone().addScaledVector(dirs[0], tlen).add(V(0, WL / 2 + 0.3, 0)));
    pts.upR = project(P.clone().addScaledVector(dirs[1], tlen).add(V(0, WL / 2 + 0.3, 0)));
  }
  if (i === 1 && t > 0.2 && t < 2.2) {
    const k = ease((t - 0.2) / 0.4);
    arrPull.forEach((a, j) => { const sg = j ? 1 : -1; a.set(V(sg * (HX - 0.7), HY + 0.3, 0.1), V(sg * (HX - 0.7 + 0.6 * k), HY + 0.3, 0.1)); });
  }
  pts.ripped = ripped;

  pts.elf = project(V(P.x, pel.y + 0.55, 0));
  pts.hookR = project(hookP[1]);
  pts.dip = project(V(0, (HY + P.y) / 2, 0));
  return pts;
}
