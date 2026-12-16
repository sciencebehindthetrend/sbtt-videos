// TREND PHYSICS #22 — "Steering wheel AI transition" (sit in your car, a CapCut AI template makes the steering wheel
// pass right through you). Physics: why a real wheel can't. Atoms are almost entirely empty space (blown up to a
// stadium, the nucleus is a grain of sand), but every atom is wrapped in an electron cloud. Push two clouds together:
// the electrons repel electrically, and the Pauli exclusion principle forbids them from sharing a state, so the
// clouds push back hard. That push-back is what you feel as touch. Quantum tunnelling of a whole wheel is so unlikely
// you'd wait far longer than the age of the universe (13.8 billion years). Only in AI does the wheel go through.
// Structure copied from the reference episode (S -> scene index -> state -> camera -> anchors).
import { THREE, V, ease, easeIO, clamp, lerp, scene, mat, glowMat, capsule, bone, COL, M,
  stage, park, ground, mood, cam, project, tick, makeHumanoid, makeArrow } from '../kit.js';

const S = [0.0, 3.693, 10.009, 12.826, 18.438, 20.999, 25.737], TOTAL = 29.915;   // scene starts = narration line starts
const FOG = scene.fog;

// ---------------- the car (convertible, so the driver stays visible) ----------------
const car = new THREE.Group(); scene.add(car);
const paint = mat('#ff4d8d', { roughness: 0.3, metalness: 0.25 });
const trim = mat('#2a1f45', { roughness: 0.5 });
const addBox = (w, h, d, x, y, z, m, g = car) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; g.add(b); return b; };
addBox(1.5, 0.42, 3.0, 0, 0.42, 0.35, paint);                 // body tub
addBox(0.18, 0.2, 2.2, -0.68, 0.72, 0.15, paint);             // left door top
addBox(0.18, 0.2, 2.2, 0.68, 0.72, 0.15, paint);              // right door top
addBox(1.5, 0.22, 1.05, 0, 0.72, 1.35, paint);                // hood
addBox(1.3, 0.22, 0.32, 0, 0.88, 0.78, trim);                 // dashboard
addBox(0.62, 0.12, 0.6, 0, 0.5, -0.05, trim);                 // seat base
addBox(0.62, 0.75, 0.14, 0, 0.88, -0.38, trim);               // seat back
addBox(0.5, 0.2, 0.12, 0, 1.36, -0.4, trim);                  // headrest
const wheelMat = mat('#1a1030', { roughness: 0.4 });
for (const [x, z] of [[-0.78, -0.55], [0.78, -0.55], [-0.78, 1.45], [0.78, 1.45]]) {
  const w = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 24), wheelMat); w.rotation.z = Math.PI / 2; w.position.set(x, 0.3, z); w.castShadow = true; car.add(w);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.21, 16), mat('#d9d9f0', { metalness: 0.6, roughness: 0.3 })); hub.rotation.z = Math.PI / 2; hub.position.set(x, 0.3, z); car.add(hub);
}
for (const sx of [-0.45, 0.45]) addBox(0.3, 0.12, 0.05, sx, 0.55, 1.88, glowMat('#fff4c0', 1.4));   // headlights

// ---------------- the driver ----------------
const drv = makeHumanoid({ top: mat('#ffd23f'), bottom: mat('#3946a8') });
const PELVIS = V(0, 0.6, -0.12);

// ---------------- the steering wheel ----------------
const WR = 0.26, TILT = 0.38;
const WHOME = V(0, 1.02, 0.42);
function makeWheel(m) {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(WR, 0.032, 14, 48), m); ring.castShadow = true; g.add(ring);
  for (const a of [-Math.PI / 2, Math.PI / 6, Math.PI * 5 / 6]) {
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, WR, 8), m);
    sp.position.set(Math.cos(a) * WR / 2, Math.sin(a) * WR / 2, 0); sp.rotation.z = a - Math.PI / 2; g.add(sp);
  }
  const hubM = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 20), m); hubM.rotation.x = Math.PI / 2; g.add(hubM);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.9, 10), m); col.rotation.x = Math.PI / 2; col.position.z = 0.45; g.add(col);
  return g;
}
const wheelSolidMat = mat('#2a2a3a', { roughness: 0.35, metalness: 0.3 });
const wheel = makeWheel(wheelSolidMat); scene.add(wheel);
const logo = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.065, 20), glowMat(COL.yellow, 0.8)); logo.rotation.x = Math.PI / 2; wheel.add(logo);
// "AI" ghost copies (drawn through the body so you can see the wheel inside the driver)
const ghostMat = new THREE.MeshBasicMaterial({ color: COL.cyan, transparent: true, opacity: 0.0, depthTest: false });
const ghostMat2 = new THREE.MeshBasicMaterial({ color: COL.pink, transparent: true, opacity: 0.0, depthTest: false });
const ghost = makeWheel(ghostMat); scene.add(ghost); ghost.renderOrder = 5; ghost.traverse(o => o.renderOrder = 5);
const ghost2 = makeWheel(ghostMat2); scene.add(ghost2); ghost2.traverse(o => o.renderOrder = 4);
function placeWheel(g, z, jx = 0) { g.position.set(WHOME.x + jx, WHOME.y + (z - WHOME.z) * 0.25, z); g.rotation.set(TILT, 0, 0); g.updateMatrixWorld(true); }
const onRim = (ang) => wheel.localToWorld(V(Math.sin(ang) * WR, Math.cos(ang) * WR, 0.02));

// contact (normal force) arrow for the touch scene
const touchArrow = makeArrow(COL.green);

// ---------------- the micro world (atoms), floating high in the sky ----------------
const MC = V(0, 30, 0);
const micro = new THREE.Group(); scene.add(micro);
function rng(seed) { return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
function gauss(r) { return Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r()); }
function makeAtom(col, seed) {
  const g = new THREE.Group(); micro.add(g);
  const nuc = new THREE.Group(); g.add(nuc);
  const r = rng(seed);
  for (let k = 0; k < 9; k++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 14, 10), glowMat(k % 2 ? '#ff5a5a' : '#d9d9f0', k % 2 ? 1.2 : 0.6));
    b.position.set((r() - 0.5) * 0.06, (r() - 0.5) * 0.06, (r() - 0.5) * 0.06); nuc.add(b);
  }
  // electron cloud: soft shell + a fuzz of points
  const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.6, transparent: true, opacity: 0.2, depthWrite: false, roughness: 0.4 }));
  g.add(shell);
  const N = 900, pos = new Float32Array(N * 3);
  for (let k = 0; k < N; k++) {
    let x, y, z, d; do { x = gauss(r) * 0.42; y = gauss(r) * 0.42; z = gauss(r) * 0.42; d = Math.hypot(x, y, z); } while (d > 0.98 || d < 0.12);
    pos.set([x, y, z], k * 3);
  }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: col, size: 0.032, transparent: true, opacity: 0.9, depthWrite: false }));
  g.add(pts);
  g.userData = { nuc, shell, pts };
  return g;
}
const atomA = makeAtom('#ff7aa8', 5);    // atom of the hand
const atomB = makeAtom('#3ddcff', 9);    // atom of the wheel
// stadium for the scale comparison
const stadium = new THREE.Group(); micro.add(stadium);
{
  const prof = [];
  for (let k = 0; k <= 12; k++) { const u = k / 12; prof.push(new THREE.Vector2(3.2 + 2.2 * u, -0.6 + 1.5 * u * u)); }
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(prof, 64), mat('#8f6cd6', { side: THREE.DoubleSide, roughness: 0.6 }));
  stadium.add(bowl);
  const field = new THREE.Mesh(new THREE.CircleGeometry(3.25, 64), mat('#3ccf8e', { roughness: 0.9 })); field.rotation.x = -Math.PI / 2; field.position.y = -0.6; stadium.add(field);
  for (let k = 0; k < 4; k++) {                               // seat rings
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.5 + 0.5 * k, 0.03, 6, 96), glowMat(k % 2 ? COL.yellow : COL.pink, 0.8));
    ring.rotation.x = Math.PI / 2; ring.position.y = -0.55 + 0.15 * (k + 1) ** 1.6 * 0.5; stadium.add(ring);
  }
  for (let k = 0; k < 4; k++) {                               // floodlight masts
    const a = Math.PI / 4 + k * Math.PI / 2;
    const m = capsule(0.05, trim); bone(m, V(5.4 * Math.cos(a), 0.9, 5.4 * Math.sin(a)), V(5.6 * Math.cos(a), 3.0, 5.6 * Math.sin(a))); stadium.add(m);
    const l = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.1), glowMat('#fff4c0', 2)); l.position.set(5.6 * Math.cos(a), 3.1, 5.6 * Math.sin(a)); l.lookAt(0, 0, 0); stadium.add(l);
  }
}
const grain = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), glowMat(COL.yellow, 2.5)); stadium.add(grain);
stadium.scale.setScalar(0.5);
// repulsion arrows (micro)
const repA = makeArrow(COL.pink), repB = makeArrow(COL.cyan); micro.add(repA, repB);
// minus signs on the clouds
const minusMat = glowMat('#ffffff', 1.0);
const minuses = [];
for (let k = 0; k < 6; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.03), minusMat); micro.add(m); minuses.push(m); }

micro.position.copy(MC);

// ---------------- helpers ----------------
function setArrow(a, from, to, sc) { a.scale.setScalar(sc); a.set(from, from.clone().add(to.clone().sub(from).divideScalar(sc))); }
function setWorld(w) {                                     // 'car' | 'micro'
  const c = w === 'car';
  car.visible = c; drv.setVisible(c); wheel.visible = c; ghost.visible = c; ghost2.visible = c; touchArrow.visible = false;
  park.visible = c; ground.visible = c; stage.visible = false; micro.visible = !c;
  scene.fog = c ? FOG : null;
}
function setAtoms({ ax = -0.9, bx = 0.9, squash = 0, cloudK = 1, nucGlow = 1, showB = true, showA = true, sc = 1 }) {
  atomA.position.set(ax * sc, 0, 0); atomB.position.set(bx * sc, 0, 0); atomA.scale.setScalar(sc); atomB.scale.setScalar(sc);
  atomA.visible = showA; atomB.visible = showB;
  for (const [a, sg] of [[atomA, 1], [atomB, -1]]) {
    const sx = 1 - 0.18 * squash;
    a.userData.shell.scale.set(sx, 1 + 0.06 * squash, 1 + 0.06 * squash); a.userData.pts.scale.set(sx, 1 + 0.06 * squash, 1 + 0.06 * squash);
    a.userData.shell.position.x = -sg * 0.18 * squash * 0.5; a.userData.pts.position.x = -sg * 0.18 * squash * 0.5;
    a.userData.shell.material.opacity = 0.16 * cloudK; a.userData.pts.material.opacity = 0.9 * cloudK;
    a.userData.nuc.children.forEach(b => b.material.emissiveIntensity = (b.material.color.r > 0.9 && b.material.color.g < 0.5 ? 1.2 : 0.6) * nucGlow);
  }
}
const W0 = WHOME.z;
// z of the wheel during an "AI pass-through" cycle u in [0,1]: home -> through the chest -> home
const passZ = u => W0 - 0.62 * Math.sin(Math.PI * clamp(u));

function poseDriver({ wz = W0, handsOn = true, face = 'smile', press = 0, lean = 0.05, headRot = [0, 0] }) {
  placeWheel(wheel, wz);
  const feet = [V(-0.16, 0.2, 0.62), V(0.16, 0.2, 0.62)];
  let hands;
  if (handsOn) hands = [onRim(-0.95).add(V(0, press * -0.02, 0)), onRim(0.95).add(V(0, press * -0.02, 0))];
  else hands = [V(-0.38, 1.45, 0.05), V(0.38, 1.45, 0.05)];
  return drv.pose({ pelvis: PELVIS, feet, hands, lean, face, headRot, kneeHint: V(0, 1, 0.4), elbowHint: sg => V(sg * 1.2, -0.8, -0.2) });
}
function ghosts(z, k, T) {
  const j = 0.015 * Math.sin(T * 71) * k;
  placeWheel(ghost, z, j); placeWheel(ghost2, z + 0.03 * k, -2.2 * j - 0.02 * k);
  ghostMat.opacity = 0.55 * k * (0.75 + 0.25 * Math.sin(T * 53)); ghostMat2.opacity = 0.3 * k;
  ghost.visible = ghost2.visible = k > 0.02;
  wheelSolidMat.emissive.set(COL.cyan); wheelSolidMat.emissiveIntensity = 0.5 * k;
}
const hookCam = [3.2, 0.38, 0.15, 0.0, 1.12, 0.12];
const SC = 0.45;   // atom size in the two-atom scenes

// ---------------- per-frame ----------------
export function renderAt(T) {
  let i = 0; for (let j = 0; j < S.length; j++) if (S[j] <= T) i = j;
  const t = T - S[i], L = (i + 1 < S.length ? S[i + 1] : TOTAL) - S[i];
  const pts = {}, A = {};
  let m = 0, c, world = 'car';
  const loopOut = i === 6 && t > L - 0.9;
  touchArrow.visible = false; repA.visible = repB.visible = false; minuses.forEach(x => x.visible = false);
  stadium.visible = false; grain.visible = false;

  if (i === 0) {
    // hook: the AI wheel slides back right through the driver's chest, then out again
    const u = clamp((t - 0.25) / 2.6);
    const wz = passZ(u), k = clamp(Math.sin(Math.PI * u) * 2.2);
    setWorld('car');
    const j = poseDriver({ wz, handsOn: u <= 0.05 || u >= 0.97, face: u > 0.05 && u < 0.97 ? 'wow' : 'smile', lean: 0.05 });
    ghosts(wz, k, T);
    const kk = easeIO(t / L);
    c = [lerp(hookCam[0], 2.8, kk), lerp(hookCam[1], 0.15, kk), hookCam[2], hookCam[3], hookCam[4], hookCam[5]];
    A.chest = j.chest; m = 0.3;
  } else if (i === 1) {
    if (t < 1.7) {
      // push in on the hand gripping the wheel
      setWorld('car'); const j = poseDriver({}); ghosts(W0, 0, T);
      const hp = onRim(0.95), kk = easeIO(t / 1.7);
      c = [lerp(2.8, 0.55, kk), lerp(0.15, 0.55, kk), lerp(0.15, 0.25, kk), lerp(0, hp.x, kk), lerp(1.12, hp.y, kk), lerp(0.12, hp.z, kk)];
      A.hand = hp; m = 0;
    } else {
      // inside one atom of the hand -> blown up to a stadium
      world = 'micro'; setWorld('micro');
      if (t < 4.1) {
        setAtoms({ ax: 0, showB: false, cloudK: 1, nucGlow: 1 + Math.sin(T * 8) * 0.3 });
        const kk = easeIO((t - 1.7) / 2.4);
        c = [lerp(4.5, 2.6, kk), lerp(0.2, 0.9, kk), lerp(0.1, 0.25, kk), 0, MC.y, 0];
        A.nuc = MC.clone();
        pts.sub = 0;
      } else {
        setAtoms({ ax: 0, showA: false, showB: false });
        stadium.visible = true; grain.visible = true; grain.position.set(0, -0.55, 0);
        grain.scale.setScalar(1 + 0.25 * Math.sin(T * 9));
        const kk = easeIO((t - 4.1) / (L - 4.1));
        c = [lerp(11.0, 19.0, kk), lerp(0.9, 0.5, kk), lerp(0.55, 0.75, kk), 0, MC.y - 0.1, 0];
        A.grain = MC.clone().add(V(0, -0.275, 0));
        pts.sub = 1;
      }
      m = -0.4;
    }
  } else if (i === 2) {
    // two atoms: the hand's and the wheel's, each wrapped in an electron cloud
    world = 'micro'; setWorld('micro');
    setAtoms({ ax: lerp(-1.6, -1.25, ease(t / L)), bx: lerp(1.6, 1.25, ease(t / L)), sc: SC });
    minuses.forEach((x, k) => {
      const a = k < 3 ? atomA : atomB, ang = (k % 3) * 2.1 + T * 0.9;
      x.visible = t > 0.6; x.position.copy(a.position).add(V(0.75 * SC * Math.cos(ang), 0.75 * SC * Math.sin(ang), 0.3 * SC)); x.scale.setScalar(SC * 1.6);
    });
    const kk = easeIO(t / L);
    c = [lerp(7.4, 8.4, kk), lerp(-0.35, 0.25, kk), 0.12, 0, MC.y, 0];
    A.A = MC.clone().add(atomA.position).add(V(0, 1.1 * SC, 0));
    A.B = MC.clone().add(atomB.position).add(V(0, 1.1 * SC, 0));
    m = -0.1;
  } else if (i === 3) {
    // push them together: clouds squash and shove back (electric repulsion + Pauli exclusion)
    world = 'micro'; setWorld('micro');
    const app = easeIO(clamp(t / 1.6));
    const shake = t > 1.6 ? 0.03 * Math.sin(T * 40) * Math.exp(-(t - 1.6) * 1.2) : 0;
    const x = lerp(1.25, 0.88, app) + shake;
    const sq = clamp((1.0 - x) / 0.12);
    setAtoms({ ax: -x, bx: x, squash: sq, sc: SC });
    if (t > 1.5) {
      const k = ease((t - 1.5) / 0.5), Lr = 0.5 + 0.35 * k + 0.05 * Math.sin(T * 10);
      setArrow(repA, V(-0.12, 0, 0.5), V(-0.12 - Lr * 0.7, 0, 0.5), 0.7);
      setArrow(repB, V(0.12, 0, 0.5), V(0.12 + Lr * 0.7, 0, 0.5), 0.7);
    }
    minuses.forEach((mm, k) => {
      const a = k < 3 ? atomA : atomB, sg = k < 3 ? 1 : -1, ang = (k % 3 - 1) * 0.55;
      mm.visible = true; mm.position.copy(a.position).add(V(sg * 0.7 * SC * Math.cos(ang), 0.7 * SC * Math.sin(ang), 0.35 * SC)); mm.scale.setScalar(SC * 1.6);
    });
    const kk = easeIO(t / L);
    c = [lerp(7.6, 5.6, kk), lerp(0.25, -0.3, kk), lerp(0.12, 0.2, kk), 0, MC.y, 0];
    A.contact = MC.clone();
    A.A = MC.clone().add(atomA.position).add(V(0, 1.1 * SC, 0));
    A.B = MC.clone().add(atomB.position).add(V(0, 1.1 * SC, 0));
    m = 0.5 * ease((t - 1.5) / 0.6);
  } else if (i === 4) {
    // back in the car: the hand presses the rim, the rim pushes back = touch
    setWorld('car');
    const press = 0.5 + 0.5 * Math.sin(t * 7);
    const j = poseDriver({ press: t > 0.3 ? press : 0 }); ghosts(W0, 0, T);
    const hp = onRim(0.95);
    const len = 0.1 + 0.04 * press;
    if (t > 0.3) setArrow(touchArrow, hp.clone().add(V(0.1, 0.0, 0.1)), hp.clone().add(V(0.1, 0.03 + len, 0.1)), 0.35);
    const kk = easeIO(t / L);
    c = [lerp(1.7, 1.4, kk), lerp(0.9, 0.55, kk), lerp(0.05, 0.22, kk), hp.x - 0.1, hp.y + 0.02, hp.z];
    A.hand = hp.clone();
    m = 0.35;
  } else if (i === 5) {
    // "tunnel through?": the real wheel bonks the chest and bounces back, again and again
    setWorld('car');
    const per = 1.15, u = (t % per) / per;
    const hit = 0.12;                                       // closest z (stops at the chest surface)
    const wz = u < 0.45 ? lerp(W0, hit + 0.08, easeIO(u / 0.45)) : lerp(hit + 0.08, W0, ease((u - 0.45) / 0.55));
    const bonk = u > 0.4 && u < 0.6;
    const j = poseDriver({ wz, handsOn: false, face: bonk ? 'strain' : 'wow', lean: -0.05 });
    ghosts(wz, 0, T);
    wheelSolidMat.emissive.set('#ff3030'); wheelSolidMat.emissiveIntensity = bonk ? 0.7 : 0;
    const kk = easeIO(t / L);
    c = [lerp(3.8, 3.5, kk), lerp(1.25, 1.0, kk), lerp(0.18, 0.1, kk), 0.05, 1.22, 0.15];
    pts.bonk = bonk; A.chest = V(0, 1.1, 0.2);
    m = -0.2;
  } else {
    // only in AI: through it goes again -> back to the hook framing (loop)
    setWorld('car');
    const u = clamp((t - 0.15) / 2.4);
    const wz = passZ(u), k = clamp(Math.sin(Math.PI * u) * 2.2);
    const j = poseDriver({ wz, handsOn: u <= 0.05 || u >= 0.97, face: u > 0.05 && u < 0.97 ? 'wow' : 'smile' });
    ghosts(wz, k, T);
    if (!loopOut) {
      const kk = easeIO(clamp(t / (L - 0.9)));
      c = [lerp(3.6, 3.3, kk), lerp(-0.45, -0.2, kk), 0.15, 0, 1.12, 0.12];
    } else {
      const kk = easeIO((t - (L - 0.9)) / 0.9);
      c = [lerp(3.3, hookCam[0], kk), lerp(-0.2, hookCam[1], kk), lerp(0.15, hookCam[2], kk), hookCam[3], hookCam[4], hookCam[5]];
    }
    m = 0.3;
  }

  mood(m);
  tick(T, 0);
  cam(...c);

  // ---------- 2D anchors ----------
  for (const k in A) pts[k] = project(A[k]);
  pts.world = world; pts.loopOut = loopOut;
  pts.wheel = world === 'car' ? project(wheel.position.clone()) : null;
  pts.head = world === 'car' ? project(V(0, 1.28, -0.05)) : null;
  return pts;
}
