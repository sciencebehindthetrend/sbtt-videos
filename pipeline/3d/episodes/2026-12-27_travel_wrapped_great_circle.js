// TREND PHYSICS #33 — "2026 Travel Wrapped" (year-end recap: a plane draws each trip of the year as a glowing curved line
// across a spinning 3D globe, the lines fanning out from home like a spider web, ending on a stats card; Fresh on Virlo
// Dec 27 2026, +191%, first seen Dec 7; trendsbymasterhooks "Travel Wrapped flight map recap": 12.5M views, top 702K).
// Signature: the little plane drawing curved flight lines across the spinning 3D globe ("Travel Wrapped").
// Physics: on a sphere the shortest route between two points is an arc of a great circle (a circle whose centre is the
// Earth's centre) = a string pulled tight over a globe. Flattened onto a map, that route bulges toward the pole
// (New York -> Tokyo: the great circle tops out near 70 N over northern Alaska). Flying east, mid-latitude jet streams
// (fast west-to-east winds at cruise altitude) push the plane, so eastbound flights are often about an hour shorter.
// 2D layer: episodes/2026-12-27_travel_wrapped_great_circle.py
import { THREE, V, ease, easeIO, clamp, lerp, scene, mat, glowMat, makeArrow, COL,
  stage, park, ground, mood, cam, project, tick } from '../kit.js';

const S = [0.0, 3.117, 5.721, 11.375, 17.563, 24.327], TOTAL = 29.295;
export const LOOP0 = TOTAL - 0.9;

// space backdrop instead of the park sky (the camera looks down on the globe): hide the kit sky dome, tint by mood
scene.children.forEach(o => { if (o.isMesh && o.material && o.material.isShaderMaterial) o.visible = false; });
scene.fog = null;
const BG = { neu: new THREE.Color('#2a1456'), warm: new THREE.Color('#5c1a48'), cool: new THREE.Color('#0f2c63') };
scene.background = new THREE.Color('#2a1456');
function space(m) { scene.background.copy(BG.neu).lerp(m >= 0 ? BG.warm : BG.cool, Math.min(1, Math.abs(m))); }
const R = 1, C = V(0, 1.6, 0), MW = 2.6, MH = 1.3;
const D2R = Math.PI / 180;
const G = new THREE.Group(); G.position.copy(C); scene.add(G);

// ---------------- world texture (equirectangular, cartoon continents) ----------------
const LAND = {
  na: [[-168,66],[-162,70],[-140,70],[-125,72],[-95,72],[-80,73],[-65,62],[-55,52],[-66,45],[-70,42],[-76,38],[-81,31],[-80,25],[-82,28],[-90,30],[-97,27],[-97,22],[-92,18],[-87,21],[-84,15],[-78,8],[-80,7],[-86,12],[-92,15],[-105,20],[-110,23],[-115,30],[-118,34],[-124,40],[-124,48],[-133,56],[-147,61],[-158,57],[-165,60]],
  gl: [[-55,60],[-43,60],[-20,70],[-18,80],[-40,83],[-65,80],[-72,77],[-58,70]],
  sa: [[-80,8],[-72,12],[-60,10],[-50,0],[-35,-5],[-38,-13],[-40,-22],[-48,-26],[-58,-35],[-65,-40],[-68,-50],[-70,-55],[-75,-50],[-73,-40],[-72,-30],[-70,-18],[-76,-14],[-81,-5],[-80,0],[-78,5]],
  eu: [[-10,36],[-9,43],[-2,44],[-5,48],[0,50],[5,53],[8,57],[5,62],[15,69],[25,71],[40,67],[60,69],[70,73],[90,76],[110,77],[130,72],[150,71],[170,70],[180,66],[175,62],[160,60],[155,52],[142,54],[140,47],[130,42],[127,35],[121,31],[122,25],[110,20],[108,15],[105,9],[100,13],[98,8],[100,3],[98,17],[92,22],[88,22],[80,15],[78,8],[73,18],[68,24],[57,25],[50,30],[48,29],[56,22],[52,16],[44,12],[38,20],[34,28],[36,36],[27,37],[26,40],[23,36],[20,40],[14,45],[18,40],[16,38],[12,44],[8,44],[3,43],[-1,37],[-6,36]],
  af: [[-17,21],[-16,12],[-8,4],[5,5],[9,4],[10,-2],[13,-10],[12,-17],[15,-27],[18,-34],[25,-34],[33,-27],[35,-20],[40,-15],[40,-5],[44,2],[51,11],[43,12],[38,18],[33,30],[25,32],[20,31],[10,34],[10,37],[0,36],[-6,35],[-10,30]],
  au: [[114,-22],[122,-18],[130,-12],[137,-12],[142,-11],[146,-19],[153,-26],[150,-37],[141,-38],[133,-32],[115,-34]],
  uk: [[-5,50],[2,51],[0,53],[-2,57],[-5,58],[-6,56],[-3,54]],
  jp: [[130,31],[135,34],[140,36],[142,40],[141,45],[144,43],[140,41],[136,36],[131,34]],
  mg: [[44,-25],[47,-25],[50,-15],[49,-12],[44,-17]],
};
function worldTex() {
  const w = 2048, h = 1024, c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  const oc = g.createLinearGradient(0, 0, 0, h);
  oc.addColorStop(0, '#2a7fd8'); oc.addColorStop(0.5, '#1f64c4'); oc.addColorStop(1, '#2a7fd8');
  g.fillStyle = oc; g.fillRect(0, 0, w, h);
  const X = lo => (lo + 180) / 360 * w, Y = la => (90 - la) / 180 * h;
  g.strokeStyle = 'rgba(255,255,255,0.16)'; g.lineWidth = 2;
  for (let la = -60; la <= 60; la += 30) { g.beginPath(); g.moveTo(0, Y(la)); g.lineTo(w, Y(la)); g.stroke(); }
  for (let lo = -180; lo < 180; lo += 30) { g.beginPath(); g.moveTo(X(lo), 0); g.lineTo(X(lo), h); g.stroke(); }
  for (const k in LAND) {
    g.beginPath(); LAND[k].forEach(([lo, la], i) => i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la))); g.closePath();
    g.fillStyle = k === 'gl' ? '#e9f4ff' : '#4cc77a'; g.fill();
    g.lineWidth = 5; g.strokeStyle = k === 'gl' ? '#b9d4ee' : '#2f9a5a'; g.stroke();
  }
  g.fillStyle = '#eef6ff'; g.fillRect(0, Y(-68), w, h - Y(-68)); g.fillRect(0, 0, w, Y(84));
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const TEX = worldTex();

// ---------------- the globe <-> map morphing mesh ----------------
const NU = 160, NV = 80;
const geo = new THREE.BufferGeometry();
{
  const pos = new Float32Array((NU + 1) * (NV + 1) * 3), uv = new Float32Array((NU + 1) * (NV + 1) * 2), idx = [];
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const k = j * (NU + 1) + i; uv[k * 2] = i / NU; uv[k * 2 + 1] = 1 - j / NV; }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) {
    const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1; idx.push(a, c, b, b, c, d);
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
}
const globe = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: TEX, roughness: 0.6, emissive: '#ffffff', emissiveMap: TEX, emissiveIntensity: 0.28, side: THREE.DoubleSide }));
G.add(globe);
const atmo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.07, 48, 32), new THREE.MeshBasicMaterial({ color: '#7fe0ff', transparent: true, opacity: 0.16, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false }));
G.add(atmo);

// view state: vc = longitude facing the camera, f = 0 globe .. 1 flat map
let vc = 0, F = 0, lastF = -1, lastVc = 1e9;
const wrap = x => ((x + 540) % 360) - 180;
function P(la, lp, h = 0) {                      // local position for latitude la and relative longitude lp (deg)
  const a = la * D2R, b = lp * D2R, r = R + h;
  const s = V(r * Math.cos(a) * Math.sin(b), r * Math.sin(a), r * Math.cos(a) * Math.cos(b));
  if (F <= 0) return s;
  return s.lerp(V(lp / 180 * MW / 2, la / 90 * MH / 2, h * 0.6), F);
}
function setView(v, f) {
  vc = v; F = f; TEX.offset.x = vc / 360;
  if (f !== lastF) {
    const pa = geo.attributes.position;
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) {
      const p = P(90 - j * 180 / NV, -180 + i * 360 / NU); pa.setXYZ(j * (NU + 1) + i, p.x, p.y, p.z);
    }
    pa.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere(); lastF = f;
  }
  atmo.visible = f < 0.05;
}

// ---------------- routes ----------------
const CITY = { ny: [40.64, -73.78], lon: [51.47, -0.45], tyo: [35.55, 139.78], la: [33.94, -118.4], rio: [-22.8, -43.25], par: [49.0, 2.55], cun: [21.04, -86.87], rom: [41.8, 12.25] };
function vec(la, lo) { const a = la * D2R, b = lo * D2R; return V(Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)); }
function gcPts(A, B, n = 90) {                   // great circle as [lat, lon]
  const a = vec(...A), b = vec(...B), w = Math.acos(clamp(a.dot(b), -1, 1)), out = [];
  for (let k = 0; k <= n; k++) {
    const t = k / n, p = a.clone().multiplyScalar(Math.sin((1 - t) * w)).addScaledVector(b, Math.sin(t * w)).divideScalar(Math.sin(w));
    out.push([Math.asin(p.y) / D2R, Math.atan2(p.x, p.z) / D2R]);
  }
  return out;
}
function linPts(A, B, dLon, n = 90) {            // "straight on the map": linear in lat & lon (dLon = signed lon change)
  const out = []; for (let k = 0; k <= n; k++) { const t = k / n; out.push([lerp(A[0], B[0], t), A[1] + dLon * t]); } return out;
}
function rel(pts) {                              // to relative longitudes, unwrapped so the path stays continuous
  let prev = null; return pts.map(([la, lo]) => { let lp = wrap(lo - vc); if (prev !== null) { while (lp - prev > 180) lp -= 360; while (lp - prev < -180) lp += 360; } prev = lp; return [la, lp]; });
}
function arcH(k, n, hmax) { const t = k / n; return hmax * 4 * t * (1 - t); }
function tube(col, r) { const m = new THREE.Mesh(new THREE.BufferGeometry(), glowMat(col, 0.9)); m.userData.r = r; G.add(m); return m; }
// draw `pts` up to progress p (0..1); returns {head, dir, normal} at the tip
function drawRoute(m, pts, p, { h = 0.012, lift = 0, r = m.userData.r } = {}) {
  m.geometry.dispose();
  const q = rel(pts), n = q.length - 1, end = clamp(p) * n, vs = [];
  for (let k = 0; k <= Math.floor(end); k++) vs.push(P(q[k][0], q[k][1], h + arcH(k, n, lift)));
  const fr = end - Math.floor(end);
  if (Math.floor(end) < n && fr > 1e-3) { const k = Math.floor(end); const a = q[k], b = q[k + 1]; vs.push(P(lerp(a[0], b[0], fr), lerp(a[1], b[1], fr), h + arcH(k + fr, n, lift))); }
  if (vs.length < 2 || p <= 0.002) { m.visible = false; m.geometry = new THREE.BufferGeometry(); return null; }
  m.visible = true;
  m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(vs), Math.max(4, vs.length * 2), r, 8, false);
  const head = vs[vs.length - 1], prev = vs[Math.max(0, vs.length - 3)];
  const k0 = Math.min(n, Math.round(end)); const nr = P(q[k0][0], q[k0][1], 0.5).sub(P(q[k0][0], q[k0][1], 0)).normalize();
  return { head, dir: head.clone().sub(prev).normalize(), normal: nr };
}

// ---------------- planes ----------------
function makePlane(col) {
  const g = new THREE.Group(), white = mat('#f7f7ff', { roughness: 0.35 }), c = mat(col, { roughness: 0.4 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.5, 6, 16), white); body.rotation.x = Math.PI / 2; g.add(body);
  const wing = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.03, 0.18), c); wing.position.z = 0.02; g.add(wing);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.025, 0.1), c); tail.position.z = -0.3; g.add(tail);
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.18, 0.12), c); fin.position.set(0, 0.1, -0.3); g.add(fin);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), mat('#1a1030')); nose.position.set(0, 0.04, 0.3); nose.scale.set(1.6, 0.6, 1); g.add(nose);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  G.add(g); return g;
}
const planeA = makePlane('#ff4d8d'), planeB = makePlane('#ffd23f');
function placePlane(pl, tip, s) {
  if (!tip) { pl.visible = false; return; }
  pl.visible = true; pl.scale.setScalar(s);
  const fwd = tip.dir.clone(), up = tip.normal.clone().sub(fwd.clone().multiplyScalar(tip.normal.dot(fwd))).normalize();
  const right = new THREE.Vector3().crossVectors(up, fwd).normalize();
  pl.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, up, fwd));
  pl.position.copy(tip.head).addScaledVector(up, 0.035 * s / 0.12);
}

// routes used in the video
const WEB = [['ny', 'lon'], ['ny', 'la'], ['ny', 'rio'], ['ny', 'par'], ['ny', 'cun'], ['ny', 'tyo'], ['ny', 'rom']].map(([a, b]) => gcPts(CITY[a], CITY[b]));
const webT = WEB.map((_, k) => tube(k % 2 ? COL.cyan : COL.yellow, 0.008));
const GC = gcPts(CITY.ny, CITY.tyo, 120), LIN = linPts(CITY.ny, CITY.tyo, CITY.tyo[1] - 360 - CITY.ny[1], 120);
const gcT = tube(COL.yellow, 0.011), linT = tube(COL.pink, 0.009);
const string = tube('#ffffff', 0.006);
const NYL = gcPts(CITY.ny, CITY.lon, 80), LNY = gcPts(CITY.lon, CITY.ny, 80);
const eastT = tube(COL.pink, 0.009), westT = tube(COL.yellow, 0.009);
function hideRoutes() { [...webT, gcT, linT, string, eastT, westT].forEach(m => m.visible = false); planeA.visible = planeB.visible = false; }

// great-circle ring through the Earth's centre
const ring = new THREE.Mesh(new THREE.TorusGeometry(R * 1.01, 0.013, 8, 160), new THREE.MeshBasicMaterial({ color: '#3ddcff', transparent: true, opacity: 0.85 }));
G.add(ring);
const core = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), glowMat(COL.cyan, 1.2)); G.add(core);
const spokes = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 1, 6), new THREE.MeshBasicMaterial({ color: '#3ddcff', transparent: true, opacity: 0.7 })); G.add(m); return m; });
function spoke(m, a) { const d = a.clone(), L = d.length(); m.visible = true; m.position.copy(d).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); m.scale.set(1, L, 1); }

// city pins
const pins = {};
for (const k of ['ny', 'tyo', 'lon']) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.028, 16, 12), glowMat(k === 'ny' ? COL.pink : COL.yellow, 1.0)); G.add(m); pins[k] = m; }
function pin(k, on) { const m = pins[k]; m.visible = on; if (on) m.position.copy(P(CITY[k][0], wrap(CITY[k][1] - vc), 0.012)); }

// jet stream streaks (flow west -> east around 40-55 N)
const NS = 70;
const streaks = Array.from({ length: NS }, (_, k) => {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.11, 4, 8), new THREE.MeshBasicMaterial({ color: '#aef3ff', transparent: true, opacity: 0.85 }));
  G.add(m); m.userData = { la: 44 + 9 * Math.sin(k * 2.7) + 4 * ((k * 0.618) % 1), ph: (k * 0.382) % 1 }; return m;
});
function jet(T, k) {
  streaks.forEach(m => {
    if (k <= 0) { m.visible = false; return; }
    const lo = vc - 100 + ((m.userData.ph * 200 + T * 38) % 200);   // moves east
    const la = m.userData.la + 6 * Math.sin((lo + 40) * 0.035);
    const lp = wrap(lo - vc), p = P(la, lp, 0.045);
    const east = P(la, lp + 2, 0.045).sub(p).normalize();
    m.visible = true; m.position.copy(p); m.quaternion.setFromUnitVectors(V(0, 1, 0), east);
    const edge = Math.min(1, (100 - Math.abs(lp)) / 25); m.material.opacity = 0.85 * k * clamp(edge);
  });
}
const windArrows = [0, 1].map(() => makeArrow(COL.cyan));
G.add(...windArrows);

// ---------------- cameras ----------------
// hook: close-up over New York, the plane drawing the NY -> London line
function HOOKCAM(tt) { const k = easeIO(clamp(tt / 3.1)); cam(lerp(4.4, 4.0, k), lerp(-0.12, 0.0, k), lerp(0.58, 0.62, k), lerp(-0.12, 0.0, k), lerp(2.05, 2.1, k), 0.35); }
const W2 = v => v.clone().add(C);

function hookScene(tt, pts) {
  setView(-42 + tt * 2.5, 0);
  pin('ny', true); pin('lon', true);
  const tip = drawRoute(webT[0], WEB[0], 0.18 + tt * 0.26, { lift: 0.09, r: 0.012 });
  placePlane(planeA, tip, 0.15);
  for (let k = 1; k < 4; k++) drawRoute(webT[k], WEB[k], clamp((tt - 0.6 - k * 0.35) * 0.6), { lift: 0.06 });
  pts.plane = W2(planeA.position); pts.ny = W2(pins.ny.position);
}

export function renderAt(T) {
  let i = 0; for (let j = 0; j < S.length; j++) if (S[j] <= T) i = j;
  const t = T - S[i], L = (i + 1 < S.length ? S[i + 1] : TOTAL) - S[i];
  const pts = { scene: i };
  stage.visible = false; park.visible = false; ground.visible = false;
  hideRoutes(); ring.visible = core.visible = false; spokes.forEach(s => s.visible = false);
  Object.keys(pins).forEach(k => pins[k].visible = false); jet(T, 0); windArrows.forEach(a => a.visible = false);
  let m = 0.2, beat = 0;

  if (i === 0 || T >= LOOP0) {
    const tt = T >= LOOP0 ? T - LOOP0 : T;
    hookScene(tt, pts); HOOKCAM(tt); m = 0.3;
  } else if (i === 1) {                          // pull back: the whole spider web of curved lines, globe spinning
    setView(-60 + t * 9, 0);
    pin('ny', true);
    WEB.forEach((r, k) => drawRoute(webT[k], r, k === 0 ? 1 : clamp(t * 1.1 - k * 0.12), { lift: 0.06 }));
    const tip = drawRoute(webT[5], WEB[5], clamp(t * 1.1 - 0.6), { lift: 0.06 }); placePlane(planeA, tip, 0.13);
    const k = easeIO(t / L); cam(lerp(5.2, 8.6, k), lerp(0.0, 0.25, k), lerp(0.5, 0.35, k), 0, lerp(2.0, 1.62, k), 0);
    pts.ny = W2(pins.ny.position); m = 0.0;
  } else if (i === 2) {                          // great circle: a string pulled tight NY -> Tokyo, the ring through the centre
    setView(-150, 0);
    pin('ny', true); pin('tyo', true);
    const sp = clamp(t / 1.4);
    drawRoute(string, GC, sp, { h: 0.014 });
    const ringOn = t > 1.7;
    if (ringOn) {
      const a = P(...rel([CITY.ny])[0]), b = P(...rel([CITY.tyo])[0]);
      const n = new THREE.Vector3().crossVectors(a, b).normalize();
      ring.visible = true; ring.quaternion.setFromUnitVectors(V(0, 0, 1), n);
      ring.material.opacity = 0.85 * clamp((t - 1.7) / 0.4);
      core.visible = true; spoke(spokes[0], a); spoke(spokes[1], b);
    }
    if (t > 3.2) { const tip = drawRoute(gcT, GC, clamp((t - 3.2) / 1.6), { h: 0.02 }); placePlane(planeB, tip, 0.11); }
    if (t > 3.6) drawRoute(linT, LIN, clamp((t - 3.6) / 1.6), { h: 0.016 });
    const k = easeIO(t / L);
    cam(lerp(7.8, 7.0, k), lerp(-0.35, 0.3, k), lerp(0.85, 0.95, k), 0, lerp(1.95, 2.0, k), 0);
    pts.ny = W2(pins.ny.position); pts.tyo = W2(pins.tyo.position); pts.core = W2(core.position);
    pts.gcMid = W2(P(...rel([GC[60]])[0], 0.02)); pts.linMid = W2(P(...rel([LIN[60]])[0], 0.02));
    pts.ringOn = ringOn; pts.cmp = t > 3.6; m = -0.1;
  } else if (i === 3) {                          // flatten onto a map: the same route bends toward the pole (over Alaska)
    const f = easeIO(clamp(t / 1.8));
    setView(-110, f);
    pin('ny', true); pin('tyo', true);
    drawRoute(linT, LIN, 1, { h: 0.016 });
    const tip = drawRoute(gcT, GC, t < 2.0 ? 1 : clamp((t - 2.0) / 2.6), { h: 0.02 });
    if (t > 2.0) placePlane(planeB, tip, 0.11);
    const k = easeIO(clamp(t / 2.2));
    cam(lerp(7.0, 6.5, k), lerp(0.3, 0.0, k), lerp(0.95, 0.04, k), lerp(0, -0.27, k), lerp(2.0, 1.66, k), 0);
    if (t > 2.2) { const k2 = easeIO((t - 2.2) / (L - 2.2)); cam(lerp(6.5, 6.1, k2), 0.0, lerp(0.04, 0.06, k2), lerp(-0.27, -0.3, k2), lerp(1.66, 1.7, k2), 0); }
    pts.ny = W2(pins.ny.position); pts.tyo = W2(pins.tyo.position);
    pts.alaska = W2(P(...rel([GC[60]])[0], 0.02)); pts.linMid = W2(P(...rel([LIN[60]])[0], 0.02));
    pts.flat = f > 0.95; pts.fly = t > 2.0; m = 0.1;
  } else if (i === 4) {                          // jet stream over the Atlantic: eastbound pushed, westbound fights it
    setView(-38 + t * 1.5, 0);
    pin('ny', true); pin('lon', true);
    jet(T, clamp(t / 0.6));
    if (t > 1.6) { const tip = drawRoute(eastT, NYL, clamp((t - 1.6) / 1.6), { lift: 0.07 }); placePlane(planeA, tip, 0.12); pts.east = tip ? W2(planeA.position) : null; }
    if (t > 1.6) { const tip = drawRoute(westT, LNY, clamp((t - 1.6) / 3.6), { lift: 0.05 }); placePlane(planeB, tip, 0.12); pts.west = tip ? W2(planeB.position) : null; }
    if (t > 0.6 && t < 1.7) {
      [0, 1].forEach(j => { const la = 50 - j * 8, a = P(la, -30 + j * 12, 0.12), b = P(la, -10 + j * 12, 0.12); windArrows[j].set(a, b); });
    }
    const k = easeIO(t / L); cam(lerp(5.0, 6.2, k), lerp(-0.25, 0.2, k), lerp(0.75, 0.6, k), 0, lerp(2.15, 2.05, k), 0.2);
    pts.jet = W2(P(52, -22, 0.05)); pts.eastOn = t > 1.6; pts.hour = t > 3.9;
    m = t > 1.6 ? 0.7 : -0.4; beat = t > 1.6 ? 0.5 : 0;
  } else {                                       // payoff + back to the hook framing
    setView(-70 + t * 6, 0);
    pin('ny', true);
    WEB.forEach((r, k) => drawRoute(webT[k], r, 1, { lift: 0.06 }));
    const tip = drawRoute(webT[5], WEB[5], clamp(t / 2.2), { lift: 0.06 }); placePlane(planeA, tip, 0.13);
    const k = easeIO(clamp(t / (LOOP0 - S[5])));
    cam(lerp(8.4, 4.6, k), lerp(0.3, -0.1, k), lerp(0.35, 0.58, k), lerp(0, -0.1, k), lerp(1.62, 2.05, k), lerp(0, 0.3, k));
    pts.ny = W2(pins.ny.position); m = 0.5; beat = 0.4;
  }
  G.updateMatrixWorld();
  mood(m); space(m); tick(T, beat);
  for (const key in pts) {
    const v = pts[key];
    if (v instanceof THREE.Vector3) pts[key] = project(v);
  }
  return pts;
}
