// TREND PHYSICS #26 — "Hop Hop Hop" squash trend (fixed phone, one friend near the lens, one a few metres back; the
// back friend hops three times on "hop hop hop", the front one holds a flat palm over their head and "squashes" them
// down; hard cut, swap. Sound: Venadeaakira's sped-up Russian hook (Sept 24 2026), popularised by Gabi + twin (Oct 18);
// Rising on maketrendai Dec 19: 890 videos/day, +633%).
// Signature: "hop, hop, hop" + the flat palm pushing down on the far friend's head (forced perspective).
// Physics (geometry optics): a single lens records directions (angles), not sizes or distances. Size on screen is set
// by real size / distance, so a friend 10x farther than the hand looks 10x smaller: a whole person shrinks to palm size.
// Line the palm up on the ray to their head and the picture can't show the gap. Two eyes (two viewpoints, parallax)
// would reveal it; one lens has no depth cue. Scene = 3D set; the 2D layer is episodes/2026-12-20_hop_hop_hop_squash.py
import { THREE, V, ease, easeIO, clamp, lerp, scene, camera, mat, glowMat, capsule, bone, makeHumanoid, makeArrow, COL, M,
  stage, park, mood, cam, project, tick } from '../kit.js';

const S = [0.0, 5.0, 9.55, 13.75, 19.15, 23.15], TOTAL = 27.85;   // scene starts = narration line starts
const HOPS0 = [0.1, 0.55, 1.0], SQ0 = 1.45;                         // "hop hop hop squash" (hook)
const HOPS1 = [25.1, 25.55, 26.0], SQ1 = 26.45;                     // same at the end (loop)
export const LOOP0 = TOTAL - 0.9;

// ---------------- the set: phone on a tripod, front friend A, far friend B ----------------
const P = V(0, 1.35, 4.2);             // phone lens
const BX = 0.9, BZ = -5.8;              // far friend: 10.04 m from the lens
const F = 0.1;                          // the palm sits at 1/10 of the way to B (~1 m from the lens)
const onRay = (y, f = F) => P.clone().lerp(V(BX, y, BZ), f);   // point at fraction f on the ray lens -> (BX, y, BZ)

const phone = new THREE.Group(); scene.add(phone); phone.position.copy(P);
{
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.17, 0.012), M.ink); phone.add(body);
  const lensM = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.006, 16), glowMat(COL.cyan, 0.8));
  lensM.rotation.x = Math.PI / 2; lensM.position.set(0.02, 0.06, -0.008); phone.add(lensM);
  const screenM = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.155), glowMat('#ff8ab8', 0.7)); screenM.position.z = 0.007; phone.add(screenM);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.48, 8), mat('#2a2050')); leg.position.y = -0.82; phone.add(leg);
  for (let j = 0; j < 3; j++) {
    const a = j * 2.094, l = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.5, 8), mat('#2a2050'));
    l.position.set(0.15 * Math.cos(a), -1.35, 0.15 * Math.sin(a)); l.rotation.set(0.0, 0, 0); l.lookAt(0, -1.6, 0);
    l.rotation.x += Math.PI / 2; phone.add(l);
  }
  phone.traverse(o => { if (o.isMesh) o.castShadow = true; });
}

const A = makeHumanoid({ top: mat('#ff4d8d'), bottom: mat('#3a2a6e') });     // front friend (the squasher)
const B = makeHumanoid({ top: mat('#2bb7e0'), bottom: mat('#3946a8') });     // far friend (gets squashed)
A.g.children.forEach(o => { if (o.geometry && o.geometry.type === 'SphereGeometry' && Math.abs(o.geometry.parameters.radius - 0.062) < 1e-4) o.scale.setScalar(0.45); });
const mini = makeHumanoid({ scale: F, top: mat('#2bb7e0'), bottom: mat('#3946a8') });   // B shrunk 10x about the lens
const miniPad = new THREE.Mesh(new THREE.CircleGeometry(0.06, 32), new THREE.MeshBasicMaterial({ color: COL.yellow, transparent: true, opacity: 0.5, depthWrite: false }));
miniPad.rotation.x = -Math.PI / 2; scene.add(miniPad);

// flat palm (fingers point +x, away from A)
const palm = new THREE.Group(); scene.add(palm);
{
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.028, 0.09), M.skin); base.castShadow = true; palm.add(base);
  const r = 0.012;
  [-0.033, -0.011, 0.011, 0.033].forEach((z, q) => {
    const f = capsule(r, M.skin); const L = [0.07, 0.085, 0.08, 0.06][q];
    bone(f, V(0.05, 0, z), V(0.05 + L, 0, z)); palm.add(f);
  });
  const th = capsule(0.013, M.skin); bone(th, V(-0.02, 0, 0.045), V(0.035, 0, 0.085)); palm.add(th);
}
const PALM_HALF = 0.014;

// sight rays + "angle" wedge (lens -> B's head top / feet)
const rayM = glowMat(COL.yellow, 1.0);
const rayTop = capsule(0.012, rayM), rayBot = capsule(0.012, rayM); scene.add(rayTop, rayBot);
rayTop.castShadow = rayBot.castShadow = false;
const wedgeG = new THREE.BufferGeometry(); wedgeG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
const wedgeM = new THREE.MeshBasicMaterial({ color: COL.yellow, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false });
const wedge = new THREE.Mesh(wedgeG, wedgeM); scene.add(wedge);
function setWedge(top, k) {
  const a = wedgeG.attributes.position.array, b = V(BX, 0, BZ);
  [P, top, b].forEach((v, j) => { a[3 * j] = v.x; a[3 * j + 1] = v.y; a[3 * j + 2] = v.z; });
  wedgeG.attributes.position.needsUpdate = true; wedgeG.computeBoundingSphere();
  wedge.visible = k > 0; wedgeM.opacity = 0.22 * k;
  rayTop.visible = rayBot.visible = k > 0.02;
  const kk = clamp(k * 1.5);
  bone(rayTop, P, P.clone().lerp(top, kk)); bone(rayBot, P, P.clone().lerp(b, kk));
}

// distance bars (scene 2)
const arrNear = makeArrow(COL.yellow), arrFar = makeArrow(COL.cyan);
[arrNear, arrFar].forEach(a => a.scale.set(3.2, 1, 3.2));

// ---------------- poses ----------------
const hopY = (T, hops) => { let y = 0; for (const h of hops) { const u = (T - h) / 0.38; if (u > 0 && u < 1) y = Math.max(y, 0.2 * Math.sin(Math.PI * u)); } return y; };
// B: hop height, squat 0..1 (squashed). Returns the world y of the top of B's head.
function poseB(hop, sq) {
  const sy = 1 - 0.22 * sq;                    // cartoon squash on top of the squat
  B.g.scale.y = sy;
  const yF = 0.1 + hop / sy, pel = 0.95 + hop / sy - 0.42 * sq;
  const arm = 0.75 + hop / sy - 0.3 * sq;
  const j = B.pose({ pelvis: V(BX, pel, BZ), feet: [V(BX - 0.15, yF, BZ + 0.02), V(BX + 0.15, yF, BZ + 0.02)],
    hands: [V(BX - 0.33 - 0.12 * sq, arm, BZ + 0.08), V(BX + 0.33 + 0.12 * sq, arm, BZ + 0.08)],
    face: sq > 0.3 ? 'wow' : 'smile', kneeHint: V(0, 0, 1) });
  return (j.head.y + 0.16) * sy;
}
// palm on the ray to the point `gap` above B's head
function posePalm(headTop, gap, dx = 0) {
  const c = onRay(headTop + gap); c.y += PALM_HALF; c.x += dx;
  palm.position.copy(c); palm.rotation.set(0, 0, 0);
  A.pose({ pelvis: V(-0.58, 0.95, 2.95), feet: [V(-0.73, 0.1, 2.97), V(-0.43, 0.1, 2.97)],
    hands: [V(-0.84, 0.78, 3.02), c.clone().add(V(-0.06, 0.0, 0))], face: 'smile', elbowHint: sg => V(sg, 0.5, -0.6) });
  return c;
}
function poseMini(k) {
  mini.setVisible(k > 0); miniPad.visible = k > 0;
  if (k <= 0) return;
  // exactly B scaled by F about the lens (feet on the ray to B's feet, head on the ray to B's head)
  const g0 = onRay(0); const s = F;
  const W = (x, y, z) => P.clone().lerp(V(x, y, z), s);
  mini.pose({ pelvis: W(BX, 0.95, BZ), feet: [W(BX - 0.15, 0.1, BZ + 0.02), W(BX + 0.15, 0.1, BZ + 0.02)],
    hands: [W(BX - 0.33, 0.75, BZ + 0.08), W(BX + 0.33, 0.75, BZ + 0.08)], face: 'smile', kneeHint: V(0, 0, 1) });
  const sc = ease(k); mini.g.scale.setScalar(1);
  miniPad.position.copy(g0).add(V(0, -0.003, 0)); miniPad.material.opacity = 0.55 * k;
  mini.g.visible = k > 0.5 || (Math.floor(k * 20) % 2 === 0);   // little pop-in flicker
}

// phone-eye camera: camera AT the lens (exact forced perspective), fov in degrees
const AIM = V(BX, 1.12, BZ);
function phoneCam(fov, dx = 0, aim = AIM) {
  camera.fov = fov; camera.updateProjectionMatrix();
  camera.position.copy(P).add(V(dx, 0, -0.02)); camera.lookAt(aim.x, aim.y, aim.z); camera.updateMatrixWorld();
}
function orbitCam(d, az, el, t, fov = 30) { camera.fov = fov; camera.updateProjectionMatrix(); cam(d, az, el, t.x, t.y, t.z); }

// squash timeline for a "hop hop hop squash" block: returns { hop, sq, gap }
function squashState(T, hops, sqT, release = 99) {
  const hop = hopY(T, hops);
  let sq = ease((T - sqT) / 0.22);
  if (T > release) sq *= 1 - easeIO((T - release) / 0.6);
  const gap = lerp(0.24, 0.0, easeIO((T - (sqT - 0.3)) / 0.3)) + (T > release ? 0.24 * easeIO((T - release) / 0.6) : 0);
  return { hop, sq, gap };
}

export function renderAt(T) {
  let i = 0; for (let j = 0; j < S.length; j++) if (S[j] <= T) i = j;
  const t = T - S[i], L = (i + 1 < S.length ? S[i + 1] : TOTAL) - S[i];
  const pts = { scene: i };
  stage.visible = false; park.visible = true;
  A.setVisible(true); B.setVisible(true); phone.visible = true;
  poseMini(0); setWedge(V(BX, 1.8, BZ), 0); arrNear.visible = arrFar.visible = false;
  let m = 0, beat = 0;

  // B + palm state per scene
  let st = { hop: 0, sq: 0, gap: 0.0 };
  if (i === 0) st = squashState(T, HOPS0, SQ0);
  else if (i === 5) st = squashState(T, HOPS1, SQ1, LOOP0 - 0.05);
  if (i === 0 && T < 0.02) st = { hop: 0, sq: 0, gap: 0.24 };
  if (i === 5 && T < HOPS1[0]) {   // "So line up the palm...": palm slides in from the right onto the ray
    const k = easeIO((T - S[5] - 0.2) / 1.4);
    st = { hop: 0, sq: 0, gap: 0.24 };
  }
  if (i === 5 && T >= LOOP0 + 0.6) st = { hop: 0, sq: 0, gap: 0.24 };   // last frames = first frame
  const top = poseB(st.hop, st.sq);
  const dx = (i === 5 && T < HOPS1[0]) ? lerp(0.32, 0, easeIO((T - S[5] - 0.2) / 1.4)) : 0;
  const pc = posePalm(top, st.gap, dx);
  pts.palm = project(pc.clone());
  pts.sq = st.sq; pts.hop = st.hop;

  if (i === 0) {
    // hook: the phone's own view. Hops, squash, then push in on palm + head for the question.
    phone.visible = false;
    if (T < 2.2) phoneCam(lerp(34, 31, ease(T / 2.2)));
    else { const k = easeIO((T - 2.2) / 1.6); phoneCam(lerp(31, 20, k), 0, AIM.clone().lerp(V(BX, top + 0.1, BZ), k)); }
    if (T > 3.9) {   // start sliding sideways: hint that something is off
      const k = easeIO((T - 3.9) / 1.1);
      phoneCam(lerp(20, 28, k), lerp(0, 0.5, k), V(BX, lerp(top + 0.1, 1.0, k), BZ));
    }
    beat = st.hop > 0.05 ? 1 : 0; m = st.sq > 0.3 ? 0.6 : 0.2;
  } else if (i === 1) {
    // reveal: wide 3/4 view, there is a huge gap. Then the rays: the camera only records angles.
    const k = easeIO(t / L);
    const tgt = V(0.3, 0.0, -0.8);
    orbitCam(lerp(21.0, 23.0, k), lerp(0.28, 0.42, k), lerp(0.28, 0.33, k), tgt);
    if (t > 1.6) setWedge(V(BX, top, BZ), ease((t - 1.6) / 0.6));
    pts.gapA = project(pc.clone().add(V(0, 0.25, 0)));
    pts.gapB = project(V(BX, top + 0.1, BZ));
    pts.mid = project(pc.clone().lerp(V(BX, top, BZ), 0.5).add(V(0, 0.45, 0)));
    pts.rays = t > 1.6;
    pts.angle = project(P.clone().add(V(0.15, 0.35, -1.2)));
    m = -0.2;
  } else if (i === 2) {
    // side view: hand ~1x, friend ~10x farther
    const k = easeIO(t / L);
    const tgt = V(0.5, -0.1, -0.8);
    orbitCam(lerp(26.5, 25.0, k), lerp(0.55, 0.45, k), lerp(0.4, 0.48, k), tgt);
    const y = 0.07, xN = 0.9, xF = 1.5;
    const kN = ease((t - 0.3) / 0.6), kF = ease((t - 1.6) / 1.2);
    if (kN > 0) arrNear.set(V(xN, y, P.z), V(xN, y, lerp(P.z, pc.z, kN)));
    if (kF > 0) arrFar.set(V(xF, y, P.z), V(xF, y, lerp(P.z, BZ, kF)));
    pts.near = project(V(xN, 0.45, (P.z + pc.z) / 2));
    pts.far = project(V(xF, 0.5, (P.z + BZ) / 2));
    pts.kN = kN; pts.kF = kF;
    m = 0.1;
  } else if (i === 3) {
    // 10x farther = 10x smaller: B shrunk 10x stands right under the palm, then from the lens it covers B exactly
    setWedge(V(BX, top, BZ), 1);
    const km = clamp((t - 0.5) / 0.5);
    poseMini(km);
    if (t < 3.1) {
      const k = easeIO(t / 3.1);
      orbitCam(lerp(3.4, 2.5, k), lerp(0.9, 0.6, k), lerp(0.12, 0.06, k), pc.clone().add(V(0, -0.05, 0)));
    } else {
      // fly to the lens: the mini friend lands exactly on the real one
      const k = easeIO((t - 3.1) / 1.4);
      if (k < 1) {
        // blend from the orbit pose to the lens pose
        orbitCam(2.5, 0.6, 0.06, pc.clone().add(V(0, -0.05, 0)));
        const p0 = camera.position.clone(), q0 = camera.quaternion.clone();
        phoneCam(32);
        const p1 = camera.position.clone(), q1 = camera.quaternion.clone();
        camera.position.copy(p0.lerp(p1, k)); camera.quaternion.copy(q0.slerp(q1, k));
        camera.fov = lerp(30, 32, k); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
      } else phoneCam(32);
      if (k > 0.6) { rayTop.visible = rayBot.visible = false; wedge.visible = false; phone.visible = false; }
      miniPad.material.opacity = 0.55 * (1 - k);
      pts.lens = k >= 1;
    }
    pts.mini = project(onRay(1.0));
    pts.miniTop = project(onRay(top).add(V(0, 0.07, 0)));
    m = -0.6;
  } else if (i === 4) {
    // two eyes = two viewpoints: the palm slides off the head (parallax). One lens: locked, no depth.
    phone.visible = false;
    let dx = 0;
    if (t < 0.9) dx = lerp(0, -0.22, easeIO(t / 0.6));
    else if (t < 2.1) dx = lerp(-0.22, 0.22, easeIO((t - 0.9) / 0.6));
    else dx = lerp(0.22, 0, easeIO((t - 2.1) / 0.5));
    phoneCam(32, dx);
    pts.eye = t < 0.9 ? 'L' : (t < 2.1 ? 'R' : 'ONE');
    pts.dx = dx;
    pts.head = project(V(BX, top + 0.05, BZ));
    m = t < 2.1 ? 0.3 : -0.3;
  } else {
    // "So line up the palm, and... hop hop hop squash!" -> back to the hook frame
    phone.visible = false;
    if (T < LOOP0) phoneCam(lerp(29, 31, easeIO(t / 1.9)));
    else phoneCam(lerp(31, 34, ease((T - LOOP0) / 0.8)));
    beat = st.hop > 0.05 ? 1 : 0; m = st.sq > 0.3 ? 0.6 : 0.2;
  }
  pts.top = project(V(BX, top, BZ));
  mood(m);
  tick(T, beat);
  return pts;
}
