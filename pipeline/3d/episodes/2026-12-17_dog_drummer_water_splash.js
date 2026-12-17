// TREND PHYSICS #23 — "Dog Drummer" (AI remakes of Emil Vergo's water-drum clip: a serious dog pours water from a
// bottle onto the drum, flicks the bottle away, and every stick hit makes the water explode into the light).
// Physics: nothing glues water to the drum skin, only gravity holds it. The stick punches the skin down, the skin
// springs back up and carries the water up with it; then the skin decelerates / snaps back down with an acceleration
// far bigger than g. A free drop can only accelerate down at g, so it can't follow: it separates and keeps flying up.
// The skin keeps vibrating (accelerations of many g), so every hit throws a splash.
// The drops below are simulated with exactly that rule: attached while the skin's acceleration > -g, detached otherwise.
// Structure copied from the reference episode (S -> scene index -> state -> camera -> anchors).
import { THREE, V, ease, easeIO, clamp, lerp, scene, mat, glowMat, capsule, bone, ik, COL, M,
  stage, mood, cam, project, tick, makeArrow } from '../kit.js';

const S = [0.0, 5.058, 9.006, 13.658, 18.993, 23.047], TOTAL = 27.034;   // scene starts = narration line starts
const G = 9.81;

// ---------------- warm studio backlight (the "spray into the light" look) ----------------
const back = new THREE.PointLight('#ffb347', 9, 7, 1.4); back.position.set(0.2, 1.5, -1.5); scene.add(back);
const front = new THREE.PointLight('#ffd9a8', 2.5, 6, 1.6); front.position.set(0.8, 1.6, 1.6); scene.add(front);

// ---------------- floor tom ----------------
const DZ = 0.18, HY = 0.72, R = 0.34;            // drum centre z, head height, head radius
const drum = new THREE.Group(); scene.add(drum);
const shellM = mat('#ff4d8d', { roughness: 0.25, metalness: 0.35 });
const chrome = mat('#e9e6ff', { roughness: 0.15, metalness: 0.9 });
const shell = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.01, R + 0.01, 0.58, 48, 1, true), shellM);
shell.position.set(0, HY - 0.3, DZ); shell.castShadow = true; shell.receiveShadow = true; drum.add(shell);
for (const y of [HY - 0.005, HY - 0.585]) {
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R + 0.012, 0.016, 10, 64), chrome);
  rim.rotation.x = Math.PI / 2; rim.position.set(0, y, DZ); rim.castShadow = true; drum.add(rim);
}
for (let k = 0; k < 8; k++) {   // tension lugs
  const a = k / 8 * Math.PI * 2;
  const lug = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.03), chrome);
  lug.position.set(Math.cos(a) * (R + 0.025), HY - 0.25, DZ + Math.sin(a) * (R + 0.025)); drum.add(lug);
}
for (let k = 0; k < 3; k++) {   // legs
  const a = k / 3 * Math.PI * 2 + 0.5;
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 8), chrome);
  leg.position.set(Math.cos(a) * (R + 0.03), 0.1, DZ + Math.sin(a) * (R + 0.03)); drum.add(leg);
}
// drum skin: ring geometry with radial rings so it can bend; local z (after rotation) = world up
const skinGeo = new THREE.RingGeometry(0.0005, R, 64, 14);
const skin = new THREE.Mesh(skinGeo, mat('#f4f0ff', { roughness: 0.6, side: THREE.DoubleSide }));
skin.rotation.x = -Math.PI / 2; skin.position.set(0, HY, DZ); skin.receiveShadow = true; drum.add(skin);
const film = new THREE.Mesh(skinGeo, new THREE.MeshStandardMaterial({ color: '#7fd8ff', transparent: true, opacity: 0, roughness: 0.05, metalness: 0.2 }));
film.rotation.x = -Math.PI / 2; film.position.set(0, HY + 0.004, DZ); drum.add(film);
const skinBase = Float32Array.from(skinGeo.attributes.position.array);
const shape = r => Math.cos(Math.PI / 2 * Math.min(1, r / R));     // fundamental-like mode: 1 at centre, 0 at the rim
function setSkin(D) {
  const p = skinGeo.attributes.position.array;
  for (let k = 0; k < p.length; k += 3) { const r = Math.hypot(skinBase[k], skinBase[k + 1]); p[k + 2] = shape(r) * D; }
  skinGeo.attributes.position.needsUpdate = true; skinGeo.computeVertexNormals();
}

// ---------------- the dog drummer ----------------
const fur = mat('#d99a5b', { roughness: 0.8 }), cream = mat('#fbe3c2', { roughness: 0.8 }), ear = mat('#8a5530', { roughness: 0.85 });
const dog = new THREE.Group(); scene.add(dog);
const DOGZ = -0.42;
const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.45, 24), mat('#2a1f45')); stool.position.set(0, 0.225, DOGZ - 0.05); stool.castShadow = true; dog.add(stool);
const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 0.36, 8, 20), fur); body.position.set(0, 0.78, DOGZ); body.scale.set(1.05, 1, 0.85); body.castShadow = true; dog.add(body);
const belly = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 14), cream); belly.position.set(0, 0.74, DOGZ + 0.12); belly.scale.set(1, 1.5, 0.5); dog.add(belly);
for (const sg of [-1, 1]) { const h = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), fur); h.position.set(sg * 0.17, 0.52, DOGZ + 0.05); h.castShadow = true; dog.add(h); }
const headG = new THREE.Group(); dog.add(headG);
const skull = new THREE.Mesh(new THREE.SphereGeometry(0.19, 32, 24), fur); skull.castShadow = true; headG.add(skull);
const snout = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), cream); snout.position.set(0, -0.06, 0.15); snout.scale.set(1.1, 0.85, 1.25); headG.add(snout);
const nose = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), M.ink); nose.position.set(0, -0.025, 0.27); nose.scale.set(1.3, 1, 1); headG.add(nose);
for (const sg of [-1, 1]) {
  const e = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), M.ink); e.position.set(sg * 0.075, 0.045, 0.165); headG.add(e);
  const hl = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 8), new THREE.MeshBasicMaterial({ color: '#fff' })); hl.position.set(sg * 0.075 - 0.008, 0.056, 0.192); headG.add(hl);
  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.014, 0.014), M.ink); brow.position.set(sg * 0.072, 0.095, 0.165); brow.rotation.z = sg * 0.28; headG.add(brow);   // serious face
  const er = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), ear); er.position.set(sg * 0.18, -0.03, -0.01); er.scale.set(0.45, 1.25, 0.75); er.rotation.z = sg * 0.25; er.castShadow = true; headG.add(er);
}
const mouthL = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.008, 6, 16, Math.PI), M.ink); mouthL.rotation.z = Math.PI; mouthL.position.set(0, -0.115, 0.235); mouthL.scale.set(1, 0.35, 1); headG.add(mouthL);
const upperA = [0, 1].map(() => { const m = capsule(0.055, fur); dog.add(m); return m; });
const foreA = [0, 1].map(() => { const m = capsule(0.05, fur); dog.add(m); return m; });
const paws = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), cream); m.castShadow = true; dog.add(m); return m; });
const neonM = glowMat('#e6ff3a', 0.9);
const sticks = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 1, 10), neonM); m.castShadow = true; scene.add(m); return m; });
const SL = 0.44;
const SH = [-1, 1].map(sg => V(sg * 0.22, 1.02, DOGZ + 0.02));
const TGT = [V(-0.13, HY, DZ + 0.02), V(0.13, HY, DZ + 0.02)];

// bottle
const bottle = new THREE.Group(); scene.add(bottle);
const bodyB = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.2, 20), new THREE.MeshStandardMaterial({ color: '#9fe6ff', transparent: true, opacity: 0.55, roughness: 0.05 }));
bottle.add(bodyB);
const neckB = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.04, 0.05, 16), bodyB.material); neckB.position.y = 0.125; bottle.add(neckB);
const capB = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.02, 12), mat('#3ddcff')); capB.position.y = 0.16; bottle.add(capB);
const label = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.047, 0.07, 20, 1, true), mat('#ffd23f')); bottle.add(label);

// water drops (instanced spheres)
const N = 80, STREAM = 10;
const dropM = new THREE.MeshStandardMaterial({ color: '#bff3ff', emissive: '#7fd8ff', emissiveIntensity: 0.55, roughness: 0.05, metalness: 0.1 });
const dropG = new THREE.SphereGeometry(0.016, 12, 8);
const drops = new THREE.InstancedMesh(dropG, dropM, N + STREAM); drops.castShadow = true; scene.add(drops);
const dummy = new THREE.Object3D();

const arrG = makeArrow(COL.pink), arrSkin = makeArrow(COL.cyan), arrW = makeArrow(COL.yellow), arrG2 = makeArrow(COL.pink);
const thin = (a, k) => { a.children.forEach(c => c.scale.x = c.scale.z = k); };

function rng(seed) { return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }

// ---------------- membrane + drop simulation ----------------
// hits: [{t, A}] ; skin displacement D(t) = sum -A e^{-s/tau} sin(w s)   (s = t - t_hit; starts moving DOWN)
function skinD(t, hits, w, tau) { let d = 0; for (const h of hits) { const s = t - h.t; if (s >= 0) d += -h.A * Math.exp(-s / tau) * Math.sin(w * s); } return d; }
function skinV(t, hits, w, tau) { let v = 0; for (const h of hits) { const s = t - h.t; if (s >= 0) { const f = Math.exp(-s / tau); v += -h.A * f * (w * Math.cos(w * s) - Math.sin(w * s) / tau); } } return v; }

// returns drop states at sim time tEnd. appear(i) = sim time the drop lands on the skin (pour), respawn = keep the drum wet
function simulate(tStart, tEnd, hits, { w, tau, dt, seed, respawn, appear }) {
  const rnd = rng(seed);
  const place = d => { const a = rnd() * 6.283, r = R * 0.88 * Math.sqrt(rnd()); d.x = Math.cos(a) * r; d.z = Math.sin(a) * r; d.r = r; d.sh = shape(r); d.att = true; d.vx = d.vz = 0; d.boost = 1.0 + 0.7 * rnd(); d.side = 0.3 + 0.6 * rnd(); };
  const D = [];
  for (let i = 0; i < N; i++) { const d = {}; place(d); d.y = 0; d.vy = 0; d.alive = true; D.push(d); }
  let t = tStart;
  while (t < tEnd - 1e-9) {
    const h = Math.min(dt, tEnd - t);
    const sv0 = skinV(t, hits, w, tau), sv1 = skinV(t + h, hits, w, tau), sd1 = skinD(t + h, hits, w, tau);
    for (let i = 0; i < N; i++) {
      const d = D[i];
      if (!d.alive || (appear && appear(i) > t)) { d.y = d.sh * sd1; continue; }
      if (d.att) {
        const a = d.sh * (sv1 - sv0) / h;
        if (a < -G) {                    // skin accelerates down faster than free fall: the drop can't follow
          d.att = false; d.vy = d.sh * sv0;
          if (d.vy > 0.2) { d.vy *= d.boost; const k = d.side * d.vy * 0.45 / Math.max(0.05, d.r); d.vx = d.x * k; d.vz = d.z * k; }
        } else { d.vy = d.sh * sv1; d.y = d.sh * sd1; continue; }
      }
      d.vy -= G * h; d.x += d.vx * h; d.z += d.vz * h; d.y += d.vy * h;
      d.r = Math.hypot(d.x, d.z);
      if (d.r < R) { d.sh = shape(d.r); const surf = d.sh * sd1; if (d.y <= surf && d.vy < 0) { d.att = true; d.y = surf; d.vy = d.sh * sv1; d.vx = d.vz = 0; } }
      else if (d.y < -0.75) { if (respawn) { place(d); d.y = d.sh * sd1; } else d.alive = false; }
    }
    t += h;
  }
  return D;
}

function drawDrops(D, vis, flat, stream) {
  let k = 0;
  for (let i = 0; i < N; i++) {
    const d = D[i];
    const show = d.alive && vis(i);
    dummy.position.set(d.x, HY + d.y + (d.att ? 0.006 : 0), DZ + d.z);
    const s = show ? 1 : 0;
    if (d.att) dummy.scale.set(1.5 * s * flat, 0.45 * s, 1.5 * s * flat);
    else { const sp = Math.min(1.8, 1 + Math.abs(d.vy) * 0.25); dummy.scale.set(0.9 * s, sp * s, 0.9 * s); }
    dummy.updateMatrix(); drops.setMatrixAt(k++, dummy.matrix);
  }
  for (let j = 0; j < STREAM; j++) {
    const p = stream ? stream[j] : null;
    if (p) { dummy.position.copy(p); dummy.scale.set(0.8, 1.6, 0.8); } else { dummy.position.set(0, -5, 0); dummy.scale.set(0, 0, 0); }
    dummy.updateMatrix(); drops.setMatrixAt(k++, dummy.matrix);
  }
  drops.instanceMatrix.needsUpdate = true;
}

// ---------------- dog pose ----------------
function poseArm(i, paw) {
  const sg = i ? 1 : -1;
  const el = ik(SH[i], paw, 0.27, 0.27, V(sg * 0.8, -0.6, -0.2));
  bone(upperA[i], SH[i], el); bone(foreA[i], el, paw); paws[i].position.copy(paw);
}
// h = stick tip height above the head (0 = touching); returns the tip position
function poseStick(i, h, up = 0) {
  const tip = TGT[i].clone().add(V(0, h, 0));
  const dir = V((i ? 1 : -1) * 0.12, 0.55 + 0.9 * h + up, -0.85).normalize();
  const paw = tip.clone().addScaledVector(dir, SL);
  bone(sticks[i], tip, paw.clone().addScaledVector(dir, 0.04));
  sticks[i].scale.x = sticks[i].scale.z = 1;
  poseArm(i, paw);
  return tip;
}
// tip height for a paw hitting every `per` seconds starting at t0 (sim/real time u)
function hitH(u, t0, per, amp = 0.32) {
  if (u < t0 - per / 2) return amp;
  const ph = (((u - t0) % per) + per) % per / per;
  return amp * Math.pow(Math.sin(Math.PI * ph), 0.8);
}
function head(bob, tilt = 0) { headG.position.set(0, 1.36 - 0.02 * bob, DOGZ + 0.06); headG.rotation.set(0.12 + 0.12 * bob, tilt, 0); }

// ---------------- scene setups ----------------
// real-time drumming (scene 0 from 1.4 s, scenes 4 and 5): hits alternate L/R every PER/2
const PER = 0.9, RT = { w: 2 * Math.PI * 9, tau: 0.3, dt: 1 / 500 };
function rtHits(t0, tEnd) { const H = []; for (let u = t0, k = 0; u < tEnd + 0.01; u += PER / 2, k++) H.push({ t: u, A: 0.045, side: k % 2 }); return H; }
// slow motion (scenes 2-3): ONE hit by the right stick. sim time s(T): piecewise linear
const SM = { w: 2 * Math.PI * 10, tau: 0.6, dt: 1 / 6000 };
const SMK = [[S[2], -0.045], [S[2] + 0.9, 0.0], [S[2] + 2.9, 0.025], [S[3], 0.05], [S[3] + 1.6, 0.075], [S[3] + 3.2, 0.11], [S[4], 0.17]];
function smT(T) { for (let k = 0; k + 1 < SMK.length; k++) { const [a, sa] = SMK[k], [b, sb] = SMK[k + 1]; if (T <= b) return lerp(sa, sb, clamp((T - a) / (b - a))); } return SMK[SMK.length - 1][1]; }
const SMHITS = [{ t: 0, A: 0.05 }];
const SIDE = y => V((R + 0.09) * Math.sin(0.95), y, DZ + (R + 0.09) * Math.cos(0.95));

export function renderAt(T) {
  let i = 0; for (let j = 0; j < S.length; j++) if (S[j] <= T) i = j;
  const t = T - S[i], L = (i + 1 < S.length ? S[i + 1] : TOTAL) - S[i];
  const pts = {};
  [arrG, arrSkin, arrW, arrG2].forEach(a => a.visible = false);
  bottle.visible = false; film.material.opacity = 0.35;
  let beat = 0, m = 0.4;
  const loopOut = i === 5 && t > L - 0.9;

  if (i === 0 || i === 4 || i === 5) {
    // ---- real-time drumming ----
    const t0 = i === 0 ? 1.4 : S[i] + 0.25 - S[i];
    const hits = rtHits(t0, t);
    const appear = i === 0 ? (k => 0.15 + 0.75 * (k / N)) : null;
    const D = simulate(0, t, hits, { ...RT, seed: 3 + i, respawn: true, appear });
    const d = skinD(t, hits, RT.w, RT.tau);
    setSkin(d);
    let stream = null;
    if (i === 0 && t < 1.25) {
      // pour: right paw holds the bottle over the drum, then flicks it away
      const fl = clamp((t - 0.9) / 0.35);
      const bp = V(lerp(0.1, -0.9, ease(fl)), HY + 0.42 + 0.35 * Math.sin(Math.PI * fl), DZ - 0.02 + 0.2 * fl);
      bottle.visible = t < 1.25; bottle.position.copy(bp); bottle.rotation.set(0, 0, lerp(2.0, 2.0 + 6 * fl, fl));
      poseArm(1, bp.clone().add(V(0.06, 0.02, -0.03)));
      sticks[1].scale.set(0, 0, 0);
      if (t < 0.95) {
        bottle.updateMatrixWorld();
        const mouth = V(0, 0.15, 0).applyMatrix4(bottle.matrixWorld);
        stream = [];
        for (let j = 0; j < STREAM; j++) { const f = ((t * 2.6 + j / STREAM) % 1); stream.push(V(mouth.x - 0.01 * f, lerp(mouth.y, HY + 0.01, f * f), mouth.z)); }
      }
      pts.bottle = project(bp.clone().add(V(0, 0.12, 0)));
    } else {
      const tip = poseStick(1, hitH(t, t0 + PER / 2, PER));
      pts.tipR = project(tip);
    }
    const tipL = poseStick(0, i === 0 && t < 1.2 ? 0.3 : hitH(t, t0, PER));
    pts.tipL = project(tipL);
    film.material.opacity = i === 0 ? 0.35 * clamp((t - 0.2) / 0.8) : 0.35;
    drawDrops(D, k => !appear || appear(k) <= t, 1, stream);
    // last hit (for SPLASH bursts)
    let last = -9; for (const h of hits) if (h.t <= t) last = h.t;
    pts.sinceHit = t - last;
    beat = Math.exp(-6 * (t - last));
    head(beat);
    m = 0.55;
    // camera
    const close = [4.3, 0.18, 0.36, 0, 0.86, 0.0];
    if (i === 0) {
      if (t < 2.0) cam(lerp(4.3, 4.0, ease(t / 2)), 0.18 - 0.04 * t, 0.36, 0, 0.86, 0.0);
      else { const k = ease((t - 2.0) / 1.6); cam(lerp(4.0, 5.0, k), lerp(0.1, -0.35, k), lerp(0.36, 0.3, k), 0, lerp(0.86, 0.84, k), 0); }
    } else if (i === 4) {
      const k = easeIO(t / L);
      cam(lerp(4.9, 4.4, k), lerp(0.75, -0.55, k), 0.28, 0, 0.88, 0);
      // skin vs gravity arrows (beside the drum): the skin's push is many times gravity
      if (t > 1.2) {
        const kk = ease((t - 1.2) / 0.5);
        arrSkin.set(V(0.62, 0.55, DZ), V(0.62, 0.55 + 0.75 * kk, DZ));
        arrG2.set(V(-0.62, 1.05, DZ), V(-0.62, 1.05 - 0.2 * kk, DZ));
        pts.skinArr = project(V(0.62, 0.55 + 0.75 * kk + 0.08, DZ)); pts.gArr = project(V(-0.62, 0.8, DZ));
      }
    } else {
      if (!loopOut) { const k = ease(t / 1.2); cam(lerp(5.0, 4.5, k), lerp(-0.3, 0.1, k), 0.32, 0, 0.86, 0); }
      else { const k = ease((t - (L - 0.9)) / 0.8); cam(lerp(4.5, close[0], k), lerp(0.1, close[1], k), lerp(0.32, close[2], k), 0, lerp(0.86, close[4], k), 0); }
      pts.loopOut = loopOut;
    }
    pts.drum = project(V(0, HY, DZ));
  } else if (i === 1) {
    // ---- calm: water just sits there, only gravity holds it ----
    setSkin(0);
    const D = simulate(0, 0.001, [], { ...RT, seed: 9, respawn: false });
    drawDrops(D, () => true, 1, null);
    poseStick(0, 0.3); poseStick(1, 0.3);
    head(0, 0.25 * Math.sin(t * 1.2));
    m = -0.5;
    const k = easeIO(t / L);
    cam(lerp(2.6, 2.2, k), lerp(0.55, 0.95, k), lerp(0.42, 0.32, k), 0.02, lerp(0.82, 0.78, k), DZ);
    // gravity arrows on two drops
    const pick = [D[4], D[11]];
    if (t > 0.9) pick.forEach((d, j) => {
      const a = j ? arrG2 : arrG, p = V(d.x, HY + 0.02, DZ + d.z), kk = ease((t - 0.9 - 0.5 * j) / 0.4);
      if (kk > 0) { a.set(p.clone().add(V(0, 0.24, 0)), p.clone().add(V(0, 0.24 - 0.2 * kk, 0))); thin(a, 0.45); }
    });
    pts.g = project(V(D[4].x, HY + 0.24, DZ + D[4].z));
  } else {
    // ---- slow motion: one hit (scenes 2 and 3) ----
    const s = smT(T);
    const D = simulate(-0.045, s, SMHITS, { ...SM, seed: 21, respawn: false });
    const d = skinD(s, SMHITS, SM.w, SM.tau), v = skinV(s, SMHITS, SM.w, SM.tau);
    setSkin(d);
    drawDrops(D, () => true, 1, null);
    const hR = s < 0 ? 0.3 * (-s / 0.045) : Math.min(0.3, Math.max(0, -d * 0.9) + 0.25 * ease(s / 0.07));
    const tipR = poseStick(1, s < 0 ? hR : Math.max(hR, Math.max(0, -d)), 0);
    poseStick(0, 0.3);
    head(0.3);
    pts.tip = project(tipR); pts.s = s;
    const c0 = project(V(0, HY + d, DZ));
    pts.centre = c0;
    m = i === 2 ? 0.0 : 0.6;
    if (i === 2) {
      const k = easeIO(t / L);
      cam(lerp(2.7, 2.35, k), lerp(1.2, 1.0, k), 0.2, 0, lerp(0.66, 0.64, k), DZ);
      // arrows on the camera-facing side of the shell so they stay visible
      if (s > 0 && s < 0.025) arrSkin.set(SIDE(HY - 0.02), SIDE(HY - 0.22));          // punched down
      if (s >= 0.025) arrSkin.set(SIDE(HY - 0.24), SIDE(HY - 0.02));                   // springs up
      thin(arrSkin, 0.6);
    } else {
      const k = easeIO(t / L);
      cam(lerp(2.35, 3.0, k), lerp(1.0, 0.75, k), lerp(0.2, 0.22, k), 0, lerp(0.64, 0.82, k), DZ);
      if (t < 2.6) {   // skin snapping down (accel > g) while the water keeps going up
        arrSkin.set(SIDE(HY - 0.02), SIDE(HY - 0.22)); thin(arrSkin, 0.6);
        pts.down = project(SIDE(HY - 0.28));
      }
      const fly = D.filter(q => q.alive && !q.att && q.vy > 0);
      if (fly.length && t > 1.0) {
        const q = fly[Math.floor(fly.length / 2)];
        const p = V(q.x, HY + q.y + 0.04, DZ + q.z);
        arrW.set(p, p.clone().add(V(0, 0.22, 0))); thin(arrW, 0.5);
        pts.up = project(p.clone().add(V(0, 0.3, 0)));
      }
    }
  }
  mood(m);
  tick(T, beat);
  return pts;
}
