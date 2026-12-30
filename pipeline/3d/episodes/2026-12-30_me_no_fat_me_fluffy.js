// TREND PHYSICS #36 — "Mommy say me fat? Me no fat, me fluffy!" (TikTok cat sound: a Jamaican-accented voice protests
// over a round, long-haired cat — usually loafed or being petted — as if the cat insists it is not fat, just fluffy.
// Original posted Dec 18 2026 by @vyral7471; Fresh on Virlo Dec 28 2026: 197 creators in 7 days vs 0, 62.2M views,
// top video 12.2M (@kendallppaige); meme.com Dec 28 2026).
// Signature: the line "Me no fat... me fluffy!" said by the round fluffy cat.
// Physics: fat = mass, fluffy = volume; a scale only measures mass (weight); a thick coat is mostly air trapped between
// thin hairs; wet hairs are pulled together into clumps by surface tension (elastocapillary coalescence, Bico et al.,
// Nature 2004 "wet hair" / the wet-paintbrush effect), the trapped air is squeezed out and the real body outline shows;
// a scared cat does the opposite: tiny arrector pili muscles stand the hairs up (piloerection) so it looks bigger.
// 2D layer: episodes/2026-12-30_me_no_fat_me_fluffy.py
import { THREE, V, ease, easeIO, clamp, lerp, scene, mat, glowMat, makeArrow, COL,
  stage, park, mood, cam, camera, project, tick } from '../kit.js';

const S = [0.0, 3.309, 7.747, 11.589, 16.689, 19.911, 24.329], TOTAL = 29.19;
export const LOOP0 = TOTAL - 0.9;
// when the cat "says" its line (mouth flaps)
const TALK = [[0.2, 0.8], [0.85, 1.4], [26.5, 27.2], [27.3, 27.9]];

// ---------------- the bathroom scale ----------------
const SC_TOP = 0.16;
const scaleG = new THREE.Group(); scene.add(scaleG);
{
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.08, 1.05), mat('#f4f4ff', { roughness: 0.25 }));
  base.position.y = 0.12; base.castShadow = base.receiveShadow = true; scaleG.add(base);
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.01, 0.8), mat('#c9c2e8', { roughness: 0.7 }));
  pad.position.set(0, SC_TOP + 0.005, -0.08); pad.receiveShadow = true; scaleG.add(pad);
}
const display = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.012, 0.12), glowMat('#3ddcff', 0.6));
display.position.set(0, SC_TOP + 0.006, 0.43); scaleG.add(display);
export const DISPLAY = V(0, SC_TOP + 0.02, 0.43);

// ---------------- the cat (orange tabby loaf, facing +z) ----------------
const cat = new THREE.Group(); scene.add(cat);
const BODY = { c: V(0, SC_TOP + 0.22, -0.08), r: V(0.27, 0.21, 0.36) };
const HEAD = { c: V(0, SC_TOP + 0.44, 0.24), r: 0.17 };
const furO = mat('#f39a3c', { roughness: 0.9 });
const body = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), mat('#e8863a', { roughness: 0.8 }));
body.scale.copy(BODY.r); body.position.copy(BODY.c); body.castShadow = true; cat.add(body);
const head = new THREE.Group(); head.position.copy(HEAD.c); cat.add(head);
const skull = new THREE.Mesh(new THREE.SphereGeometry(HEAD.r, 32, 20), mat('#f2963c', { roughness: 0.8 }));
skull.scale.set(1.08, 0.95, 1); skull.castShadow = true; head.add(skull);
const muzzle = new THREE.Mesh(new THREE.SphereGeometry(HEAD.r * 0.5, 24, 16), mat('#fff1dc', { roughness: 0.8 }));
muzzle.scale.set(1.25, 0.8, 0.8); muzzle.position.set(0, -HEAD.r * 0.32, HEAD.r * 0.72); head.add(muzzle);
const ears = [-1, 1].map(sg => {
  const g = new THREE.Group(); g.position.set(sg * HEAD.r * 0.55, HEAD.r * 0.72, -0.01); head.add(g);
  const e = new THREE.Mesh(new THREE.ConeGeometry(HEAD.r * 0.36, HEAD.r * 0.62, 4), furO); e.position.y = HEAD.r * 0.25; e.castShadow = true; g.add(e);
  const inn = new THREE.Mesh(new THREE.ConeGeometry(HEAD.r * 0.2, HEAD.r * 0.4, 4), mat('#ff9fb6')); inn.position.set(0, HEAD.r * 0.2, HEAD.r * 0.1); g.add(inn);
  g.rotation.z = -sg * 0.3; g.userData.sg = sg; return g;
});
const eyes = [-1, 1].map(sg => {
  const g = new THREE.Group(); g.position.set(sg * HEAD.r * 0.4, HEAD.r * 0.08, HEAD.r * 0.86); head.add(g);
  const w = new THREE.Mesh(new THREE.SphereGeometry(HEAD.r * 0.2, 20, 14), mat('#d8ff7a', { roughness: 0.2 })); w.scale.z = 0.5; g.add(w);
  const p = new THREE.Mesh(new THREE.SphereGeometry(HEAD.r * 0.12, 16, 12), mat('#120a1e', { roughness: 0.2 })); p.scale.set(0.55, 1, 0.5); p.position.z = HEAD.r * 0.07; g.add(p);
  const hl = new THREE.Mesh(new THREE.SphereGeometry(HEAD.r * 0.04, 8, 8), new THREE.MeshBasicMaterial({ color: '#fff' })); hl.position.set(-HEAD.r * 0.05, HEAD.r * 0.06, HEAD.r * 0.12); g.add(hl);
  const lid = new THREE.Mesh(new THREE.SphereGeometry(HEAD.r * 0.215, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), furO); lid.scale.z = 0.55; g.add(lid);
  g.userData = { p, lid }; return g;
});
const nose = new THREE.Mesh(new THREE.SphereGeometry(HEAD.r * 0.09, 12, 8), mat('#ff6f91', { roughness: 0.4 }));
nose.scale.set(1.2, 0.8, 0.8); nose.position.set(0, -HEAD.r * 0.12, HEAD.r * 1.05); head.add(nose);
const mouth = new THREE.Mesh(new THREE.SphereGeometry(HEAD.r * 0.17, 16, 12), mat('#7a1f3d'));
mouth.position.set(0, -HEAD.r * 0.5, HEAD.r * 1.06); head.add(mouth);
for (const sg of [-1, 1]) for (let k = 0; k < 3; k++) {
  const w = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, HEAD.r * 1.1, 4), new THREE.MeshBasicMaterial({ color: '#fff8ee' }));
  w.position.set(sg * HEAD.r * 0.62, -HEAD.r * (0.22 + 0.08 * k), HEAD.r * 0.9); w.rotation.z = Math.PI / 2 + sg * (0.12 * (k - 1)); head.add(w);
}
const paws = [-1, 1].map(sg => { const p = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), mat('#fff1dc')); p.scale.set(1, 0.7, 1.4);
  p.position.set(sg * 0.1, SC_TOP + 0.04, 0.27); p.castShadow = true; cat.add(p); return p; });
const tailCurve = new THREE.CatmullRomCurve3([V(0.2, SC_TOP + 0.08, -0.38), V(0.33, SC_TOP + 0.05, -0.1), V(0.3, SC_TOP + 0.04, 0.15), V(0.16, SC_TOP + 0.04, 0.3)]);
const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 30, 0.045, 10, false), furO); tail.castShadow = true; cat.add(tail);

// ---------------- the fur: instanced hairs, each with dry / clumped-wet / bristled directions ----------------
const hairs = [];
function fib(n, i) { const y = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996; return V(Math.cos(a) * r, y, Math.sin(a) * r); }
const COMB = V(0, -0.35, -1).normalize();
{
  const NB = 2600;
  for (let i = 0; i < NB; i++) {
    const u = fib(NB, i); if (u.y < -0.55) continue;
    const base = V(u.x * BODY.r.x, u.y * BODY.r.y, u.z * BODY.r.z).add(BODY.c);
    const n = V(u.x / BODY.r.x, u.y / BODY.r.y, u.z / BODY.r.z).normalize();
    hairs.push({ base, n, L: 0.115 * (0.8 + 0.4 * Math.abs(Math.sin(i * 12.9898))), head: false });
  }
  const NH = 900;
  for (let i = 0; i < NH; i++) {
    const u = fib(NH, i);
    if (u.z > 0.45 && u.y < 0.55) continue;          // keep the face clear
    if (u.y < -0.6) continue;
    const n = u.clone(); const base = u.clone().multiplyScalar(HEAD.r * 0.98).add(HEAD.c);
    hairs.push({ base, n, L: 0.055 * (0.8 + 0.4 * Math.abs(Math.sin(i * 7.31))), head: true });
  }
  // clumps for the wet state: every hair joins the nearest of ~140 clump seeds
  const seeds = hairs.filter((h, k) => k % 18 === 0);
  for (const h of hairs) {
    let best = seeds[0], bd = 1e9;
    for (const s of seeds) { const d = s.base.distanceToSquared(h.base); if (d < bd) { bd = d; best = s; } }
    h.seed = best;
  }
}
const hairGeo = new THREE.ConeGeometry(1, 1, 5); hairGeo.translate(0, 0.5, 0);
const hairMat = new THREE.MeshStandardMaterial({ roughness: 0.85, color: '#ffffff' });
const fur = new THREE.InstancedMesh(hairGeo, hairMat, hairs.length); fur.castShadow = true; cat.add(fur);
const cDry = [new THREE.Color('#ffae4a'), new THREE.Color('#e0782a'), new THREE.Color('#ffe2b8')];
const cWet = [new THREE.Color('#a8541c'), new THREE.Color('#8a4214'), new THREE.Color('#b9875a')];
hairs.forEach((h, k) => { const p = h.base; const stripe = Math.sin(p.z * 26 + p.y * 6) > 0.35 ? 1 : 0;
  h.ci = (h.head && p.z > HEAD.c.z + 0.04 && p.y < HEAD.c.y) || (!h.head && p.y < BODY.c.y - 0.12 && p.z > BODY.c.z) ? 2 : stripe; });
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _c = new THREE.Color(), UP = V(0, 1, 0);
// wet 0..1 (clumped, flat, dark) ; puff 1 = normal, >1 = bristled (standing straight out)
function setFur(wet, puff) {
  const erect = clamp((puff - 1) / 0.6);
  hairs.forEach((h, k) => {
    const dry = h.n.clone().multiplyScalar(0.55 + 0.45 * erect).addScaledVector(COMB, 0.6 * (1 - erect)).normalize();
    const Ld = h.L * puff;
    const sd = h.seed.n.clone().multiplyScalar(0.45).addScaledVector(COMB, 0.75).normalize();
    const tipW = h.seed.base.clone().addScaledVector(sd, h.seed.L * 0.6);
    const vw = tipW.sub(h.base); const Lw = Math.max(0.01, vw.length()); vw.normalize();
    const dir = dry.clone().lerp(vw, wet).normalize();
    const L = lerp(Ld, Lw, wet), w = lerp(0.009, 0.006, wet) * (h.head ? 0.8 : 1);
    _q.setFromUnitVectors(UP, dir); _s.set(w, L, w); _m.compose(h.base, _q, _s); fur.setMatrixAt(k, _m);
    _c.copy(cDry[h.ci]).lerp(cWet[h.ci], wet); fur.setColorAt(k, _c);
  });
  fur.instanceMatrix.needsUpdate = true; fur.instanceColor.needsUpdate = true;
  const bc = new THREE.Color('#e8863a').lerp(new THREE.Color('#9a4c1c'), wet); body.material.color.copy(bc);
  skull.material.color.copy(new THREE.Color('#f2963c').lerp(new THREE.Color('#a8541c'), wet));
}

// ---------------- the "volume" ghost (outline of the fluffy coat) ----------------
const ghostMat = new THREE.MeshBasicMaterial({ color: '#3ddcff', transparent: true, opacity: 0.18, depthWrite: false });
const ghostWire = new THREE.MeshBasicMaterial({ color: '#aef3ff', wireframe: true, transparent: true, opacity: 0.35 });
const ghost = new THREE.Group(); scene.add(ghost);
for (const m of [ghostMat, ghostWire]) {
  const b = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 16), m); b.scale.set(BODY.r.x + 0.1, BODY.r.y + 0.1, BODY.r.z + 0.1); b.position.copy(BODY.c); ghost.add(b);
  const h = new THREE.Mesh(new THREE.SphereGeometry(HEAD.r + 0.065, 24, 14), m); h.position.copy(HEAD.c); ghost.add(h);
}
// ---------------- air pockets between the hairs ----------------
const airMat = new THREE.MeshStandardMaterial({ color: '#aef3ff', emissive: '#3ddcff', emissiveIntensity: 0.6, transparent: true, opacity: 0.75, roughness: 0.1 });
const air = [];
for (let k = 0; k < 70; k++) {
  const h = hairs[(k * 37) % hairs.length]; if (h.head) continue;
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.014 + 0.008 * (k % 3), 12, 8), airMat);
  m.userData = { h, ph: k * 1.7 }; scene.add(m); air.push(m);
}
function setAir(vis, out) {      // out 0..1: bubbles fly off (air squeezed out)
  air.forEach((m, k) => {
    const { h, ph } = m.userData; m.visible = vis > 0 && out < 1;
    const s = clamp(vis * 1.3 - (k % 5) * 0.06) * (1 - out);
    m.scale.setScalar(Math.max(0.001, s * (0.9 + 0.15 * Math.sin(ph))));
    m.position.copy(h.base).addScaledVector(h.n, h.L * (0.45 + 2.5 * ease(out)) ).add(V(0, 0.25 * ease(out), 0));
  });
}
// ---------------- water drops ----------------
const dropMat = new THREE.MeshStandardMaterial({ color: '#9fe8ff', emissive: '#3ddcff', emissiveIntensity: 0.3, transparent: true, opacity: 0.85, roughness: 0.05 });
const drops = [];
for (let k = 0; k < 40; k++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), dropMat); d.scale.y = 1.8;
  d.userData = { x: (Math.sin(k * 3.1) * 0.5) * 0.6, z: Math.cos(k * 1.7) * 0.35 - 0.05, ph: (k * 0.137) % 1 }; scene.add(d); drops.push(d); }
function setDrops(t, on) {
  drops.forEach(d => { const { x, z, ph } = d.userData; const u = (t * 1.6 + ph) % 1;
    d.visible = on && t < 2.2; d.position.set(x, lerp(1.6, SC_TOP + 0.3, u), z); });
}
// ---------------- paintbrush in a cup of water (the wet-brush analogy) ----------------
const brush = new THREE.Group(); scene.add(brush);
const BR = V(0.64, SC_TOP - 0.08, 0.4);
{
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.2, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#d8f4ff', transparent: true, opacity: 0.35, side: THREE.DoubleSide, roughness: 0.05 }));
  cup.position.set(BR.x, 0.1, BR.z); brush.add(cup);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.14, 24), new THREE.MeshStandardMaterial({ color: '#3ddcff', transparent: true, opacity: 0.45, roughness: 0.05 }));
  water.position.set(BR.x, 0.07, BR.z); brush.add(water);
}
const brushHead = new THREE.Group(); brush.add(brushHead);
const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, 0.5, 12), mat('#ff4d8d', { roughness: 0.4 }));
handle.position.y = 0.33; handle.castShadow = true; brushHead.add(handle);
const ferr = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.022, 0.06, 16), mat('#d0d0e0', { metalness: 0.8, roughness: 0.25 }));
ferr.position.y = 0.06; brushHead.add(ferr);
const bristles = [];
for (let k = 0; k < 36; k++) { const a = k * 2.39996, r = 0.018 * Math.sqrt((k + 0.5) / 36);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 5), mat('#5a3a22', { roughness: 0.7 }));
  b.userData = { o: V(Math.cos(a) * r, 0.04, Math.sin(a) * r), a }; brushHead.add(b); bristles.push(b); }
function setBrush(lift, clump) {   // lift 0 = in the water, 1 = above it ; clump 0 = splayed, 1 = a sharp point
  brushHead.position.set(BR.x, lerp(0.1, 0.48, ease(lift)), BR.z);
  bristles.forEach(b => { const { o, a } = b.userData; const spread = lerp(0.07, 0.004, clump) * (o.length() / 0.018);
    const tip = V(Math.cos(a) * spread, -0.17, Math.sin(a) * spread);
    const d = tip.clone().sub(o), L = d.length(); b.position.copy(o).addScaledVector(d, 0.5); b.quaternion.setFromUnitVectors(UP, d.normalize()); b.scale.set(1, L, 1); });
}

// ---------------- arrows ----------------
const massArrow = makeArrow(COL.pink);

function face(T, look = 'smug', earsBack = 0) {
  let talk = 0; for (const [a, b] of TALK) if (T > a && T < b) talk = Math.abs(Math.sin((T - a) * 15));
  mouth.scale.set(1, 0.25 + 1.1 * talk, 0.5);
  const lidK = look === 'smug' ? 0.55 : look === 'wow' ? 0.0 : 0.25;
  eyes.forEach(e => { e.userData.lid.scale.y = 1; e.userData.lid.rotation.x = lerp(-1.4, 0.15, 1 - lidK);
    e.userData.p.scale.set(look === 'wow' ? 0.95 : 0.5, 1, 0.5); });
  ears.forEach(g => { g.rotation.z = -g.userData.sg * lerp(0.3, 1.25, earsBack); g.rotation.x = lerp(0, -0.6, earsBack); });
  return talk;
}

const HOOK = () => cam(1.75, 0.12, 0.08, 0, HEAD.c.y - 0.1, HEAD.c.z - 0.05);

export function renderAt(T) {
  let i = 0; for (let j = 0; j < S.length; j++) if (S[j] <= T) i = j;
  const t = T - S[i], L = (i + 1 < S.length ? S[i + 1] : TOTAL) - S[i];
  const pts = { scene: i };
  stage.visible = true; park.visible = true; ghost.visible = false; brush.visible = false; massArrow.visible = false;
  setDrops(0, false); setAir(0, 0);
  cat.scale.set(1, 1, 1); head.rotation.set(0, 0, 0);
  let m = 0, beat = 0, wet = 0, puff = 1, look = 'smug', earsBack = 0;

  if (i === 0 || T >= LOOP0) {                 // hook: close-up on the round fluffy face saying its line
    const k = T >= LOOP0 ? 1 : easeIO(T / 3.0);
    if (T >= LOOP0) HOOK(); else cam(lerp(1.75, 1.4, k), lerp(0.12, -0.15, k), lerp(0.08, 0.1, k), 0, lerp(HEAD.c.y - 0.1, HEAD.c.y - 0.04, k), lerp(HEAD.c.z - 0.05, HEAD.c.z, k));
    head.rotation.set(-0.05, 0.08 * Math.sin(T * 2), 0.06 * Math.sin(T * 3));
    look = T > 1.7 && T < LOOP0 ? 'wow' : 'smug';
    pts.mouth = HEAD.c.clone().add(V(0.12, 0.08, 0.2));
    m = 0.2; beat = 0.3;
  } else if (i === 1) {                        // fat = mass (arrow down), fluffy = volume (ghost outline)
    const k = easeIO(t / L); cam(lerp(2.9, 3.2, k), lerp(0.5, -0.45, k), lerp(0.2, 0.26, k), 0, 0.42, 0);
    const a = ease((t - 0.3) / 0.5);
    if (a > 0) massArrow.set(BODY.c.clone().add(V(-0.42, 0.2, 0.32)), BODY.c.clone().add(V(-0.42, 0.2 - 0.55 * a, 0.32)));
    ghost.visible = t > 1.5; ghostMat.opacity = 0.18 * ease((t - 1.5) / 0.4); ghostWire.opacity = 0.35 * ease((t - 1.5) / 0.4);
    pts.mass = BODY.c.clone().add(V(-0.42, -0.35, 0.32)); pts.vol = BODY.c.clone().add(V(0.25, 0.45, 0));
    pts.display = DISPLAY; pts.massOn = a > 0.5; pts.volOn = t > 1.6; pts.scaleOn = t > 2.8;
    display.material.emissiveIntensity = t > 2.8 ? 1.4 : 0.6;
    look = 'smug'; m = t < 1.5 ? 0.5 : -0.3; beat = t > 2.8 ? 0.6 : 0;
  } else if (i === 2) {                        // macro into the coat: mostly air between thin hairs
    const k = easeIO(t / L); cam(lerp(1.5, 0.75, k), lerp(-1.0, -1.25, k), lerp(0.25, 0.2, k), -0.2, BODY.c.y + 0.08, -0.08);
    setAir(clamp((t - 0.9) / 1.0), 0);
    pts.air = BODY.c.clone().add(V(-BODY.r.x - 0.07, 0.12, 0.02)); pts.airOn = t > 1.0; pts.hairOn = t > 2.2;
    pts.hair = BODY.c.clone().add(V(-BODY.r.x - 0.05, -0.04, -0.12));
    m = -0.6; beat = 0.2;
  } else if (i === 3) {                        // get it wet: surface tension pulls hairs into clumps, like a paintbrush
    brush.visible = true;
    setDrops(t, true);
    wet = easeIO((t - 0.4) / 1.6);
    const lift = clamp((t - 2.8) / 0.6), clump = easeIO((t - 3.1) / 0.6);
    setBrush(lift, clump);
    look = t < 1.2 ? 'wow' : 'grump'; earsBack = 0.6 * ease(t / 0.8);
    if (t < 2.4) { const k = easeIO(t / 2.4); cam(lerp(2.2, 1.9, k), lerp(-0.3, 0.3, k), lerp(0.22, 0.16, k), 0, 0.45, 0); }
    else { const k = easeIO((t - 2.4) / 0.8); cam(lerp(1.9, 1.35, k), lerp(0.3, 0.55, k), lerp(0.16, 0.1, k), lerp(0, BR.x + 0.02, k), lerp(0.45, 0.34, k), lerp(0, BR.z, k)); }
    pts.clump = BODY.c.clone().add(V(-0.18, 0.2, 0.12)); pts.clumpOn = t > 1.2 && t < 2.5;
    pts.brush = V(BR.x, 0.72, BR.z); pts.brushOn = t > 3.0;
    m = -0.8; beat = 0;
  } else if (i === 4) {                        // the air is squeezed out: the real cat shows inside the old outline
    wet = 1; look = 'grump'; earsBack = 0.6;
    setAir(1, easeIO(t / 1.4));
    ghost.visible = true; ghostMat.opacity = 0.16; ghostWire.opacity = 0.3;
    const k = easeIO(t / L); cam(lerp(2.5, 2.2, k), lerp(-0.55, 0.15, k), lerp(0.18, 0.14, k), 0, 0.42, 0);
    pts.real = BODY.c.clone().add(V(0.0, 0.0, 0.42)); pts.realOn = t > 1.2;
    pts.ghost = BODY.c.clone().add(V(-0.3, 0.35, 0)); pts.ghostOn = t > 0.4;
    m = -0.6;
  } else if (i === 5) {                        // scared cat: tiny muscles stand every hair up -> looks bigger
    puff = 1 + 0.7 * easeIO((t - 0.4) / 1.0);
    look = 'wow'; earsBack = ease((t - 0.3) / 0.5);
    cat.scale.set(1, 1 + 0.08 * ease((t - 0.4) / 1.0), 1);
    const k = easeIO(t / L); cam(lerp(2.4, 2.9, k), lerp(0.1, 0.4, k), lerp(0.02, 0.08, k), 0, 0.45, 0);
    pts.up = BODY.c.clone().add(V(0.05, BODY.r.y + 0.26, -0.1)); pts.upOn = t > 1.0;
    pts.musc = BODY.c.clone().add(V(0.3, 0.05, 0.2)); pts.muscOn = t > 2.2;
    m = 0.7; beat = 0.5 * Math.abs(Math.sin(t * 6));
  } else {                                     // the scale decides -> back to the hook framing
    const k = easeIO(t / (LOOP0 - S[6]));
    cam(lerp(3.0, 1.25, k), lerp(-0.6, 0.12, k), lerp(0.3, 0.06, k), 0, lerp(0.4, HEAD.c.y - 0.02, k), lerp(0, HEAD.c.z, k));
    display.material.emissiveIntensity = 1.2 + 0.4 * Math.sin(T * 8);
    pts.display = DISPLAY; pts.dispOn = t < 1.9;
    look = 'smug'; m = 0.2; beat = 0.3;
  }
  if (!(i === 1 && t > 2.8) && i !== 6) display.material.emissiveIntensity = 0.6;
  setFur(wet, puff);
  face(T, look, earsBack);
  mood(m); tick(T, beat);
  for (const key in pts) {
    const v = pts[key];
    if (v instanceof THREE.Vector3) pts[key] = project(v);
  }
  return pts;
}
