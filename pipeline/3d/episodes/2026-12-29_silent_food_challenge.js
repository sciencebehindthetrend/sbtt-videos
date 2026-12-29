// TREND PHYSICS #35 — the "Silent food challenge" (TikTok/Instagram game: friends take turns eating the loudest snack
// in the room — chips, crackers, a crinkly bag — as quietly as they can while a phone decibel meter sits by the plate;
// cross the limit and you're out. Fresh on Virlo Dec 28 2026: 34 creators in 7 days vs 0 the week before, 47.1M
// tracked views, top video 10.4M; stupiddope.com Dec 2026: "The needle is the referee").
// Signature: the decibel-meter needle on the phone that spikes into the red on the crunch.
// Physics: a chip is brittle, a bite sends cracks racing through it and every snap releases a burst of sound; you hear
// it far louder than the meter because the vibration also travels through your jawbone/skull to the inner ear (bone
// conduction); the meter only gets the airborne part; +10 dB = 10x the sound energy (intensity); a chip bag's thin
// plastic snaps from one crease shape to the next = clicks; lips shut + saliva softening the chip (it bends, not snaps).
// 2D layer: episodes/2026-12-29_silent_food_challenge.py
import { THREE, V, ease, easeIO, clamp, lerp, scene, mat, glowMat, makeHumanoid, COL,
  stage, park, mood, cam, camera, project, tick } from '../kit.js';

const S = [0.0, 3.045, 6.538, 11.076, 15.166, 19.832, 23.687], TOTAL = 29.551;
export const LOOP0 = TOTAL - 0.9;
const CLICKS = [2.62, 2.92, 3.25];            // "click, click, click" (local time in scene 5)

// ---------------- set: table + two chairs + bowl ----------------
const TOP = 0.74;
const set = new THREE.Group(); scene.add(set);
{
  const wood = mat('#8a5a3a', { roughness: 0.6 });
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.04, 0.85), wood); top.position.set(0, TOP - 0.02, 0);
  top.castShadow = top.receiveShadow = true; set.add(top);
  for (const [x, z] of [[-0.42, -0.37], [0.42, -0.37], [-0.42, 0.37], [0.42, 0.37]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, TOP - 0.04, 0.05), wood); leg.position.set(x, (TOP - 0.04) / 2, z); leg.castShadow = true; set.add(leg);
  }
  const cm = mat('#ff8a2a', { roughness: 0.6 });
  for (const sz of [-1, 1]) {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.4), cm); seat.position.set(0, 0.44, sz * 0.82); seat.castShadow = true; set.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.04), cm); back.position.set(0, 0.7, sz * 1.03); back.castShadow = true; set.add(back);
    for (const [x, z] of [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]]) {
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.42, 0.035), cm); l.position.set(x, 0.21, sz * 0.82 + z); set.add(l);
    }
  }
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat('#3ddcff', { side: THREE.DoubleSide, roughness: 0.3 }));
  bowl.position.set(0.1, TOP + 0.1, 0.05); bowl.castShadow = true; set.add(bowl);
}

// ---------------- chip geometry (saddle-shaped disk), optional sectors ----------------
function chipGeo(r, a0 = 0, a1 = Math.PI * 2, n = 18) {
  const g = new THREE.PlaneGeometry(2 * r, 2 * r, n, n), p = g.attributes.position;
  for (let k = 0; k < p.count; k++) {
    let x = p.getX(k), y = p.getY(k); const rr = Math.hypot(x, y);
    let a = Math.atan2(y, x); if (a < 0) a += Math.PI * 2;
    // squash into the sector [a0, a1] and the disk
    const aa = a0 + (a1 - a0) * (a / (Math.PI * 2));
    const R = Math.min(rr, r) * (1 + 0.06 * Math.sin(aa * 7));
    x = Math.cos(aa) * R; y = Math.sin(aa) * R;
    p.setXYZ(k, x, y, 0.22 * (x * x - y * y) / r);
  }
  g.computeVertexNormals(); g.userData.base = Float32Array.from(p.array); return g;
}
const chipMat = mat('#f2b632', { roughness: 0.45, side: THREE.DoubleSide, flatShading: true });
const chipMat2 = mat('#e09a1c', { roughness: 0.5, side: THREE.DoubleSide, flatShading: true });
function bendChip(mesh, b) {        // softened chip droops (bends instead of snapping)
  const g = mesh.geometry, p = g.attributes.position, base = g.userData.base;
  for (let k = 0; k < p.count; k++) {
    const x = base[3 * k], y = base[3 * k + 1], z = base[3 * k + 2];
    p.setXYZ(k, x, y, z - b * 25 * Math.max(0, y + 0.01) ** 2);
  }
  p.needsUpdate = true; g.computeVertexNormals();
}
// small chip held in the hand
const handChip = new THREE.Mesh(chipGeo(0.065), chipMat); handChip.castShadow = true; scene.add(handChip);
// bowl full of chips
for (let k = 0; k < 9; k++) {
  const c = new THREE.Mesh(chipGeo(0.04, 0, Math.PI * 2, 8), k % 2 ? chipMat : chipMat2);
  c.position.set(0.1 + 0.05 * Math.cos(k * 2.3) * (k % 3) * 0.6, TOP + 0.08 + 0.012 * (k % 3), 0.05 + 0.05 * Math.sin(k * 2.3) * (k % 3) * 0.6);
  c.rotation.set(-Math.PI / 2 + 0.4 * Math.sin(k), k, 0.3 * Math.cos(k * 1.7)); set.add(c);
}

// ---------------- the player + the friend ----------------
const P = makeHumanoid({ top: mat('#2a9d5c'), bottom: mat('#3946a8') });
const F = makeHumanoid({ top: mat('#ff4d8d'), bottom: mat('#3a2440'), hairMat: mat('#c77a2a', { roughness: 0.8 }) });
F.g.rotation.y = Math.PI;              // sits across the table, facing the player (local coords = mirrored world)
const HR = 0.15;
// chipUp 0 = chip resting by the bowl, 1 = at the mouth
function player(lean, face, chipUp = 1, chipAt = null) {
  const pelvis = V(0, 0.52, -0.8);
  const mouthGuess = V(0, 1.18, -0.45);
  const cpos = chipAt || V(lerp(0.12, 0.03, chipUp), lerp(TOP + 0.12, 1.13, chipUp), lerp(-0.2, -0.43, chipUp));
  const rh = cpos.clone().add(V(0.07, -0.05, 0.0));
  const j = P.pose({ pelvis, feet: [V(-0.13, 0.06, -0.38), V(0.13, 0.06, -0.38)],
    hands: [V(-0.22, TOP + 0.03, -0.3), rh], lean, face, headRot: [0.05, 0], kneeHint: V(0, 1, 1),
    elbowHint: sg => sg > 0 ? V(1, -1, -0.3) : V(-1, -0.4, 0) });
  const mouth = j.head.clone().add(V(0, -HR * 0.42, HR * 0.95));
  handChip.position.copy(cpos); handChip.rotation.set(0.1, -0.5, 0.25);
  return { head: j.head, mouth, chip: cpos, ear: j.head.clone().add(V(HR * 0.98, -0.01, -0.02)) };
}
function friend(face, point = 0) {
  const j = F.pose({ pelvis: V(0, 0.52, -0.8), feet: [V(-0.13, 0.06, -0.38), V(0.13, 0.06, -0.38)],
    hands: [V(-0.2, TOP + 0.03, -0.3), point > 0 ? V(lerp(0.2, 0.05, point), lerp(TOP + 0.03, 1.0, point), lerp(-0.3, -0.3, point)) : V(0.2, TOP + 0.03, -0.3)],
    lean: 0.12, face, headRot: [0.1, 0], kneeHint: V(0, 1, 1), elbowHint: sg => V(sg, -0.6, -0.3) });
  return { head: j.head.clone().multiply(V(-1, 1, -1)) };
}

// ---------------- the phone with a decibel meter (canvas screen) ----------------
const phone = new THREE.Group(); scene.add(phone);
const scrC = document.createElement('canvas'); scrC.width = 256; scrC.height = 512;
const scrT = new THREE.CanvasTexture(scrC); scrT.colorSpace = THREE.SRGBColorSpace;
{
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 0.012), mat('#1a1030', { roughness: 0.3, metalness: 0.4 }));
  body.castShadow = true; phone.add(body);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.108, 0.222), new THREE.MeshBasicMaterial({ map: scrT, toneMapped: false }));
  scr.position.z = 0.0065; phone.add(scr);
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.014, 0.07), mat('#b478ff')); stand.position.set(0, -0.12, -0.03); phone.add(stand);
}
const PH = V(-0.2, TOP + 0.235, -0.16);
{ const books = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.16), mat('#3946a8')); books.position.set(-0.2, TOP + 0.05, -0.18); books.castShadow = books.receiveShadow = true; set.add(books);
  const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.006, 0.14), mat('#ffffff')); b2.position.set(-0.2, TOP + 0.05, -0.18); b2.scale.y = 18; set.add(b2); }
phone.position.copy(PH); phone.rotation.set(-0.15, 0.55, 0);
// db -> angle on a 30..90 dB dial
const LIMIT = 55;
function screen(db, T) {
  const g = scrC.getContext('2d');
  g.fillStyle = '#0e0a1e'; g.fillRect(0, 0, 256, 512);
  const cx = 128, cy = 260, R = 100, A0 = Math.PI * 0.85, A1 = Math.PI * 2.15;
  const ang = d => A0 + (A1 - A0) * clamp((d - 30) / 60);
  g.lineWidth = 22;
  [[30, 45, '#5ae68c'], [45, LIMIT, '#ffd23f'], [LIMIT, 90, '#ff4150']].forEach(([a, b, c]) => {
    g.strokeStyle = c; g.beginPath(); g.arc(cx, cy, R, ang(a), ang(b)); g.stroke();
  });
  const a = ang(db);
  g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.lineCap = 'round';
  g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * (R - 8), cy + Math.sin(a) * (R - 8)); g.stroke();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx, cy, 12, 0, 7); g.fill();
  g.font = 'bold 64px Poppins, sans-serif'; g.textAlign = 'center';
  g.fillStyle = db >= LIMIT ? '#ff4150' : '#ffffff'; g.fillText(Math.round(db) + ' dB', cx, 410);
  g.font = 'bold 30px Poppins, sans-serif'; g.fillStyle = '#aef3ff'; g.fillText('dB METER', cx, 90);
  if (db >= LIMIT && Math.floor(T * 8) % 2 === 0) { g.fillStyle = '#ff4150'; g.fillRect(0, 0, 256, 18); g.fillRect(0, 494, 256, 18); }
  scrT.needsUpdate = true;
}
const quiet = T => 36 + 2.5 * Math.sin(T * 7) + 1.5 * Math.sin(T * 13.7);

// ---------------- giant chip (macro scene): 5 sectors that crack apart ----------------
const NSEC = 5, GR = 0.5;
const giant = new THREE.Group(); scene.add(giant); giant.visible = false;
const secs = Array.from({ length: NSEC }, (_, k) => {
  const a0 = k * Math.PI * 2 / NSEC + 0.2 * Math.sin(k * 3), a1 = (k + 1) * Math.PI * 2 / NSEC + 0.2 * Math.sin((k + 1) * 3);
  const m = new THREE.Mesh(chipGeo(GR, a0, a1, 20), k % 2 ? chipMat : chipMat2); m.castShadow = true; giant.add(m);
  // salt grains
  for (let q = 0; q < 6; q++) {
    const aa = lerp(a0, a1, (q * 0.37 + 0.2) % 1), rr = GR * (0.3 + 0.6 * ((q * 0.61) % 1));
    const x = Math.cos(aa) * rr, y = Math.sin(aa) * rr;
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 0.018), mat('#ffffff', { roughness: 0.2 }));
    s.position.set(x, y, 0.22 * (x * x - y * y) / GR + 0.008); s.rotation.set(q, q * 2, 0); m.add(s);
  }
  return { m, mid: (a0 + a1) / 2, edge: a1 };
});
const crackM = glowMat('#ffffff', 1.5);
const cracks = secs.map(s => {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 6), crackM); giant.add(c); c.userData.a = s.edge; return c;
});
const ringMat = () => new THREE.MeshBasicMaterial({ color: '#aef3ff', transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide });
const rings = Array.from({ length: 10 }, () => { const r = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 6, 48), ringMat()); r.visible = false; scene.add(r); return r; });
function ring(r, pos, age, maxR, life = 0.7, axis = null, col = '#aef3ff') {
  if (age < 0 || age > life) { r.visible = false; return; }
  r.visible = true; r.position.copy(pos); r.material.color.set(col);
  const k = age / life; r.scale.setScalar(0.02 + maxR * ease(k)); r.material.opacity = 0.85 * (1 - k);
  if (axis) r.quaternion.setFromUnitVectors(V(0, 0, 1), axis.clone().normalize()); else r.lookAt(r.position.clone().add(V(0, 0, 1)));
}
const teeth = [-1, 1].map(s => { const t = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.12, 0.12), mat('#ffffff', { roughness: 0.25 })); t.castShadow = true; scene.add(t); t.visible = false; return t; });

// ---------------- vibration path: mouth -> jawbone -> inner ear ----------------
const jawMat = glowMat('#ffd23f', 1.2);
let jawTube = null;
const dots = Array.from({ length: 14 }, () => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 8), glowMat('#ff4d8d', 1.5)); d.visible = false; scene.add(d); return d; });

// ---------------- energy blocks (scene 4): 1 -> 10 -> 100 ----------------
const blockG = new THREE.BoxGeometry(0.014, 0.014, 0.014), blockM = glowMat('#ff8a2a', 0.5);
const blocks = Array.from({ length: 111 }, () => { const b = new THREE.Mesh(blockG, blockM); b.visible = false; b.castShadow = true; scene.add(b); return b; });
function blockSet(off, n, origin, k) {   // n blocks in a 10-wide grid lying on the table
  for (let q = 0; q < n; q++) {
    const b = blocks[off + q], show = k * n > q;
    b.visible = show; if (!show) continue;
    const x = q % 10, z = Math.floor(q / 10);
    b.position.copy(origin).add(V(x * 0.017, 0.007, z * 0.017));
  }
}

// ---------------- the chip bag ----------------
const bagG = new THREE.BoxGeometry(0.2, 0.27, 0.06, 6, 8, 2);
bagG.userData.base = Float32Array.from(bagG.attributes.position.array);
const bag = new THREE.Mesh(bagG, new THREE.MeshStandardMaterial({ color: '#ff4150', metalness: 0.75, roughness: 0.25, flatShading: true }));
bag.castShadow = true; scene.add(bag);
const BAG = V(0.3, TOP + 0.135, 0.12);
bag.position.copy(BAG); bag.rotation.set(0, -0.6, 0);
function crinkle(seed, squeeze) {
  const p = bagG.attributes.position, base = bagG.userData.base;
  for (let k = 0; k < p.count; k++) {
    const x = base[3 * k], y = base[3 * k + 1], z = base[3 * k + 2];
    const h = Math.sin(x * 91 + y * 57 + seed * 12.9898) * 43758.5453; const r = h - Math.floor(h);
    const sq = 1 - squeeze * 0.35 * Math.exp(-(((y + 0.02) / 0.09) ** 2));
    p.setXYZ(k, x * sq + (r - 0.5) * 0.012, y + (r - 0.5) * 0.01, z * sq * (1 + (r - 0.5) * 0.5));
  }
  p.needsUpdate = true; bagG.computeVertexNormals();
}
crinkle(0, 0);

// ---------------- cameras ----------------
const HOOK = () => cam(1.75, -0.42, 0.06, -0.05, 1.03, -0.4);

export function renderAt(T) {
  let i = 0; for (let j = 0; j < S.length; j++) if (S[j] <= T) i = j;
  const t = T - S[i], L = (i + 1 < S.length ? S[i + 1] : TOTAL) - S[i];
  const pts = { scene: i };
  stage.visible = false; park.visible = true; set.visible = true; giant.visible = false;
  P.setVisible(true); F.setVisible(true); handChip.visible = true; phone.visible = true; bag.visible = true;
  rings.forEach(r => r.visible = false); teeth.forEach(x => x.visible = false); dots.forEach(d => d.visible = false);
  blocks.forEach(b => b.visible = false); if (jawTube) jawTube.visible = false;
  bendChip(handChip, 0);
  let m = 0, beat = 0, db = quiet(T);

  if (i === 0 || T >= LOOP0) {                 // hook: close-up, chip at the lips, phone meter in the foreground
    const tt = T >= LOOP0 ? 0 : T;
    const up = ease((tt - 0.2) / 1.2);
    const b = player(0.18, tt > 1.6 ? 'wow' : 'smile', 0.55 + 0.45 * up);
    friend('smile');
    if (T >= LOOP0) HOOK(); else { const k = easeIO(T / 3.0); cam(lerp(1.75, 1.5, k), lerp(-0.42, -0.3, k), lerp(0.06, 0.04, k), -0.05, 1.03, -0.4); }
    pts.face = b.head; pts.phone = PH.clone().add(V(0, 0.1, 0));
    db = quiet(T) + (tt > 1.6 ? 3 : 0);
    m = -0.2;
  } else if (i === 1) {                        // the game: bite -> needle spikes into the red, friend points
    const tB = 0.75;
    const bite = t > tB && t < tB + 0.9;
    player(0.22, bite ? 'strain' : 'smile', 1);
    const fr = friend(t > tB + 0.1 ? 'wow' : 'smile', ease((t - tB - 0.2) / 0.4));
    if (t > tB) for (let q = 0; q < 3; q++) ring(rings[q], handChip.position, t - tB - q * 0.12, 0.25, 0.6);
    db = t < tB ? quiet(T) : 72 + 6 * Math.sin(t * 40) * Math.exp(-(t - tB) * 1.5) - 10 * clamp((t - tB - 1.6) / 1.0);
    pts.spike = t > tB; pts.tB = t - tB; pts.phone = PH.clone().add(V(0, 0.1, 0)); pts.friend = fr.head;
    const k = easeIO(t / L); cam(lerp(2.6, 2.9, k), lerp(-1.05, -1.25, k), lerp(0.22, 0.28, k), -0.05, 0.98, -0.25);
    m = t > tB ? 0.7 : 0; beat = bite ? 1 : 0;
  } else if (i === 2) {                        // macro: a giant chip, teeth bite, cracks race out, each snap = sound
    set.visible = false; P.setVisible(false); F.setVisible(false); handChip.visible = false; phone.visible = false; bag.visible = false;
    giant.visible = true; giant.position.set(0, 1.0, 0); giant.rotation.set(-0.35, 0, 0.15 + 0.08 * t);
    const tBite = 0.9, tC = 1.3;
    teeth.forEach((x, s) => { x.visible = t < tC + 0.6; const d = s ? 1 : -1;
      x.position.copy(giant.position).add(V(0, d * lerp(0.32, 0.07, ease((t - 0.3) / (tBite - 0.3))), 0.06)); });
    cracks.forEach((c, k) => {
      const tk = tC + k * 0.38, g = clamp((t - tk) / 0.25);
      if (g <= 0) { c.visible = false; return; }
      c.visible = true; const a = c.userData.a, len = GR * 1.05 * g;
      c.position.set(Math.cos(a) * len / 2, Math.sin(a) * len / 2, 0.03); c.rotation.set(0, 0, a - Math.PI / 2); c.scale.y = len;
      const tip = V(Math.cos(a) * len, Math.sin(a) * len, 0.05).applyMatrix4(giant.matrixWorld);
      ring(rings[k], tip, t - tk - 0.2, 0.35, 0.8, V(0, 0.3, 1));
      if (k === 0) pts.crack = tip;
    });
    giant.updateMatrixWorld();
    const sep = clamp((t - (tC + NSEC * 0.38)) / 0.5);
    secs.forEach(s => s.m.position.set(Math.cos(s.mid) * 0.08 * ease(sep), Math.sin(s.mid) * 0.08 * ease(sep), 0));
    pts.snapN = Math.max(0, Math.min(NSEC, Math.floor((t - tC - 0.2) / 0.38) + 1));
    pts.chip = giant.position.clone().add(V(0, 0.42, 0)); pts.split = sep > 0;
    const k = easeIO(t / L); cam(lerp(3.5, 3.1, k), lerp(-0.35, 0.3, k), lerp(0.05, 0.12, k), 0, 1.0, 0);
    m = 0.4 + 0.3 * (pts.snapN / NSEC); beat = pts.snapN ? 0.5 : 0;
    db = t > tC ? 70 : quiet(T);
  } else if (i === 3) {                        // jawbone: the crunch rides the bone to the inner ear
    const b = player(0.2, 'strain', 1);
    friend('smile');
    if (!jawTube) {
      const pc = new THREE.CatmullRomCurve3([b.mouth.clone().add(V(0.02, -0.01, 0)), b.head.clone().add(V(0.1, -0.11, 0.07)),
        b.head.clone().add(V(0.14, -0.08, 0.0)), b.ear.clone().add(V(0.005, 0, 0))]);
      jawTube = new THREE.Mesh(new THREE.TubeGeometry(pc, 40, 0.007, 8, false), jawMat); scene.add(jawTube); jawTube.userData.c = pc;
    }
    const grow = clamp((t - 0.4) / 0.6);
    jawTube.visible = grow > 0; jawTube.geometry.setDrawRange(0, Math.floor(grow * 40) * 8 * 6);
    if (t > 0.9) dots.forEach((d, q) => { const u = ((t - 0.9) * 1.1 + q / dots.length) % 1; d.visible = true; d.position.copy(jawTube.userData.c.getPoint(u)); });
    if (t > 1.6) for (let q = 0; q < 3; q++) ring(rings[q], b.ear.clone().add(V(0.01, 0, 0)), ((t - 1.6 + q * 0.25) % 0.75), 0.09, 0.75, V(1, 0, 0), '#ff4d8d');
    for (let q = 3; q < 5; q++) ring(rings[q], b.mouth.clone().add(V(0, 0, 0.03)), ((t + (q - 3) * 0.4) % 0.8), 0.06, 0.8, V(0, 0, 1), '#aef3ff');
    pts.jaw = b.head.clone().add(V(0.12, -0.12, 0.05)); pts.ear = b.ear; pts.jawOn = t > 0.6; pts.earOn = t > 1.6;
    db = 48 + 2 * Math.sin(t * 20);
    const k = easeIO(t / L); cam(lerp(1.35, 1.15, k), lerp(1.3, 1.5, k), lerp(0.06, 0.03, k), 0.05, b.head.y - 0.08, b.head.z);
    m = 0.6; beat = 0.3;
  } else if (i === 4) {                        // the meter only hears the air; +10 dB = 10x the energy
    const b = player(0.2, t < 1.8 ? 'strain' : 'smile', 1);
    friend('smile');
    const tA = 2.0;
    if (t < tA + 0.3) for (let q = 0; q < 4; q++) {
      const a = (t + q * 0.3) % 1.2;
      const pos = b.mouth.clone().lerp(PH.clone().add(V(0, 0.05, 0)), a / 1.2);
      ring(rings[q], pos, a, 0.05, 1.2, PH.clone().sub(b.mouth), '#aef3ff');
    }
    const step = t < tA ? 0 : (t < tA + 0.8 ? 1 : 2);
    db = [40, 50, 60][step] + 0.6 * Math.sin(T * 9);
    const o = V(-0.4, TOP, 0.02);
    if (t > tA - 0.4) blockSet(0, 1, o, 1);
    if (t > tA + 0.4) blockSet(1, 10, o.clone().add(V(0, 0, 0.04)), clamp((t - tA - 0.4) / 0.3));
    if (t > tA + 1.2) blockSet(11, 100, o.clone().add(V(0, 0, 0.08)), clamp((t - tA - 1.2) / 0.6));
    pts.step = step; pts.tA = t - tA; pts.phone = PH.clone().add(V(0, 0.1, 0)); pts.air = b.mouth.clone().lerp(PH, 0.5);
    pts.b1 = o.clone().add(V(0.0, 0.02, 0)); pts.b10 = o.clone().add(V(0.08, 0.02, 0.04)); pts.b100 = o.clone().add(V(0.08, 0.02, 0.17));
    const k = easeIO(t / L);
    if (t < tA) cam(lerp(2.0, 1.8, k * 2), -0.75, 0.22, -0.1, 1.0, -0.3);
    else { const k2 = easeIO((t - tA) / (L - tA)); cam(lerp(1.15, 1.0, k2), lerp(-0.75, -0.55, k2), lerp(0.55, 0.7, k2), -0.33, TOP + 0.08, 0.0); }
    m = step * 0.4;
  } else if (i === 5) {                        // the bag: plastic snaps from crease to crease = click, click, click
    const sq = clamp((t - 1.0) / 0.4);
    let seed = 0; CLICKS.forEach((c, q) => { if (t > c) seed = q + 1; });
    crinkle(seed, sq * (0.6 + 0.15 * seed));
        // player's left hand reaches the bag
    const j = P.pose({ pelvis: V(0, 0.52, -0.8), feet: [V(-0.13, 0.06, -0.38), V(0.13, 0.06, -0.38)],
      hands: [V(-0.22, TOP + 0.03, -0.3), V(lerp(0.2, BAG.x - 0.08, sq), lerp(TOP + 0.03, BAG.y + 0.02, sq), lerp(-0.3, BAG.z - 0.06, sq))],
      lean: 0.25, face: seed ? 'wow' : 'smile', headRot: [0.25, -0.3], kneeHint: V(0, 1, 1), elbowHint: sg => V(sg, -0.6, -0.3) });
    handChip.visible = false;
    friend(seed ? 'wow' : 'smile', seed >= 2 ? 1 : 0);
    let lastC = -1; CLICKS.forEach((c, q) => { ring(rings[q], BAG.clone().add(V(0.02 * q, 0.05 - 0.04 * q, 0.06)), t - c, 0.16, 0.5, V(0.3, 0.2, 1), '#ffffff'); if (t > c) lastC = c; });
    db = lastC > 0 ? 58 + 12 * Math.exp(-(t - lastC) * 5) : quiet(T) + 4 * sq;
    pts.clicks = CLICKS.map(c => t - c); pts.bag = BAG.clone().add(V(0, 0.18, 0)); pts.phone = PH.clone().add(V(0, 0.1, 0));
    const k = easeIO(t / L); cam(lerp(1.9, 1.6, k), lerp(1.35, 1.2, k), lerp(0.3, 0.22, k), 0.2, TOP + 0.2, lerp(0.0, 0.08, k));
    m = 0.2 + 0.2 * seed; beat = lastC > 0 && t - lastC < 0.15 ? 1 : 0;
  } else {                                     // lips shut + soggy chip bends instead of snapping -> needle stays green
    const soft = ease((t - 0.8) / 1.4);
    const b = player(0.2, 'smile', 1);
    bendChip(handChip, soft * 0.9);
    friend(t > 2.6 ? 'wow' : 'smile');
    db = quiet(T);
    pts.chip = handChip.position.clone().add(V(0, 0.04, 0)); pts.soft = soft; pts.face = b.head; pts.phone = PH.clone().add(V(0, 0.1, 0));
    const k = easeIO(t / (LOOP0 - S[6]));
    cam(lerp(2.4, 1.75, k), lerp(-0.9, -0.42, k), lerp(0.15, 0.06, k), -0.05, 1.03, -0.4);
    m = -0.6;
  }
  phone.rotation.y = Math.atan2(camera.position.x - PH.x, camera.position.z - PH.z) * 0.85;
  screen(db, T);
  mood(m); tick(T, beat);
  pts.db = db;
  for (const key in pts) {
    const v = pts[key];
    if (v instanceof THREE.Vector3) pts[key] = project(v);
    else if (Array.isArray(v) && v[0] instanceof THREE.Vector3) pts[key] = v.map(project);
  }
  return pts;
}
