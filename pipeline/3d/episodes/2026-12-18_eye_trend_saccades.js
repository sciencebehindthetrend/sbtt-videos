// TREND PHYSICS #24 — "Eye trend acting challenge" (send three messages to your friend with ONLY your eyes:
// "help me", "he's cute", "he's annoying"; Virlo: Fresh, 210 creators/week vs 1, 62M views, Dec 2026).
// Physics: the eyeball is a light (~7 g) ball turning in a socket; six muscles pull on it like strings. Small mass
// and small radius = tiny moment of inertia, so a small torque gives a huge angular acceleration: saccades reach
// hundreds of degrees per second. Without a moving target the eyes can't glide slowly, they jump (saccades), and the
// brain suppresses the blur during each jump. The white sclera around the iris makes the gaze direction easy to read.
// Structure copied from the reference episode (S -> scene index -> state -> camera -> anchors).
import { THREE, V, ease, easeIO, clamp, lerp, scene, mat, glowMat, capsule, bone, makeHumanoid, makeArrow, COL, M,
  stage, park, mood, cam, project, tick } from '../kit.js';

const S = [0.0, 4.325, 8.906, 13.935, 17.299, 22.712], TOTAL = 28.491;   // scene starts = narration line starts
// signature word timings (from the voice): hook + final replay
const SIG0 = { help: 0.24, cute: 1.41, ann: 2.3, q: 3.3 };
const SIG5 = { help: 25.19, cute: 25.8, ann: 26.63, end: 27.55 };
export const CLOSE_START = 24.85;

// ---------------- cartoon head with real eyeballs ----------------
const scleraM = mat('#ffffff', { roughness: 0.2 });
const scleraGlow = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0, roughness: 0.2 });
function makeEyeHead(r, skin, hair, irisCol, bun) {
  const g = new THREE.Group(); scene.add(g);
  const s = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), skin); s.castShadow = true; g.add(s);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(r * 1.045, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.44), hair);
  cap.rotation.x = -0.32; cap.castShadow = true; g.add(cap);
  if (bun) { const b = new THREE.Mesh(new THREE.SphereGeometry(r * 0.42, 24, 16), hair); b.position.set(0, r * 0.95, -r * 0.45); b.castShadow = true; g.add(b); }
  const er = r * 0.24;
  const eyes = [], lids = [], brows = [];
  const irisM = mat(irisCol, { roughness: 0.25 });
  for (const sg of [-1, 1]) {
    const sock = new THREE.Group(); sock.position.set(sg * r * 0.36, r * 0.1, r * 0.8); g.add(sock);
    const eye = new THREE.Group(); sock.add(eye);
    const white = new THREE.Mesh(new THREE.SphereGeometry(er, 28, 20), scleraM); eye.add(white); eye.white = white;
    const iris = new THREE.Mesh(new THREE.SphereGeometry(er * 1.004, 28, 8, 0, Math.PI * 2, 0, 0.62), irisM); iris.rotation.x = Math.PI / 2; eye.add(iris);
    const pup = new THREE.Mesh(new THREE.SphereGeometry(er * 1.009, 24, 6, 0, Math.PI * 2, 0, 0.3), M.ink); pup.rotation.x = Math.PI / 2; eye.add(pup);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(er * 0.16, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff' }));
    hl.position.set(-er * 0.32, er * 0.38, er * 0.92); sock.add(hl);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(er * 1.1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), skin); sock.add(lid);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(er * 1.5, er * 0.22, er * 0.3), hair); sock.add(brow);
    eyes.push(eye); lids.push(lid); brows.push({ m: brow, sg });
  }
  const blush = [-1, 1].map(sg => {
    const b = new THREE.Mesh(new THREE.CircleGeometry(r * 0.16, 20), new THREE.MeshBasicMaterial({ color: '#ff6f93', transparent: true, opacity: 0 }));
    b.position.set(sg * r * 0.6, -r * 0.2, r * 0.8); b.lookAt(sg * r * 2.2, -r * 0.5, r * 3); g.add(b); return b;
  });
  const smile = new THREE.Mesh(new THREE.TorusGeometry(r * 0.24, r * 0.045, 8, 24, Math.PI), M.ink);
  smile.rotation.z = Math.PI; smile.position.set(0, -r * 0.3, r * 0.94); g.add(smile);
  const flat = new THREE.Mesh(new THREE.BoxGeometry(r * 0.36, r * 0.06, r * 0.06), M.ink); flat.position.set(0, -r * 0.42, r * 0.93); g.add(flat);
  const oh = new THREE.Mesh(new THREE.SphereGeometry(r * 0.1, 16, 12), M.mouth); oh.position.set(0, -r * 0.43, r * 0.92); oh.scale.z = 0.5; g.add(oh);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(r * 0.09, 12, 8), skin); nose.position.set(0, -r * 0.12, r * 1.0); g.add(nose);
  // f: { yaw, pitch, lid (-1 wide .. +0.4 sleepy), brow (-1 angry .. +1 raised), mouth, blush }
  g.set = ({ yaw = 0, pitch = 0, lid = -0.5, brow = 0, mouth = 'smile', blushK = 0 }) => {
    eyes.forEach(e => e.rotation.set(-pitch, yaw, 0, 'YXZ'));
    lids.forEach(l => l.rotation.x = lid);
    brows.forEach(({ m, sg }) => { m.position.set(0, er * (1.35 + 0.35 * Math.max(0, brow)), er * 0.55); m.rotation.z = sg * (brow < 0 ? 0.35 * brow : -0.12 * brow); });
    smile.visible = mouth === 'smile'; flat.visible = mouth === 'flat'; oh.visible = mouth === 'o';
    blush.forEach(b => b.material.opacity = 0.6 * blushK);
  };
  g.eyes = eyes; g.er = er;
  g.set({});
  return g;
}

const A = makeHumanoid({ top: mat('#ff4d8d'), bottom: mat('#3a2a6a') });
const B = makeHumanoid({ top: mat('#3ddcff'), bottom: mat('#2a3a6a') });
A.head.visible = false; B.head.visible = false;
const HR = 0.19;
const hairA = mat('#4a2a1a', { roughness: 0.8 }), hairB = mat('#2a1a3a', { roughness: 0.8 });
const headA = makeEyeHead(HR, M.skin, hairA, '#3a9a6a', true);
const headB = makeEyeHead(HR, mat('#d9a27a', { roughness: 0.65 }), hairB, '#6a4a2a', false);

function standAt(h, head, x, z = 0, armsUp = 0, hx = 0.3) {
  const j = h.pose({ pelvis: V(x, 0.95, z), feet: [V(x - 0.15, 0.1, z + 0.03), V(x + 0.15, 0.1, z + 0.03)],
    hands: [V(x - hx, 0.72 + armsUp, z + 0.05), V(x + hx, 0.72 + armsUp, z + 0.05)] });
  head.position.copy(j.head).add(V(0, 0.02, 0));
  return j;
}

// ---------------- giant eyeball (scenes 1-3) ----------------
const ER = 0.42, EC = V(0, 1.08, 0);
const bigSock = new THREE.Group(); bigSock.position.copy(EC); scene.add(bigSock);
const bigEye = new THREE.Group(); bigSock.add(bigEye);
const bigWhite = new THREE.Mesh(new THREE.SphereGeometry(ER, 48, 32), mat('#fbf8ff', { roughness: 0.18 })); bigWhite.castShadow = true; bigEye.add(bigWhite);
const veinM = new THREE.MeshBasicMaterial({ color: '#ff9fb0', transparent: true, opacity: 0.5 });
const bigIris = new THREE.Mesh(new THREE.SphereGeometry(ER * 1.004, 48, 10, 0, Math.PI * 2, 0, 0.55), mat('#3a9a6a', { roughness: 0.2 })); bigIris.rotation.x = Math.PI / 2; bigEye.add(bigIris);
const bigPup = new THREE.Mesh(new THREE.SphereGeometry(ER * 1.008, 40, 8, 0, Math.PI * 2, 0, 0.26), M.ink); bigPup.rotation.x = Math.PI / 2; bigEye.add(bigPup);
const cornea = new THREE.Mesh(new THREE.SphereGeometry(ER * 0.62, 32, 16, 0, Math.PI * 2, 0, 0.9), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.18, roughness: 0.02, metalness: 0.3 }));
cornea.rotation.x = Math.PI / 2; cornea.position.z = ER * 0.48; bigEye.add(cornea);
const bigHl = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff' })); bigHl.position.set(-0.12, 0.15, ER * 0.98); bigSock.add(bigHl);
// optic nerve
const nerve = capsule(0.07, mat('#f2c9a0')); bigSock.add(nerve);
// socket cup behind the eye
const cup = new THREE.Mesh(new THREE.SphereGeometry(ER * 1.45, 48, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
  mat('#7a3868', { side: THREE.DoubleSide, roughness: 0.7, transparent: true, opacity: 0.32, depthWrite: false }));
cup.rotation.x = Math.PI / 2; cup.position.z = -ER * 0.05; cup.receiveShadow = true; bigSock.add(cup);

// six muscles (stylised): 4 recti from the apex behind the eye, 2 obliques
const APEX = V(0, 0, -ER * 2.1);
const muscleM = () => mat('#e2556f', { roughness: 0.5, emissive: '#ff2050', emissiveIntensity: 0 });
const nrm = (x, y, z) => V(x, y, z).normalize().multiplyScalar(ER * 0.9);
const MUS = [
  { name: 'up', from: APEX.clone().add(V(0, 0.05, 0)), at: nrm(0, 0.82, 0.57) },
  { name: 'down', from: APEX.clone().add(V(0, -0.05, 0)), at: nrm(0, -0.82, 0.57) },
  { name: 'right', from: APEX.clone().add(V(0.05, 0, 0)), at: nrm(0.82, 0, 0.57) },
  { name: 'left', from: APEX.clone().add(V(-0.05, 0, 0)), at: nrm(-0.82, 0, 0.57) },
  { name: 'so', from: V(-ER * 0.95, ER * 1.0, ER * 0.35), at: nrm(0.35, 0.75, -0.55) },
  { name: 'io', from: V(-ER * 0.95, -ER * 0.95, ER * 0.4), at: nrm(0.35, -0.75, -0.55) },
];
MUS.forEach(m => { m.mesh = capsule(0.045, muscleM()); bigSock.add(m.mesh); });
const trochlea = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.016, 8, 20), mat('#f4f0ff')); trochlea.position.copy(MUS[4].from); bigSock.add(trochlea);

const tmpQ = new THREE.Quaternion();
function setBigGaze(yaw, pitch) {
  bigEye.rotation.set(-pitch, yaw, 0, 'YXZ');
  bigEye.updateMatrix();
  const q = bigEye.quaternion;
  MUS.forEach(m => { const a = m.at.clone().applyQuaternion(q); bone(m.mesh, m.from, a); m.world = a; });
  const back = V(0, 0, -ER * 0.9).applyQuaternion(q);
  bone(nerve, back, V(0, 0, -ER * 2.3));
}
function showMuscles(k) {   // k = how many of the 6 are visible (fractional = growing)
  MUS.forEach((m, j) => { const v = clamp(k - j); m.mesh.visible = v > 0; m.mesh.scale.x = m.mesh.scale.z = v; });
  trochlea.visible = k > 4.5;
}
function glowMuscle(name, k) { MUS.forEach(m => m.mesh.material.emissiveIntensity = m.name === name ? 0.9 * k : 0); }

// saccade targets around the giant eye (scene 3)
const TG = [[-0.55, 0.25], [0.5, 0.3], [0.45, -0.35], [-0.5, -0.3], [0.0, 0.45], [-0.6, 0.0], [0.55, 0.0]];
const targets = TG.map((_, j) => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), glowMat(j % 2 ? COL.yellow : COL.cyan, 1.2)); scene.add(o); return o; });
const targetPos = TG.map(([yw, pt]) => EC.clone().add(V(Math.sin(yw) * Math.cos(pt), Math.sin(pt), Math.cos(yw) * Math.cos(pt)).multiplyScalar(1.15)));
// sweep arc (flash after each jump)
const sweepM = new THREE.MeshBasicMaterial({ color: COL.yellow, transparent: true, opacity: 0 });
let sweep = new THREE.Mesh(new THREE.TorusGeometry(ER * 1.18, 0.012, 6, 40, 1), sweepM); bigSock.add(sweep);
function setSweep(a0, a1, k) {   // arc in the plane containing both gaze directions
  bigSock.remove(sweep); sweep.geometry.dispose();
  const d0 = V(Math.sin(a0[0]) * Math.cos(a0[1]), Math.sin(a0[1]), Math.cos(a0[0]) * Math.cos(a0[1]));
  const d1 = V(Math.sin(a1[0]) * Math.cos(a1[1]), Math.sin(a1[1]), Math.cos(a1[0]) * Math.cos(a1[1]));
  const ang = d0.angleTo(d1);
  sweep = new THREE.Mesh(new THREE.TorusGeometry(ER * 1.18, 0.014, 6, 40, Math.max(0.01, ang)), sweepM); bigSock.add(sweep);
  const n = d0.clone().cross(d1).normalize();
  const xA = d0.clone(), yA = n.clone().cross(xA);
  const m = new THREE.Matrix4().makeBasis(xA, yA, n); sweep.quaternion.setFromRotationMatrix(m);
  sweepM.opacity = 0.9 * k;
}

// ---------------- room set (scene 4): picture frames to look at ----------------
const room = new THREE.Group(); scene.add(room);
const FR = [V(-0.36, 2.1, 0.75), V(-0.12, 2.16, 0.8), V(0.12, 2.1, 0.8), V(0.36, 2.15, 0.75)];
const frameCols = [COL.cyan, COL.yellow, COL.green, COL.orange];
const frames = FR.map((p, j) => {
  const f = new THREE.Group(); f.position.copy(p); room.add(f);
  const border = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.13, 0.02), mat('#f4f0ff', { roughness: 0.3 })); f.add(border);
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.1), glowMat(frameCols[j], 0.5)); pic.position.z = -0.012; pic.rotation.y = Math.PI; f.add(pic);
  const pic2 = pic.clone(); pic2.position.z = 0.012; pic2.rotation.y = 0; f.add(pic2);
  f.lookAt(V(0, 1.75, 0)); f.castShadow = true;
  return f;
});
const rayM = new THREE.MeshBasicMaterial({ color: COL.yellow, transparent: true, opacity: 0.85 });
const ray = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 8), rayM); scene.add(ray);
const dot = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), glowMat(COL.yellow, 1.5)); scene.add(dot);
const ghostM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.0 });
const ghost = []; for (let j = 0; j < 24; j++) { const g = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), ghostM); scene.add(g); ghost.push(g); }
const gazeCurve = new THREE.CatmullRomCurve3(FR.map(p => p.clone()));

const arrPull = makeArrow(COL.yellow), arrSpin = makeArrow(COL.cyan);
const thin = (a, k) => a.children.forEach(c => c.scale.x = c.scale.z = k);

// ---------------- expressions ----------------
// returns head params for the signature messages at local time u (seconds since that message started)
function exprHelp(u) {   // wide eyes, brows up, eyes dart hard toward the friend (+x) twice
  const dart = (u % 0.55) < 0.32 ? 1 : 0.15;
  return { yaw: 0.55 * dart, pitch: 0.02, lid: -0.95, brow: 1, mouth: 'flat', blushK: 0 };
}
function exprCute(u) {   // sideways-down glance, sleepy lids, blush, smile
  const k = ease(u / 0.15);
  return { yaw: -0.45 * k, pitch: -0.18 * k, lid: lerp(-0.5, -0.05, k), brow: 0.4, mouth: 'smile', blushK: k };
}
function exprAnn(u) {    // eye roll: up and across
  const k = clamp(u / 0.65), a = Math.PI * easeIO(k);
  return { yaw: -0.5 * Math.cos(a), pitch: 0.05 + 0.55 * Math.sin(a) + 0.15 * easeIO(k), lid: lerp(-0.6, -0.15, ease(u / 0.2)), brow: -0.8, mouth: 'flat', blushK: 0 };
}
function signature(T, sig) {
  if (T < sig.cute - 0.05) return ['help', exprHelp(T - sig.help)];
  if (T < sig.ann - 0.05) return ['cute', exprCute(T - (sig.cute - 0.05))];
  return ['ann', exprAnn(T - (sig.ann - 0.05))];
}

function hideAll() {
  A.setVisible(false); B.setVisible(false); headA.visible = false; headB.visible = false;
  bigSock.visible = false; targets.forEach(o => o.visible = false); room.visible = false;
  ray.visible = false; dot.visible = false; ghost.forEach(g => g.visible = false);
  arrPull.visible = false; arrSpin.visible = false; stage.visible = true; park.visible = true;
  scleraGlow.emissiveIntensity = 0;
  headA.eyes.forEach(e => e.white.material = scleraM);
}

const HOOKCAM = [2.45, 0.0, 0.03, 0, 1.62, 0];   // dist, az, el, tx, ty, tz  (close-up on her face)

export function renderAt(T) {
  let i = 0; for (let j = 0; j < S.length; j++) if (S[j] <= T) i = j;
  const t = T - S[i], L = (i + 1 < S.length ? S[i + 1] : TOTAL) - S[i];
  const pts = { scene: i };
  hideAll();
  let beat = 0, m = 0;

  if (i === 0 || (i === 5 && T >= CLOSE_START)) {
    // ---- close-up: the three eye messages ----
    A.setVisible(true); headA.visible = true;
    standAt(A, headA, 0, 0);
    const sig = i === 0 ? SIG0 : SIG5;
    let mode, e;
    if (i === 0 && T >= SIG0.q) {   // question: eyes flick left/right fast
      const n = Math.floor((T - SIG0.q) / 0.33);
      mode = 'q'; e = { yaw: n % 2 ? 0.45 : -0.45, pitch: 0.05, lid: -0.7, brow: 0.6, mouth: 'o' };
    } else if (i === 5 && T >= SIG5.end) { mode = 'help'; e = exprHelp(T - SIG5.end); }
    else [mode, e] = signature(T, sig);
    headA.set(e);
    pts.mode = mode;
    beat = mode === 'help' ? 0.6 : 0.2;
    m = mode === 'cute' ? 0.7 : mode === 'ann' ? -0.6 : 0.2;
    if (i === 0) {
      const k = ease(T / 3.3);
      cam(lerp(HOOKCAM[0], 2.2, k), lerp(0, 0.12, k), HOOKCAM[2], 0, HOOKCAM[4], 0);
      if (T >= SIG0.q) { const kk = ease((T - SIG0.q) / 1.0); cam(lerp(2.2, 2.05, kk), lerp(0.12, -0.1, kk), 0.03, 0, 1.63, 0); }
    } else {
      const loop = T > TOTAL - 0.9;
      if (!loop) { const k = ease((T - CLOSE_START) / 2.5); cam(lerp(2.1, 2.3, k), lerp(-0.12, 0.05, k), 0.03, 0, 1.62, 0); }
      else { const k = ease((T - (TOTAL - 0.9)) / 0.8); cam(lerp(2.3, HOOKCAM[0], k), lerp(0.05, 0, k), 0.03, 0, 1.62, 0); }
    }
    pts.face = project(V(0, 1.72, 0));
  } else if (i >= 1 && i <= 3) {
    // ---- the giant eyeball ----
    bigSock.visible = true; stage.visible = true;
    if (i === 1) {
      showMuscles(0); glowMuscle('', 0);
      const yaw = 0.45 * Math.sin(t * 1.3), pitch = 0.2 * Math.sin(t * 0.9 + 1);
      setBigGaze(yaw, pitch);
      const k = easeIO(t / L);
      cam(lerp(4.5, 5.0, k), lerp(0.15, 0.9, k), lerp(0.1, 0.2, k), 0, 1.02, -0.25);
      pts.eye = project(EC.clone().add(V(0, ER + 0.1, 0)));
      pts.sock = project(EC.clone().add(V(0.45, -0.55, -0.2)));
      m = -0.3;
    } else if (i === 2) {
      showMuscles(clamp(t / 1.4) * 6);
      // pull right, then up (the muscle on the side the eye turns to contracts)
      let yaw = 0, pitch = 0, name = '';
      if (t > 1.8 && t < 3.3) { const k = ease((t - 1.8) / 0.35); yaw = 0.5 * k; name = 'right'; glowMuscle(name, k); }
      else if (t >= 3.3) { const k = ease((t - 3.3) / 0.35); yaw = lerp(0.5, 0.1, k); pitch = 0.45 * k; name = 'up'; glowMuscle(name, k); }
      else glowMuscle('', 0);
      setBigGaze(yaw, pitch);
      const k = easeIO(t / L);
      cam(lerp(5.3, 4.8, k), lerp(0.75, 0.5, k), lerp(0.5, 0.4, k), 0, 1.0, -0.3);
      if (name) {
        const mm = MUS.find(q => q.name === name);
        const a = mm.world.clone().add(EC), f = mm.from.clone().add(EC);
        const dir = f.clone().sub(a).normalize();
        const out = name === 'right' ? V(0.16, 0.06, 0) : V(0.04, 0.16, 0);
        const p0 = a.clone().lerp(f, 0.15).add(out), p1 = p0.clone().addScaledVector(dir, 0.42);
        arrPull.set(p0, p1); thin(arrPull, 0.8);
        pts.pull = project(p1.clone().add(V(0.05, 0.1, 0)));
        let s0, s1;
        if (name === 'right') { s0 = EC.clone().add(V(-0.22, -ER * 0.8, ER * 0.9)); s1 = s0.clone().add(V(0.42, 0, 0)); }
        else { s0 = EC.clone().add(V(-ER * 0.95, -0.2, ER * 0.6)); s1 = s0.clone().add(V(0, 0.42, 0)); }
        arrSpin.set(s0, s1); thin(arrSpin, 0.8);
        pts.spin = project(name === 'right' ? s0.clone().lerp(s1, 0.5).add(V(0, -0.13, 0)) : s0.clone().add(V(-0.08, -0.12, 0)));
      }
      pts.six = project(EC.clone().add(V(0, -ER - 0.25, 0)));
      m = 0.4;
    } else {
      showMuscles(6);
      targets.forEach(o => o.visible = true);
      targets.forEach((o, j) => o.position.copy(targetPos[j]));
      // jump between targets: dwell 0.42 s, jump in 0.07 s (real saccades: tens of milliseconds)
      const D = 0.42, J = 0.07, n = Math.floor(t / D), u = t - n * D;
      const a0 = TG[n % TG.length], a1 = TG[(n + 1) % TG.length];
      const k = u < D - J ? 0 : easeIO((u - (D - J)) / J);
      const yaw = lerp(a0[0], a1[0], k), pitch = lerp(a0[1], a1[1], k);
      setBigGaze(yaw, pitch);
      const since = u < D - J ? u + J : 0;   // time since the last jump landed (approx)
      setSweep(TG[(n + TG.length - 1) % TG.length], a0, clamp(1 - u / 0.25));
      const jumping = u >= D - J;
      glowMuscle(jumping ? (a1[0] > a0[0] ? 'right' : 'left') : '', 1);
      pts.jump = jumping || u < 0.12;
      beat = Math.exp(-8 * u);
      const kk = easeIO(t / L);
      cam(lerp(5.0, 4.3, kk), lerp(-0.3, 0.3, kk), lerp(0.18, 0.1, kk), 0, 1.05, 0);
      pts.eye = project(EC.clone().add(V(0, ER + 0.12, 0)));
      m = 0.8;
    }
  } else if (i === 4) {
    // ---- try to slide your eyes slowly: they jump ----
    stage.visible = false; room.visible = true;
    A.setVisible(true); headA.visible = true;
    standAt(A, headA, 0, 0);
    // gaze path: phase 1 (t<2.1) the intended smooth slide (ghost dots), then actual saccades frame to frame
    const D = 0.62, J = 0.06;
    const tt = Math.max(0, t - 0.5);
    const n = Math.floor(tt / D), u = tt - n * D;
    const seq = [0, 1, 2, 3, 2, 1, 0, 1, 2, 3];
    const p0 = FR[seq[n % seq.length]], p1 = FR[seq[(n + 1) % seq.length]];
    const k = u < D - J ? 0 : easeIO((u - (D - J)) / J);
    const gp = p0.clone().lerp(p1, k);
    const eyeC = headA.position.clone().add(V(0, HR * 0.1, HR * 0.8));
    const d = gp.clone().sub(eyeC);
    const yaw = Math.atan2(d.x, d.z), pitch = Math.atan2(d.y, Math.hypot(d.x, d.z));
    headA.set({ yaw, pitch, lid: -0.6, brow: 0.3, mouth: 'flat' });
    const jumping = u >= D - J;
    ray.visible = true; dot.visible = true;
    bone(ray, eyeC.clone().addScaledVector(d.clone().normalize(), HR * 0.5), gp); ray.scale.x = ray.scale.z = 1;
    rayM.opacity = jumping ? 0.15 : 0.85;
    dot.position.copy(gp);
    const showGhost = t < 2.3;
    ghostM.opacity = showGhost ? 0.8 * clamp(t / 0.4) : 0.8 * clamp(1 - (t - 2.3) / 0.5);
    ghost.forEach((g, j) => { g.visible = ghostM.opacity > 0.01; g.position.copy(gazeCurve.getPoint(j / (ghost.length - 1))); });
    pts.jump = jumping; pts.dot = project(gp.clone().add(V(0, 0.2, 0)));
    pts.sinceJump = u < D - J ? u : 0;
    const kk = easeIO(t / L);
    cam(lerp(3.1, 2.8, kk), lerp(-0.25, 0.2, kk), 0.1, 0, 1.88, 0.3);
    m = -0.2;
  } else {
    // ---- scene 5a: the friend reads it — the white makes the gaze easy to see ----
    A.setVisible(true); B.setVisible(true); headA.visible = true; headB.visible = true;
    standAt(A, headA, -0.27, 0, 0, 0.22); standAt(B, headB, 0.27, 0.05, 0, 0.22);
    const dartK = (t % 0.8) < 0.5 ? 1 : 0;
    headA.set({ yaw: 0.55 * dartK, pitch: 0, lid: -0.85, brow: 0.8, mouth: 'flat' });
    headB.set({ yaw: -0.5, pitch: 0, lid: -0.5, brow: 0.2, mouth: 'smile' });
    headA.eyes.forEach(e => e.white.material = scleraGlow);
    scleraGlow.emissiveIntensity = 0.35 * clamp((t - 0.4) / 0.4);
    const k = easeIO(t / (CLOSE_START - S[5]));
    cam(lerp(3.5, 3.1, k), lerp(0.25, 0.05, k), 0.05, lerp(0, -0.03, k), 1.62, 0);
    pts.eyesA = project(headA.position.clone().add(V(0, HR * 0.1 + 0.02, HR)));
    pts.headB = project(headB.position.clone().add(V(0, HR + 0.1, 0)));
    m = 0.1;
  }
  mood(m);
  tick(T, beat);
  return pts;
}
