// TREND PHYSICS #37 — "In the Air Tonight" at 11:56:20 (New Year's Eve midnight-song countdown: start Phil Collins'
// "In the Air Tonight" at 11:56:20 pm so its famous drum fill (~3:40 into the album version) lands exactly at midnight;
// promoted by Collins' own TikTok account, Rock Cellar "Ring in 2027", trendrundown NYE list Dec 30 2026, stupiddope Dec 2026).
// Signature: the drum fill hitting at midnight (11:56:20 -> 00:00:00 clock + the fill on the kit + DRUM FILL! burst).
// Physics: sound reflects off hard walls; delayed reflections pile up into a decaying tail (reverb); heavy compression
// squashes the loud direct hit and lifts the quiet reflections (giant room); a noise gate keyed by the drum then cuts
// everything off a fraction of a second later -> huge but short "gated reverb" (Padgham/Collins, found via a heavily
// compressed talkback mic at Townhouse Studios during Peter Gabriel's "Intruder" sessions).
// 2D layer: episodes/2026-12-31_in_the_air_tonight_gated_reverb.py
import { THREE, V, ease, easeIO, clamp, lerp, scene, mat, glowMat, COL, makeHumanoid, M,
  stage, park, mood, cam, project, tick } from '../kit.js';

const S = [0.0, 3.031, 7.982, 12.698, 17.393, 20.893, 24.649], TOTAL = 28.849;
export const LOOP0 = TOTAL - 0.9;
const BOOM = 19.24, GATE_T = 0.38;            // the gated hit on "Boom", gate closes GATE_T later

// ---------------- the drum kit (faces +z, drummer behind it) ----------------
const kit = new THREE.Group(); scene.add(kit);
const shellMat = mat('#ff4d8d', { roughness: 0.35, metalness: 0.15 });
const headMat = mat('#f7f2ff', { roughness: 0.6 });
const chrome = mat('#d8d8e8', { metalness: 0.9, roughness: 0.2 });
function drum(r, h, pos, tiltX = 0) {
  const g = new THREE.Group(); g.position.copy(pos); g.rotation.x = tiltX; kit.add(g);
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 40), shellMat); sh.castShadow = true; g.add(sh);
  const hd = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.01, r * 1.01, 0.01, 40), headMat); hd.position.y = h / 2; g.add(hd);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 1.01, 0.008, 6, 40), chrome); rim.rotation.x = Math.PI / 2; rim.position.y = h / 2; g.add(rim);
  g.userData = { r, top: pos.clone().add(V(0, h / 2 * Math.cos(tiltX), h / 2 * Math.sin(tiltX))) };
  return g;
}
const snare = drum(0.17, 0.13, V(-0.34, 0.62, -0.02), 0.12);
const tom1 = drum(0.13, 0.15, V(-0.13, 0.86, 0.1), -0.35);
const tom2 = drum(0.14, 0.16, V(0.16, 0.86, 0.1), -0.35);
const ftom = drum(0.2, 0.3, V(0.44, 0.5, -0.04), 0.0);
const DR = [snare, tom1, tom2, ftom];
// kick drum on its side, facing the camera
const kick = new THREE.Group(); kick.position.set(0, 0.3, 0.1); kick.rotation.x = Math.PI / 2; kit.add(kick);
{
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.34, 48), shellMat); sh.castShadow = true; kick.add(sh);
  const fr = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.285, 0.01, 48), mat('#1a1030', { roughness: 0.4 })); fr.position.y = 0.17; kick.add(fr);
  const logo = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.02, 8, 40), glowMat('#ffd23f', 0.9)); logo.rotation.x = Math.PI / 2; logo.position.y = 0.18; kick.add(logo);
}
// stands + cymbals
function cymbal(pos, r) {
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, pos.y, 8), chrome); st.position.set(pos.x, pos.y / 2, pos.z); kit.add(st);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.98, 0.012, 40), mat('#f0b93a', { metalness: 0.85, roughness: 0.25 }));
  c.position.copy(pos); c.rotation.z = 0.12; c.castShadow = true; kit.add(c); return c;
}
const crash = cymbal(V(-0.62, 1.18, -0.05), 0.22), ride = cymbal(V(0.72, 1.08, -0.12), 0.24);
for (const d of [snare, ftom]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, d.position.y, 8), chrome); st.position.set(d.position.x, d.position.y / 2, d.position.z); kit.add(st); }
// stool
{ const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.06, 24), mat('#1a1030')); seat.position.set(0, 0.48, -0.5); seat.castShadow = true; kit.add(seat);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.05, 0.46, 8), chrome); leg.position.set(0, 0.23, -0.5); kit.add(leg); }

// ---------------- the drummer ----------------
const drummer = makeHumanoid({ top: mat('#2bb7e0'), bottom: mat('#3946a8') });
const sticks = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 1, 8), mat('#f4d6a0', { roughness: 0.5 })); m.castShadow = true; scene.add(m); return m; });
const UPV = V(0, 1, 0);
function setStick(m, a, b) { const d = b.clone().sub(a), L = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UPV, d.normalize()); m.scale.set(1, L, 1); }

// ---------------- the hanging talkback mic ----------------
const MIC = V(0.0, 1.78, -0.05);
const micG = new THREE.Group(); scene.add(micG);
const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.2, 6), mat('#1a1030')); cable.position.set(MIC.x, MIC.y + 0.68, MIC.z); micG.add(cable);
const micBody = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.022, 0.16, 16), chrome); micBody.position.copy(MIC).add(V(0, 0.06, 0)); micG.add(micBody);
const micHead = new THREE.Mesh(new THREE.SphereGeometry(0.042, 20, 14), glowMat('#3ddcff', 0.2)); micHead.position.copy(MIC).add(V(0, -0.04, 0)); micG.add(micHead);

// ---------------- the room: hard stone walls (scenes 2-5) ----------------
const RX = 2.1, RY = 2.7, RZ0 = -1.7, RZ1 = 2.0;
const room = new THREE.Group(); scene.add(room);
{
  const stones = [], sw = 0.36, sh = 0.22;
  const add = (x, y, z, ry) => stones.push({ x, y, z, ry });
  for (let y = sh / 2; y < RY; y += sh) {
    const off = (Math.round(y / sh) % 2) * sw / 2;
    for (let x = -RX + off; x < RX; x += sw) add(x, y, RZ0, 0);
    for (let z = RZ0 + off; z < 0.9; z += sw) { add(-RX, y, z, Math.PI / 2); add(RX, y, z, Math.PI / 2); }
  }
  const geo = new THREE.BoxGeometry(sw * 0.94, sh * 0.9, 0.12);
  const im = new THREE.InstancedMesh(geo, mat('#ffffff', { roughness: 0.9, flatShading: true }), stones.length);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
  stones.forEach((s, k) => { q.setFromEuler(new THREE.Euler(0, s.ry, 0)); m4.compose(V(s.x, s.y, s.z), q, V(1, 1, 1)); im.setMatrixAt(k, m4);
    const g = 0.55 + 0.25 * Math.abs(Math.sin(k * 12.9898) * 43758.5453 % 1); c.setRGB(g * 0.95, g * 0.85, g * 1.05); im.setColorAt(k, c); });
  im.receiveShadow = true; room.add(im);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(2 * RX, RZ1 - RZ0), mat('#4a3a5e', { roughness: 0.85 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0.005, (RZ0 + RZ1) / 2); floor.receiveShadow = true; room.add(floor);
}

// ---------------- sound: rings on the drum heads + bouncing "sound particles" ----------------
const rings = [];
for (let k = 0; k < 8; k++) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 6, 48), new THREE.MeshBasicMaterial({ color: '#aef3ff', transparent: true, opacity: 0.8, depthWrite: false }));
  scene.add(m); rings.push(m);
}
const NP = 260;
const pGeo = new THREE.SphereGeometry(1, 8, 6);
const pMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.95, depthWrite: false });
const parts = new THREE.InstancedMesh(pGeo, pMat, NP); scene.add(parts);
const pDir = [];
for (let k = 0; k < NP; k++) {               // fibonacci directions, slightly upward-biased
  const y = 1 - 2 * (k + 0.5) / NP, r = Math.sqrt(1 - y * y), a = k * 2.39996;
  pDir.push(V(Math.cos(a) * r, Math.abs(y) * 0.8 + 0.05, Math.sin(a) * r).normalize());
}
const fold = (x, a, b) => { const L = b - a; let u = ((x - a) % (2 * L) + 2 * L) % (2 * L); return a + (u < L ? u : 2 * L - u); };
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _c = new THREE.Color();
const CY = new THREE.Color('#3ddcff'), YE = new THREE.Color('#ffd23f'), PK = new THREE.Color('#ff4d8d');
// th = hit time, comp 0..1 (lift quiet echoes), gate = seconds after the hit when everything is cut (Infinity = natural)
function setParticles(T, th, comp = 0, gate = Infinity, on = true) {
  const dt = T - th;
  parts.visible = on && dt >= 0 && dt < Math.min(gate, 2.6);
  if (!parts.visible) return 0;
  const src = snare.userData.top, sp = 3.2;
  const nat = Math.exp(-dt / 0.75);
  const b = lerp(nat, Math.pow(nat, 0.3) * 0.85, comp);       // compressor: quiet tail lifted
  for (let k = 0; k < NP; k++) {
    const d = pDir[k], p = V(fold(src.x + d.x * sp * dt, -RX + 0.1, RX - 0.1), fold(src.y + d.y * sp * dt, 0.05, RY - 0.05), fold(src.z + d.z * sp * dt, RZ0 + 0.1, RZ1));
    const s = 0.035 * (0.4 + b) * clamp((dt - 0.07) / 0.15);
    _m.compose(p, _q.identity(), V(s, s, s)); parts.setMatrixAt(k, _m);
    _c.copy(CY).lerp(comp > 0.5 ? YE : CY, b).lerp(PK, dt < 0.15 ? 1 - dt / 0.15 : 0); parts.setColorAt(k, _c);
  }
  parts.instanceMatrix.needsUpdate = true; parts.instanceColor.needsUpdate = true;
  return b;
}

// ---------------- level meter (envelope bars) and the gate slab ----------------
const MX = -1.43, NB = 10, meter = new THREE.Group(); scene.add(meter);
const bars = [];
for (let k = 0; k < NB; k++) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.058, 1, 0.058), glowMat('#3ddcff', 0.6)); m.castShadow = true;
  m.position.set(MX + k * 0.072, 0, 0); meter.add(m); bars.push(m);
}
const meterBase = new THREE.Mesh(new THREE.BoxGeometry(NB * 0.072 + 0.06, 0.04, 0.12), mat('#1a1030')); meterBase.position.set(MX + (NB - 1) * 0.072 / 2, 0.02, 0.0);
meter.position.set(0, 0.55, -0.5);
{ const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.6, 10), chrome); post.position.set(MX + (NB - 1) * 0.072 / 2, -0.28, 0); meter.add(post); } meter.add(meterBase);
const NAT = [1, 0.62, 0.46, 0.34, 0.26, 0.2, 0.15, 0.11, 0.08, 0.06];
const CMP = [0.62, 0.58, 0.55, 0.52, 0.5, 0.47, 0.44, 0.41, 0.38, 0.35];
function setBars(comp, cut, grow = 1) {          // cut = number of bars kept by the gate (NB = none cut)
  bars.forEach((b, k) => {
    let h = lerp(NAT[k], CMP[k], comp) * 1.1 * clamp(grow * NB - k);
    if (k >= cut) h = 0.002;
    b.scale.y = Math.max(0.002, h); b.position.y = 0.04 + b.scale.y / 2;
    b.material.color.set(k === 0 ? '#ff4d8d' : comp > 0.5 ? '#ffd23f' : '#3ddcff'); b.material.emissive.copy(b.material.color);
  });
}
const gate = new THREE.Group(); scene.add(gate);
const slab = new THREE.Mesh(new THREE.BoxGeometry(2 * RX - 0.1, RY, 0.06), new THREE.MeshStandardMaterial({ color: '#ff4150', emissive: '#ff4150', emissiveIntensity: 0.5, transparent: true, opacity: 0.32, depthWrite: false }));
gate.add(slab);
const slabEdge = new THREE.Mesh(new THREE.BoxGeometry(2 * RX - 0.1, 0.06, 0.1), glowMat('#ff4150', 1.2)); slabEdge.position.y = -RY / 2; gate.add(slabEdge);

// ---------------- fireworks at midnight ----------------
const NF = 3, FP = 70, fw = [];
for (let f = 0; f < NF; f++) {
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), new THREE.MeshBasicMaterial({ color: ['#ffd23f', '#ff4d8d', '#3ddcff'][f] }), FP);
  im.userData = { c: V([-1.1, 1.15, 0.0][f], [1.75, 1.95, 2.45][f], -1.6), t0: [0.0, 0.15, 0.3][f] }; scene.add(im); fw.push(im);
}
function setFireworks(t) {      // t = seconds since midnight
  fw.forEach(im => {
    const u = t - im.userData.t0; im.visible = u > 0 && u < 2.2; if (!im.visible) return;
    for (let k = 0; k < FP; k++) {
      const y = 1 - 2 * (k + 0.5) / FP, r = Math.sqrt(1 - y * y), a = k * 2.39996;
      const R = 0.75 * ease(u / 0.6);
      const p = im.userData.c.clone().add(V(Math.cos(a) * r * R, y * R - 0.25 * u * u, Math.sin(a) * r * R));
      const s = 0.04 * (1 - u / 2.2); _m.compose(p, _q.identity(), V(s, s, s)); im.setMatrixAt(k, _m);
    }
    im.instanceMatrix.needsUpdate = true;
  });
}

// ---------------- hit schedule ----------------
const HITS = [];
for (let t = 0.0; t < 2.95; t += 0.24) HITS.push(t);                 // hook: the fill
for (let t = 3.2; t < 7.4; t += 0.5) HITS.push(t);                   // waiting for midnight
for (let k = 0; k < 4; k++) HITS.push(7.6 + 0.11 * k);              // THE fill at midnight
HITS.push(S[2] + 0.25, S[2] + 2.5, S[3] + 0.3, S[3] + 2.45, BOOM);
for (let t = S[5] + 0.2; t < S[6] - 0.3; t += 0.9) HITS.push(t);
for (let t = S[6] + 0.2; t < TOTAL; t += (t > LOOP0 - 0.2 ? 0.24 : 0.6)) HITS.push(t);
HITS.sort((a, b) => a - b);
const drumOf = k => [1, 2, 3, 0, 1, 2, 3, 0][k % 8];
function lastHit(T) { let h = -1e9; for (const x of HITS) if (x <= T) h = x; return h; }

function poseDrummer(T, face = 'smile') {
  const hands = [];
  for (const side of [0, 1]) {
    // nearest hit for this hand (hands alternate)
    let best = null, bd = 1e9;
    HITS.forEach((h, k) => { if (k % 2 !== side) return; const d = Math.abs(T - h); if (d < bd && T > h - 0.35) { bd = d; best = k; } });
    const dIdx = best === null ? (side ? 2 : 1) : drumOf(best);
    const d = DR[dIdx], top = d.userData.top;
    const lift = best === null ? 1 : clamp(Math.abs(T - HITS[best]) / 0.13);
    const hand = top.clone().add(V(side ? 0.05 : -0.05, 0.12 + 0.2 * ease(lift), -0.3));
    hands.push({ hand, tip: top.clone().add(V(0, 0.02 + 0.1 * lift, 0.02)) });
  }
  drummer.pose({ pelvis: V(0, 0.56, -0.5), feet: [V(-0.17, 0.07, -0.08), V(0.17, 0.07, -0.08)], hands: hands.map(h => h.hand),
    lean: 0.22, face, kneeHint: V(0, 0.4, 1), elbowHint: sg => V(sg, -0.4, -0.6), headRot: [0.15 + 0.08 * Math.sin(T * 9), 0] });
  hands.forEach((h, i) => setStick(sticks[i], h.hand.clone().add(V(0, 0.0, -0.06)), h.tip));
}
function setRings(T, on = true) {
  let n = 0;
  HITS.forEach((h, k) => {
    const u = T - h; if (!on || u < 0 || u > 0.55 || n >= rings.length) return;
    const d = DR[drumOf(k)], r = rings[n++]; r.visible = true;
    r.position.copy(d.userData.top).add(V(0, 0.02, 0)); r.rotation.set(Math.PI / 2 + d.rotation.x, 0, 0);
    r.scale.setScalar(d.userData.r * (1 + 3 * ease(u / 0.55))); r.material.opacity = 0.85 * (1 - u / 0.55);
  });
  for (let k = n; k < rings.length; k++) rings[k].visible = false;
}
function kitBounce(T) {             // drum heads + cymbals jolt on hits
  const u = T - lastHit(T), j = u < 0.15 ? (1 - u / 0.15) : 0;
  crash.rotation.x = 0.08 * j * Math.sin(u * 60); ride.rotation.x = 0.05 * Math.sin(T * 4);
  return j;
}

const HOOK = () => cam(3.1, 0.18, 0.2, 0.05, 1.02, -0.05);

export function renderAt(T) {
  let i = 0; for (let j = 0; j < S.length; j++) if (S[j] <= T) i = j;
  const t = T - S[i], L = (i + 1 < S.length ? S[i + 1] : TOTAL) - S[i];
  const pts = { scene: i };
  const inRoom = i >= 2 && i <= 5 && T < LOOP0;
  room.visible = inRoom; park.visible = !inRoom; stage.visible = !inRoom;
  meter.visible = i === 3 || i === 4; gate.visible = false; parts.visible = false; fw.forEach(f => f.visible = false);
  micHead.material.emissiveIntensity = 0.2;
  let m = 0, face = 'smile';
  const j = kitBounce(T);
  setRings(T, true);

  if (i === 0 || T >= LOOP0) {                  // hook: close-up on the fill
    if (T >= LOOP0) HOOK(); else { const k = easeIO(T / 3.0); cam(lerp(2.8, 3.1, k), lerp(-0.25, 0.18, k), lerp(0.24, 0.2, k), 0.05, 1.02, -0.05); }
    face = 'wow'; m = 0.3;
    pts.kit = project(tom2.userData.top.clone().add(V(0.2, 0.15, 0)));
  } else if (i === 1) {                         // 11:56:20 -> midnight: pull back, fireworks, the fill
    const k = easeIO(t / L);
    cam(lerp(3.1, 5.8, k), lerp(0.18, -0.3, k), lerp(0.2, 0.1, k), 0, lerp(1.02, 1.5, k), lerp(-0.05, -0.6, k));
    const mid = 7.2;
    if (T > mid) setFireworks(T - mid);
    face = T > mid ? 'wow' : 'smile'; m = T > mid ? 0.9 : 0.1;
    pts.kit = project(V(0, 0.95, 0));
  } else if (i === 2) {                         // reflections off hard walls -> reverb tail
    const k = easeIO(t / L);
    cam(lerp(5.4, 6.4, k), lerp(-0.25, 0.3, k), lerp(0.32, 0.42, k), 0, 1.2, 0.1);
    const th = t < 2.25 ? S[2] + 0.25 : S[2] + 2.5;
    setParticles(T, th, 0);
    pts.wall = project(V(-RX + 0.1, 1.9, -0.4)); pts.wallOn = t > 0.9;
    pts.tail = project(V(0.9, 2.15, -0.6)); pts.tailOn = t > 2.8;
    m = -0.3;
  } else if (i === 3) {                         // compressor: loud hit squashed, quiet echoes lifted
    const k = easeIO(t / L);
    cam(lerp(5.5, 5.2, k), lerp(-0.2, 0.0, k), lerp(0.16, 0.2, k), -0.9, 1.1, -0.25);
    const comp = easeIO((t - 1.2) / 1.0);
    const th = t < 2.15 ? S[3] + 0.3 : S[3] + 2.45;
    setParticles(T, th, comp);
    setBars(comp, NB, clamp((t - 0.1) / 0.6));
    const top = k2 => 0.55 + 0.04 + Math.max(bars[k2].scale.y, 0.01) + 0.12;
    pts.hit = project(V(MX, top(0), -0.5)); pts.echo = project(V(MX + 7 * 0.072, top(7), -0.5));
    pts.hitOn = t > 0.5; pts.echoOn = t > 1.6;
    m = 0.2 + 0.5 * comp;
  } else if (i === 4) {                         // the noise gate slams shut
    const k = easeIO(t / L);
    cam(lerp(4.6, 5.2, k), lerp(-0.55, -0.8, k), lerp(0.18, 0.24, k), -0.5, 1.15, 0.2);
    const tg = BOOM + GATE_T;
    // the gate waits above, falls during the hit's half-second, and slams shut at tg
    const drop = T < BOOM ? 0 : clamp((T - BOOM) / GATE_T) ** 2;
    gate.visible = true;
    gate.position.set(0, lerp(RY * 1.5, RY / 2, drop), 1.0);
    if (T < BOOM) setParticles(T, S[4] - 0.6, 1, Infinity, true);
    else setParticles(T, BOOM, 1, GATE_T);
    setBars(1, T < tg ? NB : 4, T < BOOM ? 1 : clamp((T - BOOM) / 0.2));
    slab.material.opacity = T >= tg ? 0.3 + 0.35 * Math.exp(-(T - tg) * 4) : 0.25;
    pts.gate = project(V(0.9, 2.0, 1.0)); pts.gateOn = T >= tg;
    pts.boom = project(V(-0.34, 1.4, 0)); pts.boomK = T >= BOOM ? (T - BOOM) : -1;
    face = T > tg ? 'wow' : 'smile'; m = T > tg ? -0.8 : 0.4;
  } else if (i === 5) {                         // gated reverb: the talkback mic, found by accident
    const k = easeIO(t / L);
    cam(lerp(4.2, 3.2, k), lerp(0.5, 0.15, k), lerp(0.1, 0.16, k), 0, lerp(1.3, 1.5, k), -0.1);
    const th = lastHit(T);
    setParticles(T, th, 1, GATE_T);
    micHead.material.emissiveIntensity = 0.6 + 1.4 * Math.max(0, 1 - (T - th) / 0.4);
    pts.mic = project(MIC.clone().add(V(0.05, 0, 0))); pts.micOn = t > 1.4;
    m = 0.3;
  } else {                                      // back toward the hook framing
    const k = easeIO(t / (LOOP0 - S[6]));
    cam(lerp(4.6, 3.1, k), lerp(-0.5, 0.18, k), lerp(0.25, 0.2, k), lerp(0, 0.05, k), lerp(1.3, 1.02, k), lerp(-0.3, -0.05, k));
    m = 0.4; face = 'smile';
    pts.kit = project(tom2.userData.top.clone().add(V(0.2, 0.15, 0)));
  }
  poseDrummer(T, face);
  mood(m); tick(T, j);
  pts.hitK = T - lastHit(T);
  return pts;
}
