// TREND PHYSICS #38 — "In 2027 you will..." prediction filter (TikTok/Snapchat New Year effect: a ball stamped "2027"
// bounces down a carnival peg board (Plinko-style) and lands in a prize slot — money tree, ring, love, baby... — while the
// creator reacts; trendrundown NYE list Dec 31 2026 ("2027 you will" prediction filter, ~1.2M TikTok videos per Chatfuel),
// on4t "Your 2027 Will filter" Dec 31 2026).
// Signature: the "2027" ball bouncing down the pegs into a slot ("In 2027, you will..." + "money tree, please!").
// Physics (Galton board): each peg ~ a coin flip left/right; tiny differences in the drop grow peg after peg (chaos), so
// one ball can't be aimed; many balls pile into a bell curve because the middle slot has by far the most left/right
// paths (10 rows: C(10,5) = 252 of 1024 paths) while an edge slot has exactly one (all lefts: 1 in 1024).
// 2D layer: episodes/2027-01-01_2027_prediction_peg_board.py
import { THREE, V, ease, easeIO, clamp, lerp, scene, mat, glowMat, COL, makeHumanoid, M,
  stage, park, mood, cam, project, tick } from '../kit.js';

const S = [0.0, 4.78, 8.73, 13.36, 17.26, 22.56], TOTAL = 29.743;
export const LOOP0 = TOTAL - 0.9;

// ---------------- the peg board (faces +z) ----------------
const NR = 10, DX = 0.13, DY = 0.115, YTOP = 2.05, ZP = 0.06, RB = 0.042, RP = 0.016;
const YBIN0 = 0.36, YBIN1 = 0.93;                  // bin floor / top of dividers
const rowY = r => YTOP - r * DY;
const pegX = (r, k) => (k - r / 2) * DX;
const binX = b => (b - 5) * DX;
const board = new THREE.Group(); scene.add(board);
{
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.66, 2.5, 0.05), mat('#1f1440', { roughness: 0.7 }));
  back.position.set(0, 0.25 + 1.25, -0.03); back.receiveShadow = true; back.castShadow = true; board.add(back);
  const frameM = glowMat('#ff4d8d', 0.8);
  for (const [w, h, x, y] of [[1.74, 0.05, 0, 2.77], [1.74, 0.05, 0, 0.25], [0.05, 2.55, -0.85, 1.5], [0.05, 2.55, 0.85, 1.5]]) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), frameM); f.position.set(x, y, 0.0); board.add(f);
  }
  // legs
  for (const x of [-0.7, 0.7]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.3, 0.06), mat('#1a1030')); l.position.set(x, 0.15, -0.03); board.add(l); }
}
const pegMat = glowMat('#aef3ff', 0.7);
const pegs = [];
{
  const g = new THREE.CylinderGeometry(RP, RP, 0.08, 12);
  for (let r = 0; r < NR; r++) for (let k = 0; k <= r; k++) {
    const m = new THREE.Mesh(g, pegMat.clone()); m.rotation.x = Math.PI / 2; m.position.set(pegX(r, k), rowY(r), ZP - 0.02);
    board.add(m); pegs.push({ m, r, k });
  }
}
const peg = (r, k) => pegs.find(p => p.r === r && p.k === k);
// bins
const BINC = ['#3ddcff', '#b478ff', '#ff4d8d', '#ff8a2a', '#5ae68c', '#ffd23f', '#5ae68c', '#ff8a2a', '#ff4d8d', '#b478ff', '#3ddcff'];
{
  for (let b = 0; b <= 11; b++) {
    const d = new THREE.Mesh(new THREE.BoxGeometry(0.014, YBIN1 - YBIN0, 0.1), mat('#f7f2ff', { roughness: 0.3 }));
    d.position.set((b - 5.5) * DX, (YBIN0 + YBIN1) / 2, ZP); board.add(d);
  }
  const fl = new THREE.Mesh(new THREE.BoxGeometry(11 * DX + 0.02, 0.03, 0.12), mat('#f7f2ff')); fl.position.set(0, YBIN0 - 0.015, ZP); board.add(fl);
  for (let b = 0; b < 11; b++) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(DX - 0.02, 0.05, 0.02), glowMat(BINC[b], 0.9)); s.position.set(binX(b), YBIN0 - 0.07, ZP + 0.05); board.add(s);
  }
}
// sign "IN 2027 YOU WILL..."
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const signTex = canvasTex(1024, 192, (g, w, h) => {
  g.fillStyle = '#ffd23f'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1a1030'; g.font = 'bold 104px Poppins, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('IN 2027 YOU WILL...', w / 2, h / 2 + 6);
});
const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.28), new THREE.MeshStandardMaterial({ map: signTex, emissive: '#ffd23f', emissiveIntensity: 0.25, emissiveMap: signTex }));
sign.position.set(0, 2.52, 0.0); board.add(sign); sign.visible = false;   // the phrase is shown in 2D (titles zone)

// ---------------- prizes under the slots ----------------
const prizes = new THREE.Group(); scene.add(prizes);
const gold = mat('#ffc93a', { metalness: 0.8, roughness: 0.25 });
const tree = new THREE.Group(); tree.position.set(binX(5), 0.12, 0.22); prizes.add(tree);
{
  const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.026, 0.14, 8), mat('#6b4226')); tr.position.y = 0.07; tree.add(tr);
  const lf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.085, 0), mat('#3ccf8e', { flatShading: true })); lf.position.y = 0.19; tree.add(lf);
  for (let k = 0; k < 7; k++) {
    const a = k * 2.4, c = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.006, 16), gold);
    c.position.set(Math.cos(a) * 0.08, 0.15 + 0.05 * Math.sin(k * 1.7), Math.sin(a) * 0.05 + 0.04); c.rotation.x = Math.PI / 2; tree.add(c);
  }
}
const ring = new THREE.Group(); ring.position.set(binX(0), 0.2, 0.22); prizes.add(ring);
{
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.014, 10, 32), gold); ring.add(band);
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.035, 0), glowMat('#aef3ff', 0.6)); gem.position.y = 0.085; ring.add(gem);
}
const heart = new THREE.Group(); heart.position.set(binX(10), 0.2, 0.22); prizes.add(heart);
{
  const hm = glowMat('#ff4d8d', 0.4);
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.042, 16, 12), hm); b.position.set(s * 0.034, 0.02, 0); heart.add(b); }
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.1, 24), hm); cone.rotation.z = Math.PI; cone.position.y = -0.04; heart.add(cone);
}

// ---------------- the 2027 balls ----------------
const ballTex = canvasTex(512, 256, (g, w, h) => {
  g.fillStyle = '#ffd23f'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ff4d8d'; g.fillRect(0, h * 0.3, w, h * 0.4);
  g.fillStyle = '#ffffff'; g.font = 'bold 82px Poppins, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const x of [0.25, 0.75]) g.fillText('2027', w * x, h / 2 + 4);
});
function makeBall(col) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(RB, 32, 20), col ? glowMat(col, 0.4) : new THREE.MeshStandardMaterial({ map: ballTex, roughness: 0.3, emissive: '#ffffff', emissiveMap: ballTex, emissiveIntensity: 0.15 }));
  m.castShadow = true; scene.add(m); return m;
}
const ball = makeBall(null), ballB = makeBall('#3ddcff');
const ghosts = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(RB, 24, 16), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.35, depthWrite: false })); scene.add(m); return m; });

// path = string of 'L'/'R' (10 decisions). u in rows: -1..0 drop to the first peg, r..r+1 hop from peg r to r+1, 10..11 fall into the bin
function contact(path, r) {
  let k = 0; for (let j = 0; j < r; j++) if (path[j] === 'R') k++;
  if (r >= NR) return V(binX(k), rowY(NR - 1) - DY * 0.9, ZP + 0.05);
  const side = path[r] === 'R' ? 1 : -1;
  return V(pegX(r, k) + side * 0.012, rowY(r) + RP + RB - 0.004, ZP + 0.05);
}
function binOf(path) { let k = 0; for (const c of path) if (c === 'R') k++; return k; }
function ballPos(path, u, restY = YBIN0 + RB, x0 = 0) {
  if (u < 0) { const c = contact(path, 0), s = u + 1; const p = V(lerp(x0, c.x, s), lerp(YTOP + 0.2, c.y, s * s), c.z); return p; }
  if (u >= NR) {
    const c = contact(path, NR), s = clamp((u - NR) / 1.0);
    return V(c.x, lerp(c.y, restY, s * s), c.z);
  }
  const r = Math.floor(u), s = u - r, a = contact(path, r), b = contact(path, r + 1);
  const p = a.clone().lerp(b, s); p.y += 0.055 * 4 * s * (1 - s) - (r + 1 >= NR ? 0 : 0); return p;
}
function placeBall(m, p) { m.visible = true; m.position.copy(p); m.rotation.set(0, 0.3, -p.x / RB); }
function pegGlow(path, u) {                          // flash the peg just hit
  pegs.forEach(p => { p.m.material.emissiveIntensity = 0.7; });
  if (u < 0 || u >= NR) return;
  const r = Math.floor(u), s = u - r; let k = 0; for (let j = 0; j < r; j++) if (path[j] === 'R') k++;
  const pg = peg(r, k); if (pg) pg.m.material.emissiveIntensity = 0.7 + 2.5 * Math.max(0, 1 - s / 0.35);
}

// ---------------- the crowd: stacked balls in the bins + falling balls ----------------
const TARGET = [0, 1, 3, 9, 15, 18, 15, 9, 3, 1, 0];
const stackM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.029, 12, 8), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.35 }), 80);
stackM.castShadow = true; scene.add(stackM);
const flyM = new THREE.InstancedMesh(new THREE.SphereGeometry(RB * 0.8, 14, 10), glowMat('#ffd23f', 0.35), 12); flyM.castShadow = true; scene.add(flyM);
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _c = new THREE.Color();
const stackPos = (b, n) => V(binX(b) + (n % 2 ? 0.029 : -0.029), YBIN0 + 0.029 + Math.floor(n / 2) * 0.052, ZP + 0.05);
function setStacks(f, dim = 1) {                     // f in 0..1 fraction filled
  let n = 0;
  for (let b = 0; b < 11; b++) {
    const cnt = Math.round(TARGET[b] * f);
    for (let j = 0; j < cnt; j++) {
      _m.compose(stackPos(b, j), _q.identity(), V(1, 1, 1)); stackM.setMatrixAt(n, _m);
      _c.set(BINC[b]).multiplyScalar(dim); stackM.setColorAt(n, _c); n++;
    }
  }
  stackM.count = n; stackM.visible = n > 0;
  stackM.instanceMatrix.needsUpdate = true; if (stackM.instanceColor) stackM.instanceColor.needsUpdate = true;
}
function rndPath(seed) { let s = seed * 9301 + 49297, p = ''; for (let j = 0; j < NR; j++) { s = (s * 16807) % 2147483647; p += (s / 2147483647) < 0.5 ? 'L' : 'R'; } return p; }
const FLY = Array.from({ length: 12 }, (_, k) => ({ path: rndPath(k + 3), ph: k / 12 }));
function setFlyers(t, on) {                          // stream of balls, one cycle = 1.4 s
  flyM.visible = on; if (!on) return;
  FLY.forEach((f, k) => {
    const u = (((t / 1.4 + f.ph) % 1) + 1) % 1 * 12 - 1;
    _m.compose(ballPos(f.path, u), _q.identity(), V(1, 1, 1)); flyM.setMatrixAt(k, _m);
  });
  flyM.instanceMatrix.needsUpdate = true;
}

// ---------------- glowing paths (scene 4) ----------------
function pathTube(path, col, w = 0.012) {
  const pts = []; for (let u = -0.6; u <= NR + 0.35; u += 0.1) pts.push(ballPos(path, u).add(V(0, 0, 0.02)));
  const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 220, w, 8, false);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9, depthWrite: false }));
  scene.add(m); m.userData.n = geo.index.count; return m;
}
const MID = ['RLRLLRRLRL', 'LLRRRLRLLR', 'RRLLRLLRRL', 'LRLRRLRLRL', 'RLLRLRRLLR', 'LRRLLRLRRL'];
const midTubes = MID.map(p => pathTube(p, '#3ddcff'));
const edgeTube = pathTube('LLLLLLLLLL', '#ff4150', 0.016);
function reveal(m, k) { m.visible = k > 0; const n = Math.floor(m.userData.n * clamp(k) / 3) * 3; m.geometry.setDrawRange(0, n); }

// ---------------- the creator ----------------
const person = makeHumanoid({ top: mat('#ff8a2a'), bottom: mat('#3946a8') });
const PX = 1.02, PZ = 0.5;
function posePerson(T, mode) {
  const b = 0.02 * Math.sin(T * 5);
  let hands, face = 'smile', head = [0.05, -0.45];
  if (mode === 'please') { hands = [V(PX - 0.04, 1.27 + b, PZ + 0.24), V(PX + 0.04, 1.27 + b, PZ + 0.24)]; face = 'wow'; }
  else if (mode === 'yay') { hands = [V(PX - 0.35, 1.95 + b * 2, PZ + 0.05), V(PX + 0.35, 1.95 + b * 2, PZ + 0.05)]; face = 'wow'; head = [-0.1, -0.2]; }
  else if (mode === 'point') { hands = [V(PX - 0.5, 1.45, PZ + 0.15), V(PX + 0.22, 0.95, PZ + 0.05)]; head = [0.0, -0.6]; }
  else if (mode === 'wow') { hands = [V(PX - 0.12, 1.55, PZ + 0.25), V(PX + 0.12, 1.55, PZ + 0.25)]; face = 'wow'; head = [0.1, -0.55]; }
  else { hands = [V(PX - 0.22, 0.95, PZ + 0.05), V(PX + 0.22, 0.95, PZ + 0.05)]; }
  person.pose({ pelvis: V(PX, 0.93, PZ), feet: [V(PX - 0.12, 0.07, PZ + 0.02), V(PX + 0.12, 0.07, PZ + 0.02)], hands, face, headRot: head,
    elbowHint: sg => V(sg, -0.5, -0.2) });
}

// ---------------- hook ----------------
const HOOKP = 'RLRLLRRLRL';                          // 5 rights -> middle slot (money tree)
const HROW = 0.3;                                    // s per row in the hook
const hookU = t => 1 + t / HROW;                    // at t = 0 the ball is already bouncing (row 1)
const TRACK = (p, d = 2.3) => cam(d, -0.2, 0.06, p.x * 0.8, p.y - 0.02, ZP);
const WIDE = (az = 0, d = 7.6, ty = 1.1, el = 0.06, tx = 0.12) => cam(d, az, el, tx, ty, 0.1);
const LAND = (NR + 1 - 1) * HROW;                    // hook time when the ball reaches the bin floor

export function renderAt(T) {
  let i = 0; for (let j = 0; j < S.length; j++) if (S[j] <= T) i = j;
  const t = T - S[i], L = (i + 1 < S.length ? S[i + 1] : TOTAL) - S[i];
  const pts = { scene: i };
  stage.visible = true; park.visible = true;
  ball.visible = true; ballB.visible = false; ghosts.forEach(g => g.visible = false);
  setStacks(0); setFlyers(0, false); midTubes.forEach(m => m.visible = false); edgeTube.visible = false;
  tree.scale.setScalar(1); tree.rotation.y = 0;
  let m = 0, beat = 0, pmode = 'idle';

  const hookState = (th, camK) => {                  // th = time on the hook clock
    const u = hookU(th);
    placeBall(ball, ballPos(HOOKP, u)); pegGlow(HOOKP, u);
    pmode = th < LAND ? 'please' : 'yay';
    if (th >= LAND) { const s = th - LAND; tree.scale.setScalar(1 + 0.5 * Math.exp(-s * 3) * Math.abs(Math.sin(s * 10))); tree.rotation.y = s * 2; }
    pts.ballP = project(ball.position.clone().add(V(0, 0.08, 0)));
    pts.treeP = project(tree.position.clone().add(V(0, -0.02, 0)));
    pts.landK = th - LAND;
    beat = th >= LAND ? Math.exp(-(th - LAND) * 4) : 0;
    return u;
  };

  if (T >= LOOP0) {                                  // loop: back to the hook framing, ball bouncing at row 1 again
    const th = T - TOTAL;                            // -0.9..0 -> ball drops from the top to row 1 at T = TOTAL
    const u = hookU(th);
    if (u < 0.2) { placeBall(ball, ballPos(HOOKP, -1 + (th + 0.9) / 0.9 * 1.2)); pegGlow(HOOKP, -1); }
    else hookState(th, 0);
    pmode = 'please'; TRACK(ball.position); m = 0.3;
    pts.ballP = project(ball.position.clone().add(V(0, 0.08, 0)));
  } else if (i === 0) {
    hookState(T, 0);
    const bp = ballPos(HOOKP, hookU(Math.min(T, LAND + 0.3)));
    if (T < 3.4) TRACK(bp);
    else { const k2 = easeIO((T - 3.4) / (S[1] - 3.4)); cam(lerp(2.3, 7.6, k2), lerp(-0.2, -0.25, k2), 0.06, lerp(bp.x * 0.8, 0.12, k2), lerp(bp.y - 0.02, 1.1, k2), lerp(ZP, 0.1, k2)); }
    m = T >= LAND ? 0.8 : 0.3;
  } else if (i === 1) {                              // every peg is a coin flip: slow motion on rows 3..6
    const RT = 0.95, u = 3 + t / RT, path = 'RLRLRLRLRL';
    const p = ballPos(path, u); placeBall(ball, p); pegGlow(path, u);
    const r = Math.floor(u), s = u - r;
    // ghosts: at each contact show both outcomes
    if (s < 0.75) {
      let k = 0; for (let j = 0; j < r; j++) if (path[j] === 'R') k++;
      const c = contact(path, r), gs = ease(s / 0.6);
      for (const [gi, side] of [[0, -1], [1, 1]]) {
        const g = ghosts[gi], q = V(pegX(r, k) + side * DX / 2 * gs, c.y - DY * gs + 0.055 * 4 * gs * (1 - gs) * 0.5, c.z);
        g.visible = true; g.position.copy(q); g.material.opacity = 0.45 * (1 - s / 0.75);
      }
      pts.gL = project(ghosts[0].position.clone().add(V(-0.07, 0.0, 0))); pts.gR = project(ghosts[1].position.clone().add(V(0.07, 0.0, 0)));
      pts.gOn = s > 0.05 && s < 0.7;
    }
    const cz = ball.position;
    cam(lerp(1.7, 1.35, easeIO(t / L)), lerp(0.35, -0.25, easeIO(t / L)), 0.12, cz.x * 0.6, lerp(rowY(3), rowY(6.5), easeIO(t / L)), ZP);
    pmode = 'wow'; m = 0.0;
    pts.ballP = project(ball.position.clone().add(V(0, 0.09, 0)));
  } else if (i === 2) {                              // chaos: two balls a hair apart
    const RT = 0.26, u = -1 + Math.max(0, t - 0.5) / RT;
    const A = 'RLRRLRLRRL', B = 'RLLLRLLRLL';       // share the first two pegs, then split: slot 6 vs slot 3
    const pa = ballPos(A, u, YBIN0 + RB, -0.002), pb = ballPos(B, u, YBIN0 + RB, 0.002);
    pb.x += 0.0; pb.z += 0.0;
    placeBall(ball, pa.add(V(-0.012 * clamp(1 - u), 0, 0))); placeBall(ballB, pb.add(V(0.012 * clamp(1 - u), 0, 0)));
    pegGlow(A, u);
    const k = easeIO(t / L);
    if (u < NR + 0.6) WIDE(lerp(-0.25, 0.2, k));
    else { const k3 = easeIO((u - NR - 0.6) / 1.4); WIDE(lerp(-0.25, 0.2, k), lerp(7.6, 3.6, k3), lerp(1.1, 0.62, k3), 0.06, lerp(0.12, 0.0, k3)); }
    pts.startP = project(V(0, YTOP + 0.25, ZP)); pts.startOn = u < 1.2;
    pts.aP = project(ball.position.clone().add(V(0, -0.1, 0))); pts.bP = project(ballB.position.clone().add(V(0, -0.1, 0)));
    pts.endOn = u > NR + 1.0;
    pmode = u > NR + 1 ? 'point' : 'wow'; m = -0.2 + 0.4 * clamp(u / 10);
  } else if (i === 3) {                              // many balls -> bell curve
    ball.visible = false;
    const f = easeIO(clamp((t - 0.3) / (L - 0.8)));
    setStacks(f); setFlyers(t, true);
    const k = easeIO(t / L);
    WIDE(lerp(0.3, -0.1, k), lerp(8.0, 7.4, k), 1.1, lerp(0.02, 0.1, k));
    pts.bellOn = f > 0.55; pts.bellK = clamp((f - 0.55) / 0.4);
    pts.bell = []; for (let b = 0; b <= 20; b++) { const x = (b / 2 - 5), h = 18 * Math.exp(-x * x / 5); pts.bell.push(project(V(x * DX, YBIN0 + 0.029 + Math.max(0, h / 2) * 0.052 + 0.05, ZP + 0.05))); }
    pts.midP = project(V(0, YBIN0 + 9 * 0.052 + 0.16, ZP)); pts.edgeP = project(V(binX(10), YBIN0 + 0.2, ZP));
    pmode = f > 0.6 ? 'yay' : 'wow'; m = 0.2 + 0.4 * f;
  } else if (i === 4) {                              // paths: many to the middle, one to the edge
    ball.visible = false;
    setStacks(1, 0.35);
    midTubes.forEach((tb, j) => reveal(tb, (t - 0.2 - j * 0.32) / 0.9));
    reveal(edgeTube, (t - 2.9) / 1.2);
    const k = easeIO(t / L);
    WIDE(lerp(-0.1, -0.4, k), lerp(7.4, 7.8, k), 1.1, lerp(0.12, 0.26, k), 0.05);
    pts.midP = project(V(0, YBIN1 + 0.08, ZP)); pts.midOn = t > 0.6;
    pts.edgeP = project(V(binX(0), YBIN1 + 0.08, ZP)); pts.edgeOn = t > 3.3;
    pmode = t > 3.3 ? 'point' : 'idle'; m = t > 3.0 ? -0.4 : 0.3;
  } else {                                           // 1 in 1024 -> money tree in the middle -> back to the hook
    const k = easeIO(clamp(t / (LOOP0 - S[5])));
    const fadeU = t < 2.8;
    if (fadeU) { setStacks(1, 0.6); ball.visible = false; }
    else { ball.visible = false; }
    if (t < 2.8) reveal(edgeTube, 1);
    const ts = t - 0.2; tree.scale.setScalar(1 + 0.35 * Math.max(0, Math.sin(Math.min(ts, 6) * 3)) * (ts > 3.0 ? 1 : 0)); tree.rotation.y = ts;
    const top = ballPos(HOOKP, -1);
    if (t < 2.8) { const a = easeIO(t / 2.8); cam(lerp(4.6, 3.4, a), lerp(-0.35, -0.2, a), 0.1, lerp(-0.2, -0.45, a), lerp(1.2, 0.75, a), 0.1); }
    else if (t < 4.5) { const a = easeIO((t - 2.8) / 0.9); cam(lerp(3.4, 2.4, a), lerp(-0.2, 0.12, a), 0.1, lerp(-0.45, 0.02, a), lerp(0.75, 0.42, a), 0.1); }
    else { const a = easeIO((t - 4.5) / (LOOP0 - S[5] - 4.5)); cam(lerp(2.4, 2.3, a), lerp(0.12, -0.2, a), lerp(0.1, 0.06, a), lerp(0.02, top.x * 0.8, a), lerp(0.42, top.y - 0.02, a), lerp(0.1, ZP, a)); }
    pts.edgeP = project(V(binX(0), YBIN1 + 0.08, ZP)); pts.edgeOn = t < 2.8;
    pts.treeP = project(tree.position.clone().add(V(0, -0.02, 0))); pts.treeOn = t > 3.0 && t < 4.6;
    pmode = t > 3.0 ? 'please' : 'point'; m = t > 3.0 ? 0.6 : -0.3;
  }
  posePerson(T, pmode);
  mood(m); tick(T, beat);
  return pts;
}
