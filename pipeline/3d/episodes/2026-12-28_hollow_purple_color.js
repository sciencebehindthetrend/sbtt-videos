// TREND PHYSICS #34 — the Gojo "Hollow Purple" filter (Dec 2026: a TikTok camera effect tracks your fingers, the index
// finger makes a BLUE orb, the middle finger a RED one, press them together and they merge into a PURPLE sphere that
// fires at whatever is in front of the camera, usually an unimpressed pet; #1 on Virlo "Fresh" Dec 28 2026: 402
// creators/week, +5643%; MakeViral: #hollowpurple 38.8K videos / 849M views by Dec 23; top pet clips 4.9M and 13.8M).
// Signature: blue orb + red orb merging into Hollow Purple (and the pet that does not react).
// Physics: each rainbow colour is ONE wavelength (red long, blue short). The eye has three cone types (L/M/S, "red,
// green, blue"). Red + blue light (the two opposite ends of the spectrum) excite red and blue cones but not green: no
// single wavelength gives that pattern, so purple/magenta is a non-spectral colour the brain makes up.
// 2D layer: episodes/2026-12-28_hollow_purple_color.py
import { THREE, V, ease, easeIO, clamp, lerp, scene, mat, glowMat, makeHumanoid, COL,
  stage, park, mood, cam, project, tick } from '../kit.js';

const S = [0.0, 4.297, 9.269, 13.75, 17.549, 22.841], TOTAL = 27.887;
export const LOOP0 = TOTAL - 0.9;
const BLUE = '#2f7bff', RED = '#ff2f45', PURP = '#b42cff', GRN = '#3ee07a';

// ---------------- glowing orbs (core + additive halo + coloured light) ----------------
function makeOrb(col) {
  const g = new THREE.Group(); scene.add(g);
  const core = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).lerp(new THREE.Color('#ffffff'), 0.45), toneMapped: false }));
  const halo = new THREE.Mesh(new THREE.SphereGeometry(1.7, 32, 24), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.38, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  const halo2 = new THREE.Mesh(new THREE.SphereGeometry(2.1, 32, 24), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  const light = new THREE.PointLight(col, 0, 3, 1.5);
  g.add(core, halo, halo2, light);
  g.set = (p, r, T = 0) => {
    if (!p || r < 0.004) { g.visible = false; light.intensity = 0; return; }
    g.visible = true; g.position.copy(p);
    const w = 1 + 0.06 * Math.sin(T * 17) + 0.04 * Math.sin(T * 29);
    core.scale.setScalar(r); halo.scale.setScalar(r * w); halo2.scale.setScalar(r * (2 - w));
    light.intensity = 6 * Math.min(1, r / 0.08);
  };
  g.set(null, 0);
  return g;
}
const oBlue = makeOrb(BLUE), oRed = makeOrb(RED), oPurp = makeOrb(PURP);

// ---------------- the creator doing the filter ----------------
const CX = -0.6;
const P = makeHumanoid({ top: mat('#1d2240'), bottom: mat('#2a2f55') });
function creator({ handL, handR, face = 'smile', look = [0.05, 0] }) {
  P.setVisible(true);
  return P.pose({ pelvis: V(CX, 0.95, 0), feet: [V(CX - 0.13, 0.15, 0.03), V(CX + 0.13, 0.15, 0.03)], hands: [handL, handR],
    face, headRot: look, elbowHint: sg => V(sg * 0.8, -0.7, -0.2) });
}
const HL0 = V(CX - 0.26, 1.24, 0.3), HR0 = V(CX + 0.26, 1.24, 0.3);      // palms up, apart
const HL1 = V(CX - 0.09, 1.22, 0.36), HR1 = V(CX + 0.09, 1.22, 0.36);    // pressed together
const above = (h, d = 0.13) => h.clone().add(V(0, d, 0.02));

// ---------------- the unbothered cat ----------------
const cat = new THREE.Group(); scene.add(cat);
{
  const fur = mat('#ff9a3c', { roughness: 0.8 }), belly = mat('#ffe3c2', { roughness: 0.8 }), ink = mat('#1a1030', { roughness: 0.3 });
  const cush = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.32, 0.1, 32), mat('#ff4d8d', { roughness: 0.9 })); cush.position.y = 0.13; cush.castShadow = cush.receiveShadow = true; cat.add(cush);
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), fur); body.scale.set(0.17, 0.2, 0.2); body.position.set(0, 0.36, 0); body.castShadow = true; cat.add(body);
  const chest = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), belly); chest.scale.set(0.1, 0.13, 0.06); chest.position.set(0, 0.36, 0.15); cat.add(chest);
  const head = new THREE.Group(); head.position.set(0, 0.62, 0.05); cat.add(head); cat.userData.head = head;
  const sk = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 18), fur); sk.scale.set(1.1, 0.95, 1); sk.castShadow = true; head.add(sk);
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.1, 4), fur); ear.position.set(s * 0.08, 0.12, 0); ear.rotation.z = -s * 0.3; ear.castShadow = true; head.add(ear);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), ink); eye.position.set(s * 0.05, 0.02, 0.115); eye.scale.y = 0.35; head.add(eye);   // half-closed = unimpressed
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.12, 4), ink); wh.rotation.z = Math.PI / 2 + s * 0.15; wh.position.set(s * 0.1, -0.04, 0.11); head.add(wh);
  }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), mat('#ff6f91')); nose.position.set(0, -0.02, 0.13); head.add(nose);
  const tailC = new THREE.CatmullRomCurve3([V(0, 0.22, -0.16), V(0.15, 0.2, -0.12), V(0.22, 0.24, 0.05), V(0.18, 0.3, 0.15)]);
  const tail = new THREE.Mesh(new THREE.TubeGeometry(tailC, 20, 0.03, 8), fur); tail.castShadow = true; cat.add(tail);
}
cat.position.set(0.72, 0, 0.25); cat.rotation.y = -0.35;

// ---------------- rainbow arc (hook) ----------------
const rainbow = new THREE.Group(); scene.add(rainbow);
{
  const cols = ['#ff2f45', '#ff8a2a', '#ffd23f', '#3ee07a', '#2f7bff', '#6a3cff'];
  cols.forEach((c, k) => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(1.55 - k * 0.075, 0.038, 8, 80, Math.PI),
      new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.9, toneMapped: false }));
    rainbow.add(m);
  });
}
rainbow.position.set(0.08, 0.15, -1.3);

// ---------------- light waves (one wavelength per colour) ----------------
const WX0 = -0.6, WX1 = 1.0;
const waves = [[RED, 0.7, 1.72], [GRN, 0.53, 1.38], [BLUE, 0.45, 1.04]].map(([c, lam, y]) => {
  const m = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: c, toneMapped: false }));
  scene.add(m); m.userData = { lam, y, c, built: -1 };
  return m;
});
function setWave(w, T, reveal) {
  if (reveal <= 0.01) { w.visible = false; return; }
  w.visible = true;
  const { lam, y } = w.userData, pts = [], x1 = lerp(WX0 + 0.05, WX1, reveal);
  for (let k = 0; k <= 120; k++) {
    const x = lerp(WX0, x1, k / 120);
    pts.push(V(x, y + 0.085 * Math.sin(2 * Math.PI * (x - WX0) / lam - T * 6), 0.2));
  }
  w.geometry.dispose();
  w.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.022, 8);
}

// ---------------- cone cells + response bars ----------------
const CONEX = [-0.32, 0.2, 0.72], CCOL = [RED, GRN, BLUE];
const cones = CCOL.map((c, k) => {
  const g = new THREE.Group(); scene.add(g);
  const m = new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.4, roughness: 0.35 });
  const top = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.5, 32), m); top.position.y = 0.42; top.castShadow = true;
  const base = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 16), m); base.position.y = 0.17; base.castShadow = true;
  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.12, 12), m); stalk.position.y = 0.06;
  g.add(top, base, stalk); g.position.set(CONEX[k], 0.08, 0.1); g.userData.m = m;
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1, 0.08), new THREE.MeshBasicMaterial({ color: c, toneMapped: false }));
  scene.add(bar); g.userData.bar = bar;
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.42, 0.02), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.16 }));
  frame.position.set(CONEX[k], 0.88 + 0.21, 0.06); scene.add(frame); g.userData.frame = frame;
  return g;
});
function setCones(vis, levels = null, pop = [1, 1, 1], bright = [0.4, 0.4, 0.4]) {
  cones.forEach((g, k) => {
    g.visible = vis; g.scale.setScalar(Math.max(0.001, pop[k]));
    g.userData.m.emissiveIntensity = bright[k];
    const bar = g.userData.bar, fr = g.userData.frame;
    if (!vis || !levels) { bar.visible = false; fr.visible = false; return; }
    fr.visible = true; const h = Math.max(0.01, 0.4 * levels[k]);
    bar.visible = true; bar.scale.y = h; bar.position.set(CONEX[k], 0.88 + h / 2, 0.08);
  });
}
// relative cone sensitivity to one wavelength (nm), simple Gaussian model: L ~565, M ~535, S ~440
const gs = (l, mu, sd) => Math.exp(-0.5 * ((l - mu) / sd) ** 2);
const coneResp = l => [gs(l, 565, 50), gs(l, 537, 42), gs(l, 442, 26)];

// ---------------- spectrum strip ----------------
const strip = new THREE.Group(); scene.add(strip);
const SW = 1.6;
{
  const geo = new THREE.PlaneGeometry(SW, 0.2, 96, 1), col = [], pos = geo.attributes.position, c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) { const u = (pos.getX(i) + SW / 2) / SW; c.setHSL(u * 0.76, 1, 0.55); col.push(c.r, c.g, c.b); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  strip.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, side: THREE.DoubleSide })));
  const fr = new THREE.Mesh(new THREE.PlaneGeometry(SW + 0.06, 0.26), new THREE.MeshBasicMaterial({ color: '#1a1030' })); fr.position.z = -0.005; strip.add(fr);
}
const marker = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.34, 0.03), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }));
strip.add(marker);
// strip u (0 = red end, 1 = violet end) <-> wavelength, roughly 680 -> 410 nm
const uToNm = u => lerp(680, 410, u);

// ---------------- helpers ----------------
const HOOK = () => cam(3.3, 0.08, 0.06, CX, 1.3, 0.3);
function hideAll() {
  oBlue.set(null, 0); oRed.set(null, 0); oPurp.set(null, 0);
  waves.forEach(w => w.visible = false); setCones(false); strip.visible = false; rainbow.visible = false;
  P.setVisible(false); cat.visible = false; stage.visible = true; park.visible = true;
}
function hookPose(T, t, pts, endRed = 1) {
  // t: time inside the hook
  const mrg = easeIO((t - 1.15) / 0.5);
  const hl = HL0.clone().lerp(HL1, mrg), hr = HR0.clone().lerp(HR1, mrg);
  const b = creator({ handL: hl, handR: hr, face: t > 1.3 ? 'wow' : 'smile', look: [0.25, 0.1] });
  const rb = 0.075 * (0.85 + 0.15 * ease(t / 0.4)), rr = 0.075 * ease((t - 0.7) / 0.25) * endRed;
  if (mrg < 1) {
    oBlue.set(above(hl).lerp(above(HL1).add(V(0.09, 0.03, 0)), mrg), rb * (1 - 0.3 * mrg), T);
    oRed.set(above(hr).lerp(above(HR1).add(V(-0.09, 0.03, 0)), mrg), rr * (1 - 0.3 * mrg), T);
  }
  P3('blue', above(hl)); P3('red', above(hr)); P3('head', b.head);
  return { hl, hr, mrg };
}

let W3 = {};
const P3 = (k, v) => { W3[k] = v.clone(); };
export function renderAt(T) {
  W3 = {};
  const i = S.filter(s => s <= T + 1e-6).length - 1, t = T - S[i];
  const pts = {}; let m = 0, beat = 0;
  hideAll();
  if (T >= LOOP0) {                                   // loop: back to the hook framing, blue on, red fading out
    cat.visible = true;
    const u = (T - LOOP0) / 0.9;
    const b = creator({ handL: HL0, handR: HR0, face: 'smile', look: [0.25, 0.1] });
    oBlue.set(above(HL0), 0.075, T); oRed.set(above(HR0), 0.075 * (1 - ease(u * 1.1)), T);
    P3('blue', above(HL0)); P3('head', b.head);
    HOOK(); m = -0.3;
  } else if (i === 0) {                               // hook: blue, red, merge -> Hollow Purple fires at the cat
    cat.visible = true;
    const { mrg } = hookPose(T, t, pts);
    const pc = above(HL1, 0.15);
    const tF = 2.0;
    if (mrg >= 1 && t < tF) { oPurp.set(pc, 0.08 * ease((t - 1.6) / 0.2) + 0.03, T); P3('purple', pc); }
    if (t >= tF && t < tF + 0.75) {
      const q = (t - tF) / 0.75;
      const p = pc.clone().lerp(V(2.6, 1.0, -0.6), q * q);
      oPurp.set(p, 0.11 + 0.06 * q, T); P3('purple', p); pts.fire = q;
    }
    if (t > 2.75) { rainbow.visible = true; rainbow.scale.setScalar(Math.max(0.001, 0.9 * ease((t - 2.75) / 0.5))); P3('rainbow', V(0.08, 1.9, -1.3)); }
    P3('cat', V(0.72, 0.85, 0.25));
    // camera: close on the hands, then pull back to see the cat take the hit
    const k = easeIO((t - 1.85) / 1.0);
    cam(lerp(3.3, 7.3, k), lerp(0.08, 0.02, k), lerp(0.06, 0.08, k), lerp(CX, 0.06, k), lerp(1.3, 0.88, k), lerp(0.3, 0.1, k));
    m = lerp(-0.4, 0.2, mrg); beat = t > 1.65 && t < 2.6 ? 1 : 0.2;
  } else if (i === 1) {                               // one wavelength per colour: red long, blue short
    stage.visible = true;
    const L = S[2] - S[1];
    setWave(waves[0], T, ease((t - 0.1) / 0.6));
    setWave(waves[1], T, ease((t - 1.0) / 0.6));
    setWave(waves[2], T, ease((t - 2.3) / 0.6));
    P3('red', V(0.2, 1.72 + 0.2, 0.2)); P3('grn', V(WX1 - 0.1, 1.38 + 0.2, 0.2)); P3('blue', V(0.2, 1.04 - 0.2, 0.2));
    P3('redL', V(WX0, 1.72, 0.2)); P3('redR', V(WX0 + 0.7, 1.72, 0.2));
    const k = easeIO(t / L);
    cam(lerp(6.3, 5.9, k), lerp(0.25, -0.15, k), lerp(0.1, 0.05, k), 0.2, 1.38, 0.2);
    m = lerp(0.4, -0.5, clamp((t - 2) / 1.5)); beat = 0.3;
  } else if (i === 2) {                               // three cone types
    const L = S[3] - S[2];
    const pop = [0, 1, 2].map(k => ease((t - 0.25 - 0.3 * k) / 0.35) * (1 + 0.25 * Math.max(0, Math.sin(clamp((t - 2.45 - 0.5 * k) / 0.45) * Math.PI))));
    setCones(true, null, pop, [0.5, 0.5, 0.5].map((b, k) => b + 1.2 * Math.max(0, Math.sin(clamp((t - 2.45 - 0.5 * k) / 0.45) * Math.PI))));
    CONEX.forEach((x, k) => P3('c' + k, V(x, 0.3, 0.1)));
    const k = easeIO(t / L);
    cam(lerp(5.4, 5.0, k), lerp(-0.25, 0.2, k), lerp(0.2, 0.1, k), 0.2, 0.41, 0.1);
    m = 0; beat = 0.4;
  } else if (i === 3) {                               // Hollow Purple = red end + blue end of the rainbow
    const L = S[4] - S[3];
    strip.visible = true; strip.position.set(0.2, 1.62, 0.1); marker.visible = false;
    const q = easeIO((t - 1.0) / 1.3);
    const pR = V(0.2 - SW / 2 + 0.05, 1.32, 0.15), pB = V(0.2 + SW / 2 - 0.05, 1.32, 0.15), pC = V(0.2, 1.0, 0.2);
    if (q < 1) {
      oRed.set(pR.clone().lerp(pC.clone().add(V(-0.08, 0, 0)), q), 0.085 * ease(t / 0.3), T);
      oBlue.set(pB.clone().lerp(pC.clone().add(V(0.08, 0, 0)), q), 0.085 * ease(t / 0.3), T);
    } else oPurp.set(pC, 0.15 * ease((t - 2.3) / 0.25) + 0.05, T);
    P3('redEnd', V(0.2 - SW / 2 + 0.1, 1.82, 0.1)); P3('blueEnd', V(0.2 + SW / 2 - 0.1, 1.82, 0.1));
    P3('purple', pC); pts.merged = q >= 1;
    const k = easeIO(t / L);
    cam(lerp(6.4, 6.9, k), lerp(-0.12, 0.12, k), 0.06, 0.2, 1.25, 0.1);
    m = q >= 1 ? 0.3 : -0.2; beat = q >= 1 ? 0.8 : 0.2;
  } else if (i === 4) {                               // red + blue cones fire, green quiet; one wavelength never does it
    const L = S[5] - S[4], tS = 2.3;
    strip.position.set(0.2, 1.42, 0.1);
    let lv;
    if (t < tS) {
      const a = ease(t / 0.4);
      lv = [0.9 * a, 0.06, 0.9 * a]; marker.visible = false;
      pts.mix = true;
    } else {
      const u = clamp((t - tS - 0.2) / (L - tS - 0.5));
      const r = coneResp(uToNm(u)); lv = r;
      strip.visible = true; marker.visible = true; marker.position.set(-SW / 2 + u * SW, 0, 0.02);
      P3('marker', V(0.2 - SW / 2 + u * SW, 1.42, 0.1)); pts.scan = true;
    }
    setCones(true, lv, [1, 1, 1], lv.map(v => 0.15 + 1.6 * v));
    CONEX.forEach((x, k) => P3('c' + k, V(x, 1.4, 0.1)));
    P3('grnBar', V(CONEX[1], 1.25, 0.1));
    const k = easeIO(t / L);
    cam(lerp(7.0, 7.2, k), lerp(0.25, -0.2, k), lerp(0.05, 0.08, k), 0.2, 0.82, 0.1);
    m = t < tS ? 0.2 : -0.4; beat = 0.3;
  } else {                                            // the brain invents purple ... from blue and red
    cat.visible = true;
    const tSp = 2.1;
    const sp = easeIO((t - tSp) / 0.8);
    const hl = HL1.clone().lerp(HL0, sp), hr = HR1.clone().lerp(HR0, sp);
    const b = creator({ handL: hl, handR: hr, face: sp < 0.5 ? 'wow' : 'smile', look: [0.25, 0.1] });
    const pc = above(HL1, 0.16);
    if (sp <= 0) { oPurp.set(pc, 0.05 + 0.07 * ease(t / 0.6), T); P3('purple', pc); }
    else {
      oPurp.set(pc, 0.12 * (1 - ease(sp * 2)), T);
      oBlue.set(pc.clone().add(V(-0.05, 0, 0)).lerp(above(hl), sp), 0.075 * ease(sp * 2), T);
      oRed.set(pc.clone().add(V(0.05, 0, 0)).lerp(above(hr), sp), 0.075 * ease(sp * 2), T);
      P3('blue', above(hl)); P3('red', above(hr));
    }
    P3('head', b.head); P3('cat', V(0.72, 0.85, 0.25));
    const k = easeIO(t / (LOOP0 - S[5]));
    cam(lerp(7.3, 3.3, k), lerp(-0.3, 0.08, k), lerp(0.1, 0.06, k), lerp(0.06, CX, k), lerp(0.88, 1.3, k), lerp(0.1, 0.3, k));
    cat.userData.head.rotation.y = 0.25 * Math.sin(t * 1.5);
    m = 0.4; beat = sp <= 0 ? 0.7 : 0.2;
  }
  for (const k in W3) pts[k] = project(W3[k]);
  mood(m); tick(T, beat);
  return pts;
}
