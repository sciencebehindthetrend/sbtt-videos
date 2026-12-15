// TREND PHYSICS #21 — "Where did all your money go?" (tap a bank card on each product to the beat).
// Physics: a contactless card has no battery. The reader's coil drives an oscillating magnetic field (13.56 MHz);
// the changing field through the card's antenna coil induces a current (Faraday) that powers the chip; the chip
// answers by modulating its load on that same field, which the reader senses. The near field falls off very fast
// with distance, so payments only work within a few centimetres.
// Structure copied from the reference episode (S -> scene index -> state -> camera -> anchors).
import { THREE, V, ease, easeIO, clamp, lerp, scene, mat, glowMat, capsule, bone, COL, M,
  stage, park, mood, cam, project, tick } from '../kit.js';

const S = [0.0, 3.799, 9.923, 16.538, 20.827, 25.927], TOTAL = 29.551;   // scene starts = narration line starts

// ---------------- the shop counter ----------------
const TOP = 0.95;
const counter = new THREE.Mesh(new THREE.BoxGeometry(2.8, TOP, 0.9), mat('#c98b5a', { roughness: 0.7 }));
counter.position.set(0, TOP / 2, 0); counter.castShadow = counter.receiveShadow = true; scene.add(counter);
const counterTop = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.04, 1.0), mat('#f2e6d8', { roughness: 0.4 }));
counterTop.position.set(0, TOP + 0.02, 0); counterTop.receiveShadow = true; counterTop.castShadow = true; scene.add(counterTop);
const CT = TOP + 0.04;                                   // counter surface height

// ---------------- the payment terminal ----------------
const TERM = V(0, CT + 0.035, 0.08);
const termMat = mat('#2b2b46', { roughness: 0.35, transparent: true });
const term = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.07, 0.38), termMat);
term.position.copy(TERM); term.castShadow = true; term.receiveShadow = true; scene.add(term);
const TAP = V(0, CT + 0.071, TERM.z + 0.09);             // centre of the tap zone (top surface, front half)
const tapPad = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.004, 0.16), mat('#3a3a62', { roughness: 0.3, transparent: true }));
tapPad.position.copy(TAP); scene.add(tapPad);
// contactless symbol: 4 arcs
const symMat = glowMat('#ffffff', 0.6);
const sym = new THREE.Group(); sym.position.copy(TAP).add(V(-0.03, 0.003, 0)); scene.add(sym);
for (let k = 0; k < 4; k++) {
  const r = 0.016 + 0.014 * k;
  const a = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0035, 6, 24, Math.PI * 0.55), symMat);
  a.rotation.x = -Math.PI / 2; a.rotation.z = -Math.PI * 0.275; sym.add(a);
}
// screen (tilted toward the customer) + check mark
const scrMat = glowMat('#1d3a7a', 0.7);
const screen = new THREE.Group(); screen.position.copy(TERM).add(V(0, 0.06, -0.1)); screen.rotation.x = 0.55; scene.add(screen);
const scrBody = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.02, 0.16), termMat); scrBody.castShadow = true; screen.add(scrBody);
const scr = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.004, 0.12), scrMat); scr.position.y = 0.011; screen.add(scr);
const tickMat = glowMat('#ffffff', 1.2);
const chk = new THREE.Group(); chk.position.y = 0.015; screen.add(chk);
{ const a = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.004, 0.012), tickMat); a.position.set(-0.022, 0, 0.012); a.rotation.y = -0.8; chk.add(a);
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.004, 0.012), tickMat); b.position.set(0.018, 0, -0.005); b.rotation.y = 0.75; chk.add(b); }
const stand = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.05), termMat); stand.position.copy(TERM).add(V(0, 0.04, -0.15)); scene.add(stand);

// rounded-rectangle loop as a glowing tube
function rectLoop(w, d, r, col, k = 1.2, y = 0) {
  const pts = [], n = 24;
  for (let e = 0; e < 4; e++) for (let j = 0; j < n; j++) pts.push(rectPt(w, d, (e + j / n) / 4).setY(y));
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true, 'centripetal'), 200, r, 8, true);
  return new THREE.Mesh(g, glowMat(col, k));
}
function rectPt(w, d, u) {                               // point on a w x d rectangle perimeter, u in [0,1)
  u = ((u % 1) + 1) % 1; const P = 2 * (w + d), s = u * P;
  if (s < w) return V(-w / 2 + s, 0, -d / 2);
  if (s < w + d) return V(w / 2, 0, -d / 2 + (s - w));
  if (s < 2 * w + d) return V(w / 2 - (s - w - d), 0, d / 2);
  return V(-w / 2, 0, d / 2 - (s - 2 * w - d));
}
// reader coil (inside the terminal, under the tap zone)
const readerCoil = new THREE.Group(); readerCoil.position.copy(TAP).add(V(0, -0.012, 0)); scene.add(readerCoil);
[0, 1, 2].forEach(k => readerCoil.add(rectLoop(0.17 - 0.022 * k, 0.13 - 0.022 * k, 0.0045, COL.cyan, 1.5)));

// ---------------- magnetic field lines (dipole shape r = R sin^2 theta, upper half) ----------------
const FC = readerCoil.position.clone();
const fieldMat = new THREE.MeshStandardMaterial({ color: COL.cyan, emissive: COL.cyan, emissiveIntensity: 1.2, transparent: true, opacity: 0.85, roughness: 0.3 });
const coneMat = glowMat(COL.yellow, 1.2);
const lines = [], cones = [];
const linePt = (R, th, phi) => { const r = R * Math.sin(th) ** 2; return V(r * Math.sin(th) * Math.cos(phi), r * Math.cos(th), r * Math.sin(th) * Math.sin(phi)).add(FC); };
for (const R of [0.13, 0.21, 0.32]) for (const phi of [0, Math.PI / 2, Math.PI, 1.5 * Math.PI]) {
  const pts = []; for (let k = 0; k <= 40; k++) pts.push(linePt(R, 0.02 + (Math.PI / 2 - 0.02) * k / 40, phi));
  // close through the coil centre so each line reads as a loop
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.0035, 6, false);
  const m = new THREE.Mesh(g, fieldMat); scene.add(m); m.userData.n = g.index.count; lines.push(m);
  const c = new THREE.Mesh(new THREE.ConeGeometry(0.007, 0.018, 12), coneMat); scene.add(c);
  const p = linePt(R, Math.PI / 4, phi), q = linePt(R, Math.PI / 4 + 0.05, phi);
  c.position.copy(p); c.userData.dir = q.sub(p).normalize(); cones.push(c);
}
const axisLine = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.34, 6), fieldMat); axisLine.position.copy(FC).add(V(0, 0.17, 0)); scene.add(axisLine);

// ---------------- the card + hand ----------------
const CW = 0.17, CD = 0.107;
const card = new THREE.Group(); scene.add(card);
const cardMat = new THREE.MeshPhysicalMaterial({ color: '#7b3fe4', roughness: 0.25, metalness: 0.2, clearcoat: 1, transparent: true });
const cardBody = new THREE.Mesh(new THREE.BoxGeometry(CW, 0.004, CD), cardMat); cardBody.castShadow = true; card.add(cardBody);
const stripe = new THREE.Mesh(new THREE.BoxGeometry(CW, 0.0045, 0.018), new THREE.MeshStandardMaterial({ color: '#ff4d8d', roughness: 0.4, transparent: true }));
stripe.position.z = 0.028; card.add(stripe);
const chipMat = glowMat('#ffcf5a', 0.15); chipMat.metalness = 0.8;
const chip = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.005, 0.021), chipMat); chip.position.set(-0.045, 0.0005, -0.012); card.add(chip);
const cardCoil = new THREE.Group(); card.add(cardCoil);
[0, 1, 2].forEach(k => cardCoil.add(rectLoop(CW - 0.014 - 0.01 * k, CD - 0.014 - 0.01 * k, 0.0022, COL.orange, 1.0)));
const OUTW = CW - 0.014, OUTD = CD - 0.014;
const dots = []; for (let k = 0; k < 14; k++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.0042, 10, 8), glowMat(COL.yellow, 2.2)); card.add(d); dots.push(d); }
// hand gripping the right edge, sleeve going off to the front-right
const hand = new THREE.Group(); card.add(hand);
const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), M.skin); palm.scale.set(0.05, 0.026, 0.055); palm.position.set(0.1, -0.012, 0.005); palm.castShadow = true; hand.add(palm);
const thumb = capsule(0.012, M.skin); bone(thumb, V(0.1, 0.01, 0.03), V(0.055, 0.006, 0.012)); hand.add(thumb);
for (let k = 0; k < 4; k++) { const f = capsule(0.011, M.skin); bone(f, V(0.1, -0.016, -0.035 + 0.022 * k), V(0.06, -0.014, -0.04 + 0.024 * k)); hand.add(f); }
const sleeve = capsule(0.045, M.hood); bone(sleeve, V(0.14, -0.01, 0.01), V(0.42, 0.12, 0.3)); hand.add(sleeve);
const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.01, 8, 20), mat('#ffffff')); cuff.position.set(0.15, -0.006, 0.018); cuff.rotation.y = Math.PI / 2 - 0.6; cuff.rotation.x = 0.3; hand.add(cuff);

// reply ripples (chip -> reader)
const rip = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.004, 8, 40), glowMat(COL.yellow, 1.8)); m.rotation.x = Math.PI / 2; scene.add(m); return m; });

// ---------------- products (the trend: tap the card on each one) ----------------
const prods = [];
{ const g = new THREE.Group(); g.position.set(-0.34, CT, -0.14); scene.add(g);
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.18), glowMat('#ff4d8d', 0.15)); b.position.y = 0.08; b.castShadow = true; g.add(b);
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.205, 0.165, 0.03), glowMat(COL.yellow, 0.4)); r1.position.y = 0.08; g.add(r1);
  const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.165, 0.185), glowMat(COL.yellow, 0.4)); r2.position.y = 0.08; g.add(r2);
  const bow = new THREE.Mesh(new THREE.TorusKnotGeometry(0.025, 0.008, 40, 8), glowMat(COL.yellow, 0.4)); bow.position.y = 0.175; g.add(bow);
  g.userData.top = 0.2; prods.push(g); }
{ const g = new THREE.Group(); g.position.set(0.36, CT, 0.05); scene.add(g);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.12, 28), mat('#ffffff', { roughness: 0.3 })); c.position.y = 0.06; c.castShadow = true; g.add(c);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.0555, 0.0535, 0.03, 28), glowMat('#2bb7e0', 0.2)); band.position.y = 0.06; g.add(band);
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.009, 8, 20), mat('#ffffff')); h.position.set(0.06, 0.06, 0); g.add(h);
  const coc = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.005, 24), mat('#6b3a22')); coc.position.y = 0.112; g.add(coc);
  g.userData.top = 0.13; prods.push(g); }
{ const g = new THREE.Group(); g.position.set(-0.36, CT, 0.27); scene.add(g);
  const j = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.13, 28), mat('#5ae68c', { roughness: 0.3 })); j.position.y = 0.065; j.castShadow = true; g.add(j);
  const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.02, 6), M.ink); wick.position.y = 0.14; g.add(wick);
  const fl = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 8), glowMat(COL.orange, 2.5)); fl.scale.y = 1.8; fl.position.y = 0.165; g.add(fl);
  g.userData.top = 0.19; prods.push(g); }

// ---------------- helpers ----------------
const fieldAt = h => 1 / (1 + (h / 0.07) ** 3);           // near field falls off ~1/r^3
function setCard(pos, tilt = 0) { card.position.copy(pos); card.rotation.set(tilt, 0, 0); card.updateMatrixWorld(true); }
function setXray(k) {                                    // k = 0 solid, 1 see-through
  termMat.opacity = 1 - 0.75 * k; termMat.depthWrite = k < 0.5;
  tapPad.material.opacity = 1 - 0.75 * k;
  cardMat.opacity = 1 - 0.65 * k; stripe.material.opacity = 1 - 0.65 * k; cardMat.depthWrite = k < 0.5;
  readerCoil.visible = k > 0.05; cardCoil.visible = k > 0.05;
}
function setField(k, T, grow = 1) {                      // k = brightness, grow = how much of each line is drawn
  const on = k > 0.02;
  lines.forEach(m => { m.visible = on; m.geometry.setDrawRange(0, Math.floor(m.userData.n * clamp(grow) / 6) * 6); });
  axisLine.visible = on && grow > 0.5 && k > 0.6;
  const ph = Math.sin(2 * Math.PI * 1.6 * T);            // slowed-down oscillation (real: 13.56 million cycles/s)
  fieldMat.emissiveIntensity = 0.3 + 1.4 * k * Math.abs(ph); fieldMat.opacity = 0.25 + 0.6 * k;
  cones.forEach(c => { c.visible = on && grow > 0.9; const d = c.userData.dir.clone().multiplyScalar(ph >= 0 ? 1 : -1); c.quaternion.setFromUnitVectors(V(0, 1, 0), d); c.scale.setScalar(0.6 + 0.6 * Math.abs(ph)); });
  return ph;
}
function setCurrent(k, T) {                              // induced AC current: dots slosh back and forth around the coil
  const off = 0.06 * Math.sin(2 * Math.PI * 1.6 * T) * k;
  dots.forEach((d, j) => { d.visible = k > 0.03; d.position.copy(rectPt(OUTW, OUTD, j / dots.length + off)).setY(0.003); d.scale.setScalar(0.5 + 0.8 * k); });
  chipMat.emissiveIntensity = 0.15 + 2.2 * k;
}
const hookCam = [1.25, 0.32, 0.5, 0.0, CT + 0.07, TAP.z];
const hookCard = h => V(0.0, TAP.y + 0.006 + h, TAP.z + 0.01);
const H0 = 0.13;

// ---------------- per-frame ----------------
export function renderAt(T) {
  let i = 0; for (let j = 0; j < S.length; j++) if (S[j] <= T) i = j;
  const t = T - S[i], L = (i + 1 < S.length ? S[i + 1] : TOTAL) - S[i];
  const pts = {};
  stage.visible = false; park.visible = true;
  let m = 0, c, xr = 0, fk = 0, grow = 1, ck = 0, approved = false, h = 0.1;
  rip.forEach(r => r.visible = false);
  const loopOut = i === 5 && t > L - 0.9;

  if (i === 0) {
    // hook: card swoops down onto the reader, tap!, screen goes green
    const tt = 0.9;                                       // tap moment
    h = t < tt ? lerp(H0, 0.008, easeIO(t / tt)) : 0.008 + 0.06 * ease((t - tt - 0.5) / 0.6);
    approved = t > tt + 0.15;
    const k = easeIO(clamp((t - 1.3) / (L - 1.3)));
    c = [lerp(hookCam[0], 1.5, k), lerp(hookCam[1], -0.25, k), lerp(hookCam[2], 0.42, k), 0, lerp(hookCam[4], CT + 0.1, k), TAP.z];
    pts.tt = tt; m = 0.3;
  } else if (i === 1) {
    // x-ray: reader coil + its oscillating magnetic field
    xr = ease(t / 0.6); h = 0.07 + 0.02 * Math.sin(t * 1.3);
    fk = ease((t - 0.8) / 0.6); grow = clamp((t - 0.8) / 1.2);
    const k = easeIO(t / L);
    c = [lerp(1.6, 1.35, k), lerp(-0.6, 0.55, k), lerp(0.35, 0.2, k), 0, CT + 0.14, TAP.z];
    m = -0.35;
  } else if (i === 2) {
    // card comes close: induced current in the card coil wakes the chip
    xr = 1; h = lerp(0.07, 0.012, easeIO(t / 1.4)); fk = lerp(1, 0.45, ease((t - 1.4) / 0.6));
    ck = ease((t - 1.6) / 0.8);
    const k = easeIO(clamp(t / 2.5)), k2 = easeIO(clamp((t - 2.5) / (L - 2.5)));
    c = [lerp(1.3, 0.95, k) - 0.06 * k2, lerp(0.4, 0.15, k) - 0.25 * k2, lerp(0.25, 0.85, k), -0.02, CT + 0.07, TAP.z];
    pts.ck = ck; m = 0.45;
  } else if (i === 3) {
    // chip replies by tweaking the field: ripples down to the reader, reader approves
    xr = lerp(1, 0.4, ease((t - 2.6) / 0.8)); h = 0.012; fk = 0.45; ck = 1;
    approved = t > 2.4;
    rip.forEach((r, j) => { const u = ((t * 1.2 + j / 3) % 1); r.visible = t < 2.6; r.position.copy(chip.getWorldPosition(new THREE.Vector3())).add(V(0, -0.005 - 0.05 * u, 0)); r.scale.setScalar(0.4 + 1.6 * u); r.material.emissiveIntensity = 2 * (1 - u); });
    const k = easeIO(t / L);
    c = [lerp(0.95, 1.25, k), lerp(-0.4, -0.15, k), lerp(0.12, 0.42, k), 0, CT + 0.07, TAP.z - 0.03];
    m = 0.05;
  } else if (i === 4) {
    // pull the card away: the field at the card collapses
    xr = 1; fk = 1;
    h = lerp(0.012, 0.2, easeIO(clamp((t - 0.4) / 3.2)));
    ck = fieldAt(h);
    const k = easeIO(t / L);
    c = [lerp(1.45, 1.7, k), lerp(-0.4, -0.65, k), lerp(0.2, 0.14, k), 0, CT + 0.17, TAP.z];
    pts.h = h; pts.f = ck; m = -0.6 * (1 - ck);
  } else {
    // tap, tap, tap on the products -> back to the hook framing
    const taps = [[prods[0], 0.15], [prods[2], 0.85], [prods[1], 1.55]];
    let pos = null;
    for (let j = 0; j < 3; j++) {
      const [p, t0] = taps[j];
      const u = (t - t0) / 0.6;
      if (u >= 0 && u < 1) {
        const tp = p.position.clone().add(V(0, p.userData.top + 0.01, 0.0));
        const prev = j ? taps[j - 1][0].position.clone().add(V(0, taps[j - 1][0].userData.top + 0.12, 0)) : hookCard(0.1);
        const up = tp.clone().add(V(0, 0.12, 0));
        pos = u < 0.5 ? prev.lerp(up, easeIO(u / 0.5)) : up.lerp(tp, easeIO((u - 0.5) / 0.3));
      }
    }
    const lastUp = prods[1].position.clone().add(V(0, prods[1].userData.top + 0.12, 0));
    if (!pos) pos = t < 0.15 ? hookCard(0.1) : lastUp;
    if (loopOut) { const k = easeIO((t - (L - 0.9)) / 0.9); pos = lastUp.lerp(hookCard(H0), k); }
    setCard(pos);
    pts._taps = taps;
    if (loopOut) {
      const k = easeIO((t - (L - 0.9)) / 0.9);
      c = [lerp(1.75, hookCam[0], k), lerp(0.1, hookCam[1], k), lerp(0.55, hookCam[2], k), 0.8 * pos.x, lerp(CT + 0.1, hookCam[4], k), lerp(-0.05, hookCam[5], k)];
    } else {
      const k = easeIO(clamp(t / (L - 0.9)));
      c = [lerp(1.6, 1.75, k), lerp(-0.25, 0.1, k), lerp(0.5, 0.55, k), 0.8 * pos.x, CT + 0.1, -0.05];
    }
    m = 0.4;
  }
  if (i !== 5) setCard(hookCard(h));
  setXray(xr);
  const ph = setField(fk, T, grow);
  setCurrent(i === 2 || i === 3 || i === 4 ? ck * (i === 2 ? clamp((ck - 0.0) / 1) : 1) : 0, T);
  scrMat.color.set(approved ? '#22c55e' : '#1d3a7a'); scrMat.emissive.set(approved ? '#22c55e' : '#1d3a7a');
  chk.visible = approved;
  symMat.emissiveIntensity = 0.6 + (i === 0 && Math.abs(t - 0.95) < 0.25 ? 2 : 0);

  mood(m);
  tick(T, 0);
  cam(...c);

  // ---------- 2D anchors ----------
  if (pts._taps) { pts.taps = pts._taps.map(([p, t0]) => [t0 + 0.42, project(p.position.clone().add(V(0, p.userData.top + 0.05, 0)))]); delete pts._taps; }
  pts.card = project(card.position.clone());
  pts.chip = project(chip.getWorldPosition(new THREE.Vector3()));
  pts.coil = project(readerCoil.position.clone().add(V(0.09, 0, 0.07)));
  pts.fieldTop = project(FC.clone().add(V(0, 0.3, 0)));
  pts.fieldSide = project(linePt(0.32, 0.9, 0));
  pts.screen = project(screen.position.clone().add(V(0, 0.05, 0)));
  pts.tap = project(TAP.clone());
  pts.cardEdge = project(card.position.clone().add(V(-CW / 2, 0, CD / 2)));
  pts.approved = approved; pts.loopOut = loopOut; pts.ph = ph;
  return pts;
}
