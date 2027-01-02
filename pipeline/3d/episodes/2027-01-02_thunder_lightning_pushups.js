// TREND PHYSICS #39 — "Thunder" push-up challenge (couples/duos: one partner is "Thunder", the other "Lightning"; each
// does a push-up every time their word is sung in Imagine Dragons' "Thunder"; Virlo Jan 2 2027: Fresh, 78 creators/7 days
// vs 1, 92.3M views; vidIQ outliers Dec 26-31 2026: @macdevin111 2.5M (2206x median), @ttheobrr 2.5M, @libbybash 2.2M,
// @kkenzieburroughs 2.6M IG).
// Signature: the two partners labelled THUNDER / LIGHTNING doing a push-up on their word ("Thunder! Lightning!").
// Physics: a lightning strike heats its channel to ~30,000 °C in microseconds (about 5x the Sun's surface); the air
// expands explosively, the (cylindrical) shock wave decays into the sound we call thunder. Flash and bang start together,
// but light (~300,000 km/s) arrives essentially instantly while sound travels ~340 m/s, so 3 s between flash and boom is
// about 1 km.
// 2D layer: episodes/2027-01-02_thunder_lightning_pushups.py
import { THREE, V, ease, easeIO, clamp, lerp, scene, mat, glowMat, COL, makeHumanoid, M,
  stage, park, mood, cam, project, tick, hemi, key } from '../kit.js';

const S = [0.0, 6.094, 10.623, 14.321, 18.082, 22.249, 26.287], TOTAL = 29.485;
export const LOOP0 = TOTAL - 0.9;

// ---------------- the duo: THUNDER (purple) + LIGHTNING (yellow) ----------------
const TH = makeHumanoid({ top: mat('#7a4bd6'), bottom: mat('#2a2250') });
const LG = makeHumanoid({ top: mat('#ffd23f'), bottom: mat('#2a2250'), hairMat: mat('#c0642a', { roughness: 0.8 }) });
const XT = -0.42, XL = 0.42, ZF = -0.62;
function pushPose(h, x, d) {                       // d: 0 = top of the push-up, 1 = bottom
  const a = lerp(0.34, 0.11, d), u = V(0, Math.sin(a), Math.cos(a));
  const foot = V(x, 0.07, ZF);
  const pelvis = foot.clone().addScaledVector(u, 0.83);
  const chest = pelvis.clone().addScaledVector(u, 0.5);
  const hz = chest.z + 0.03;
  const j = h.pose({ pelvis, feet: [V(x - 0.1, 0.07, ZF), V(x + 0.1, 0.07, ZF)],
    hands: [V(x - 0.3, 0.07, hz), V(x + 0.3, 0.07, hz)], lean: Math.PI / 2 - a,
    face: d > 0.5 ? 'strain' : 'smile', headRot: [-0.15 + 0.1 * d, 0], kneeHint: V(0, -1, 0),
    elbowHint: sg => V(sg, 0.35, -0.2) });
  return j.head;
}
const bump = (T, tp, w = 0.38) => Math.max(0, 1 - ((T - tp) / w) ** 2);
const TH_PEAKS = [0.42, 2.25, 3.95, 27.95], LG_PEAKS = [0.88, 3.1, 4.8, 26.45];
const depth = (T, peaks) => Math.max(0, ...peaks.map(p => bump(T, p)));

// ---------------- the storm: cloud, bolt, glow, flash light ----------------
const BX = -1.3, BZ = -8.0, BTOP = 2.8;
const storm = new THREE.Group(); scene.add(storm);
{
  const cm = mat('#4a4466', { flatShading: true, roughness: 0.9 });
  const rnd = (() => { let s = 5; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })();
  for (let k = 0; k < 14; k++) {
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45 + rnd() * 0.45, 1), cm);
    b.position.set(BX + (rnd() - 0.5) * 3.6, BTOP + 0.35 + rnd() * 0.5, BZ + (rnd() - 0.5) * 1.2); storm.add(b);
  }
}
const boltPts = [];
{
  let s = 17; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647 - 0.5; };
  for (let k = 0; k <= 14; k++) { const y = BTOP - k * BTOP / 14; boltPts.push(V(BX + (k && k < 14 ? r() * 0.5 : 0), Math.max(0.02, y), BZ + r() * 0.25)); }
}
const boltCurve = new THREE.CatmullRomCurve3(boltPts, false, 'catmullrom', 0.05);
const boltCore = new THREE.Mesh(new THREE.TubeGeometry(boltCurve, 160, 0.03, 8), new THREE.MeshBasicMaterial({ color: '#f6fbff' }));
const boltGlow = new THREE.Mesh(new THREE.TubeGeometry(boltCurve, 160, 0.08, 10),
  new THREE.MeshBasicMaterial({ color: '#8fd8ff', transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending }));
const hotAir = new THREE.Mesh(new THREE.TubeGeometry(boltCurve, 160, 0.15, 12),
  new THREE.MeshBasicMaterial({ color: '#ff9a3a', transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending }));
storm.add(boltCore, boltGlow, hotAir);
const flashL = new THREE.PointLight('#cfe9ff', 0, 30, 1.2); flashL.position.set(BX, 2.0, BZ + 1.5); scene.add(flashL);
function setBolt(on, k = 1) {                      // k: brightness 0..1
  boltCore.visible = boltGlow.visible = on && k > 0.05;
  boltGlow.material.opacity = 0.35 * k; flashL.intensity = on ? 60 * k : 0;
}
// lightning flickers: a few return strokes
const flicker = t => t < 0 ? 0 : (t < 0.08 ? 1 : t < 0.14 ? 0.2 : t < 0.22 ? 1 : t < 0.3 ? 0.35 : t < 0.42 ? 0.9 : Math.max(0, 0.9 - (t - 0.42) * 2.5));

// cylindrical shock shells around the channel (thunder)
const shells = [0, 1, 2].map(() => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, BTOP, 48, 1, true),
    new THREE.MeshBasicMaterial({ color: '#aef3ff', transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }));
  m.position.set(BX, BTOP / 2, BZ); scene.add(m); return m;
});
// sound front on the ground (ring + dome) spreading from the strike
const ringM = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 96), glowMat('#3ddcff', 1.2));
ringM.rotation.x = Math.PI / 2; scene.add(ringM);
const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 16, 0, Math.PI * 2, 0, Math.PI / 2),
  new THREE.MeshBasicMaterial({ color: '#3ddcff', transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false }));
scene.add(dome);
const GROUND0 = V(BX, 0.03, BZ), DUO = V(0, 0.03, 0), DIST = GROUND0.distanceTo(DUO);
function setSound(r) {
  const on = r > 0.02; ringM.visible = dome.visible = on; if (!on) return;
  ringM.position.copy(GROUND0); ringM.scale.set(r, r, 1);
  dome.position.copy(GROUND0); dome.scale.set(r, r * 0.55, r);
}
const frontP = r => GROUND0.clone().lerp(DUO, clamp(r / DIST));
// light beam strike -> duo
const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 12),
  new THREE.MeshBasicMaterial({ color: '#fff3a0', transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending }));
scene.add(beam);
function setBeam(k) {
  beam.visible = k > 0.02; if (!beam.visible) return;
  const a = V(BX, 1.5, BZ), b = V(0, 0.45, 0.1), d = b.clone().sub(a);
  beam.position.copy(a).addScaledVector(d, 0.5); beam.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize());
  beam.scale.set(1 + k, d.length(), 1 + k); beam.material.opacity = 0.9 * k;
}
// distance posts (1 s, 2 s, 3 s)
const posts = [1, 2, 3].map(n => {
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 12), glowMat('#ffd23f', 0.4));
  const q = GROUND0.clone().lerp(DUO, n / 3 * 0.93); p.position.set(q.x + 0.35, 0.25, q.z); p.castShadow = true; scene.add(p); return p;
});

// ---------------- cameras ----------------
const HOOKCAM = (k = 0) => cam(lerp(7.6, 7.2, k), lerp(0.14, 0.1, k), 0.24, 0, 0.42, 0.1);
const RACE = (az = 0.15, d = 17.5, el = 0.62) => cam(d, az, el, -0.65, 0.3, -2.6);

export function renderAt(T) {
  let i = 0; for (let j = 0; j < S.length; j++) if (S[j] <= T) i = j;
  const t = T - S[i], L = (i + 1 < S.length ? S[i + 1] : TOTAL) - S[i];
  const pts = { scene: i };
  stage.visible = true; park.visible = true;
  setBolt(false); hotAir.material.opacity = 0; shells.forEach(s => s.visible = false); setSound(0); setBeam(0);
  posts.forEach(p => p.visible = false);
  let m = 0, beat = 0, dark = 0, flash = 0, dT = depth(T, TH_PEAKS), dL = depth(T, LG_PEAKS);
  let shake = 0;

  const strike = (ts) => { const f = flicker(ts); setBolt(f > 0, f); flash = Math.max(flash, f * 0.4); return f; };

  if (T >= LOOP0) {                                  // loop: back to the hook framing
    HOOKCAM(); m = 0; dark = 0;
  } else if (i === 0) {                              // hook + "a push-up on every word" + "why does lightning go first?"
    if (T < 1.6) HOOKCAM(T / 1.6);
    else if (T < 3.6) { const k = easeIO((T - 1.6) / 2.0); cam(lerp(7.2, 7.6, k), lerp(0.1, -0.4, k), lerp(0.24, 0.3, k), 0, 0.42, 0.1); }
    else { const k = easeIO((T - 3.6) / (S[1] - 3.6)); cam(lerp(7.6, 17.5, k), lerp(-0.4, 0.15, k), lerp(0.3, 0.62, k), lerp(0, -0.65, k), lerp(0.42, 0.3, k), lerp(0.1, -2.6, k)); }
    dark = T < 3.6 ? 0 : easeIO((T - 3.6) / 1.2);
    if (T > 4.95) strike(T - 4.95);
    m = -0.6 * dark;
    shake = dT * 0.004;
  } else if (i === 1) {                              // 30,000 degrees: push in on the bolt, channel glowing hot
    const k = easeIO(t / L);
    cam(lerp(10, 7.2, k), lerp(0.35, 0.05, k), lerp(0.12, 0.06, k), BX, lerp(1.7, 1.5, k), BZ);
    const f = t < 0.5 ? flicker(t) : 0.75 + 0.25 * Math.sin(t * 40) * Math.sin(t * 13);
    setBolt(true, f); flash = t < 0.5 ? flicker(t) * 0.5 : 0;
    hotAir.material.opacity = 0.55 * ease((t - 0.3) / 1.2);
    pts.boltP = project(V(BX + 0.3, 1.9, BZ)); pts.hotOn = t > 0.8; pts.sunOn = t > 2.2;
    dark = 1; m = 0.9;                              // hot
  } else if (i === 2) {                              // air blasts outward -> shock wave = thunder
    const k = easeIO(t / L);
    cam(lerp(9.0, 12, k), lerp(0.05, -0.65, k), lerp(0.1, 0.2, k), BX, 1.4, BZ);
    setBolt(true, Math.max(0.3, 0.8 - t * 0.5)); hotAir.material.opacity = Math.max(0, 0.5 - t * 0.3);
    shells.forEach((s, j) => {
      const r = Math.max(0, (t - 0.15 - j * 0.45) * 0.9);
      s.visible = r > 0.05; s.scale.set(r, 1, r); s.material.opacity = 0.4 * Math.max(0, 1 - r / 2.4);
    });
    const r0 = Math.max(0, (t - 0.15) * 0.9);
    pts.shellP = project(V(BX + Math.min(r0, 2.2) * 0.8, 2.4, BZ)); pts.boomK = t - 0.25;
    beat = Math.exp(-Math.max(0, t - 0.25) * 3);
    dark = 1; m = 0.4;
  } else if (i === 3) {                              // both start together: light arrives at once, sound crawls
    const k = easeIO(t / L);
    RACE(lerp(0.25, 0.1, k), lerp(18, 17.3, k));
    const ts = t - 0.3; strike(ts);
    setBeam(ts > 0 ? Math.max(0, 1 - ts * 0.9) : 0);
    setSound(Math.max(0, ts) * 0.35);
    pts.beamP = project(V(BX * 0.45, 1.1, BZ * 0.45)); pts.beamOn = ts > 0.05 && ts < 1.4;
    pts.duoP = project(V(0, 0.9, 0)); pts.duoOn = ts > 0.05 && ts < 1.6;
    pts.soundP = project(frontP(Math.max(0, ts) * 0.35).add(V(0, 0.5, 0))); pts.soundOn = ts > 1.6;
    dL = Math.max(dL, ts > 0 && ts < 0.5 ? bump(ts, 0.2, 0.25) * 0.4 : 0);
    dark = 1; m = -0.5;
  } else if (i === 4) {                              // sound crawls at 340 m/s: follow the front
    const r = (S[4] - S[3] - 0.3 + t) * 0.35, fp = frontP(r);
    const k = easeIO(t / L);
    cam(lerp(6.0, 5.2, k), lerp(0.9, 0.7, k), 0.28, lerp(fp.x, fp.x * 0.6, k), 0.6, fp.z + 1.0);
    setSound(r); setBolt(true, 0.0);
    pts.soundP = project(fp.clone().add(V(0, 0.55, 0))); pts.soundOn = true;
    dark = 1; m = -0.7;
  } else if (i === 5) {                              // count from flash to boom: 3 s = 1 km (real time)
    const k = easeIO(t / L);
    RACE(lerp(0.1, 0.22, k), lerp(17.3, 18, k), lerp(0.62, 0.66, k));
    const ts = t - 0.2; strike(ts);
    const r = clamp(ts / 3.0) * DIST; setSound(ts > 0 ? r : 0);
    posts.forEach((p, n) => { p.visible = true; p.material.emissiveIntensity = ts > n + 1 - 0.05 ? 1.8 : 0.3; });
    pts.postP = posts.map(p => project(p.position.clone().add(V(0.0, 0.45, 0))));
    pts.count = ts < 0 ? 0 : Math.min(3, Math.floor(ts + 0.0001));
    pts.countT = ts;
    const arrive = ts - 3.0; pts.arriveK = arrive;
    if (arrive > 0) { dT = Math.max(dT, bump(arrive, 0.25, 0.3) * 0.6); dL = Math.max(dL, bump(arrive, 0.25, 0.3) * 0.6); shake = Math.exp(-arrive * 5) * 0.03; }
    pts.duoP = project(V(0, 0.9, 0));
    dark = 1; m = -0.3;
  } else {                                           // "lightning first... then thunder!" -> back to the hook
    const k = easeIO(clamp(t / (LOOP0 - S[6])));
    cam(lerp(8.6, 7.6, k), lerp(-0.35, 0.14, k), lerp(0.32, 0.24, k), 0, 0.42, 0.1);
    dark = 1 - ease(t / 1.2);
    if (T > 26.3 && T < 26.9) flash = Math.max(flash, flicker(T - 26.32) * 0.4);
    m = -0.3 * dark; shake = dT * 0.004;
  }
  if (shake) { camera_shake(shake, T); }

  pts.thHead = project(pushPose(TH, XT, dT).clone().add(V(0, 0.18, 0)));
  pts.lgHead = project(pushPose(LG, XL, dL).clone().add(V(0, 0.18, 0)));
  pts.dT = dT; pts.dL = dL; pts.T = T;
  hemi.intensity = lerp(0.9, 0.35, dark) + flash * 2.5;
  key.intensity = lerp(2.6, 1.0, dark);
  pts.flash = flash;
  mood(m); tick(T, beat);
  return pts;
}

import { camera } from '../kit.js';
function camera_shake(a, T) {
  camera.position.x += Math.sin(T * 91) * a; camera.position.y += Math.sin(T * 77 + 1) * a; camera.updateMatrixWorld();
}
