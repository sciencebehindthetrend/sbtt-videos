// TREND PHYSICS #16 — "Yeah Boi" shoulder bounce (apparent weight). Reference 3D episode: copy its STRUCTURE
// (scene index from S, per-scene state, per-scene camera, return label anchors), never its props.
import { THREE, V, ease, clamp, lerp, scene, mat, capsule, bone, makeHead, makeHumanoid, makeArrow, COL, M,
  stage, mood, cam, project, tick } from '../kit.js';

const S = [0.0, 5.4, 9.43, 13.0, 17.2, 19.9, 23.8], TOTAL = 27.633;   // scene starts = narration line starts
const PERIOD = 0.9, AMP = 0.55;

const adult = makeHumanoid();
const kid = makeHumanoid({ kid: true });
const arrKid = makeArrow(COL.pink), arrPush = makeArrow(COL.cyan);
const rings = [0, 1].map(() => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.014, 8, 32), new THREE.MeshBasicMaterial({ color: COL.yellow })); scene.add(r); return r; });

// roller-coaster set (scene 5)
const coaster = new THREE.Group(); scene.add(coaster);
const trackPts = []; for (let i = 0; i <= 60; i++) { const x = -5 + i * (10 / 60); trackPts.push(V(x, 0.6 + 2.4 * Math.exp(-(((x + 0.8) / 1.5) ** 2)), 0)); }
const curve = new THREE.CatmullRomCurve3(trackPts);
for (const dz of [-0.28, 0.28]) {
  const rail = new THREE.Mesh(new THREE.TubeGeometry(curve, 200, 0.045, 8), mat('#3ddcff', { emissive: '#1aa6d6', emissiveIntensity: 0.6, metalness: 0.6, roughness: 0.25 }));
  rail.position.z = dz; rail.castShadow = true; coaster.add(rail);
}
for (let i = 0; i <= 40; i++) {
  const p = curve.getPoint(i / 40);
  const sup = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, p.y, 6), mat('#c9b8ff', { roughness: 0.4 }));
  sup.position.set(p.x, p.y / 2, -0.3); sup.castShadow = true; coaster.add(sup);
  const tie = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.66), mat('#5a3a8a')); tie.position.set(p.x, p.y - 0.03, 0); coaster.add(tie);
}
const cart = new THREE.Group(); coaster.add(cart);
const body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.32, 0.6), mat('#ff4d8d', { metalness: 0.3, roughness: 0.3 })); body.position.y = 0.24; body.castShadow = true; cart.add(body);
const cKid = makeHead(0.17, M.skin, M.kidHair, true); cKid.position.set(0, 0.68, 0); cart.add(cKid);
const cTorso = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.12, 8, 12), M.kidHood); cTorso.position.y = 0.45; cart.add(cTorso);
const cArms = [0, 1].map(() => { const a = capsule(0.04, M.kidHood); cart.add(a); return a; });
for (const sx of [-0.25, 0.25]) for (const sz of [-0.28, 0.28]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 16), M.ink); wh.rotation.x = Math.PI / 2; wh.position.set(sx, 0.08, sz); cart.add(wh); }

function bounce(t) { const ph = 2 * Math.PI * t / PERIOD; return [(1 - Math.cos(ph)) / 2, 1 - AMP * Math.cos(ph)]; }

// pose the duo: dip 0..1 knee bend, lift = gap kid/shoulders (m), hold = hands on the kid's ankles
function duo(dip, lift, hold, kidArms, kidFace, adultFace, T) {
  const hipY = 0.93 - 0.2 * dip;
  const a = adult.pose({ pelvis: V(0, hipY, 0), feet: [V(-0.17, 0.11, 0.02), V(0.17, 0.11, 0.02)],
    hands: [V(-0.6, hipY + 0.3, 0.15), V(0.6, hipY + 0.3, 0.15)], lean: 0.04 * dip, face: adultFace });
  const shY = a.shoulders[0].y;
  const kHip = V(0, shY + 0.12 + lift, -0.06);
  const ank = [-1, 1].map(sg => V(sg * 0.2, shY - 0.22 + lift, 0.13));
  const kHands = [-1, 1].map((sg, i) => V(sg * (0.3 + 0.08 * kidArms), kHip.y + 0.36 + 0.2 * kidArms + 0.03 * Math.sin(T * 9 + i), 0.02));
  kid.pose({ pelvis: kHip, feet: ank, hands: kHands, lean: -0.05, face: kidFace, kneeHint: V(0, 0.4, 1),
    headRot: [-0.1 + 0.05 * Math.sin(T * 4), 0.15 * Math.sin(T * 2.2)], elbowHint: sg => V(sg, -0.3, 0) });
  // re-pose adult arms onto the ankles (or out to the side)
  adult.pose({ pelvis: V(0, hipY, 0), feet: [V(-0.17, 0.11, 0.02), V(0.17, 0.11, 0.02)],
    hands: hold ? ank.map(p => p.clone().add(V(0, 0, 0.02))) : [V(-0.62, shY - 0.15, 0.15), V(0.62, shY - 0.15, 0.15)],
    lean: 0.04 * dip, face: adultFace });
  return { shY, kHipY: kHip.y, ank, headY: a.head.y };
}

export function renderAt(T) {
  let i = 0; for (let j = 0; j < S.length; j++) if (S[j] <= T) i = j;
  const t = T - S[i], L = (i + 1 < S.length ? S[i + 1] : TOTAL) - S[i];
  let dip = 0, f = 1, lift = 0, hold = true, wow = false;
  if (i === 0 || i === 6) [dip, f] = bounce(t);
  else if (i === 2) [dip, f] = bounce(t <= 1.8 ? PERIOD / 2 * ease(t / 0.8) : PERIOD / 2 + 0.25 * Math.sin((t - 1.8) * 3));
  else if (i === 3) [dip, f] = bounce(t <= 1.8 ? PERIOD / 2 + PERIOD / 2 * ease(t / 0.8) : PERIOD + 0.22 * Math.sin((t - 1.8) * 3));
  else if (i === 5) { const k = ease(clamp((t - 0.5) / 0.9)); dip = k; lift = t > 0.5 ? 0.42 * k : 0; hold = false; wow = t > 0.9; f = t > 0.5 ? 1 - AMP * 1.8 * k : 1; }
  if (f < 0.7) wow = true;
  mood(clamp((f - 1) / 0.4, -1, 1));
  const beat = (i === 0 || i === 6) ? Math.max(0, Math.cos(2 * Math.PI * T / PERIOD)) ** 6 : 0;
  tick(T, beat);
  const pts = {};
  const isDuo = i !== 4;
  adult.setVisible(isDuo); kid.setVisible(isDuo); stage.visible = isDuo; coaster.visible = !isDuo;
  arrKid.visible = arrPush.visible = false; rings.forEach(r => r.visible = false);
  if (isDuo) {
    const p = duo(dip, lift, hold, 0.5 + 0.5 * (1 - dip), wow ? 'wow' : 'smile', f > 1.3 ? 'strain' : 'smile', T);
    const close = p.kHipY + 0.42;                    // look-at height for the kid close-up (hook + loop)
    let c = [9.5, 0.0, 0.06, 0, 0.97];               // standard full-body framing
    if (i === 0) {
      if (t < 1.6) c = [3.6 - 0.3 * ease(t / 1.6), 0.25 - 0.1 * t, 0.05, 0, close];
      else { const k = ease((t - 1.6) / 0.9); c = [lerp(3.3, 9.5, k), lerp(0.09, 0.15, k), lerp(0.05, 0.06, k), 0, lerp(close, 0.97, k)]; }
      if (t > 2.5) c[1] = 0.15 - 0.05 * (t - 2.5);
    } else if (i === 1) { const k = ease(t / L); c = [9.5 - 0.7 * k, lerp(-0.35, -0.1, k), 0.08, 0, lerp(0.97, 1.0, k)]; }
    else if (i === 2) { const k = ease(t / 1.5); c = [lerp(8.8, 8.0, k), lerp(0.1, 0.35, k), lerp(0.08, 0.02, k), 0, lerp(1.0, 1.1, k)]; }
    else if (i === 3) { const k = ease(t / 1.5); c = [lerp(8.0, 9.5, k), lerp(0.35, -0.2, k), lerp(0.02, 0.08, k), 0, lerp(1.1, 0.97, k)]; }
    else if (i === 5) { const k = ease(clamp((t - 0.6) / 1.2)); c = [lerp(9.5, 10.5, k), lerp(-0.2, 0.2, k), lerp(0.06, 0.0, k), 0, lerp(0.97, 1.15, k)]; }
    else if (i === 6) {
      c = [9.5, 0.15 - 0.1 * t / L, 0.06, 0, 0.97];
      if (t > L - 0.9) { const k = ease((t - (L - 0.9)) / 0.8); c = [lerp(9.5, 3.6, k), lerp(c[1], 0.25, k), lerp(0.06, 0.05, k), 0, lerp(0.97, close, k)]; }
    }
    c[0] *= 1 - 0.015 * beat;
    cam(...c);
    if (i >= 1 && i <= 3) {
      const fu = i === 1 ? (t > 0.4 ? ease((t - 0.4) / 0.4) : 0) : f;
      const kx = -0.5, ky = p.kHipY + 0.05, len = 0.55;
      arrKid.set(V(kx, ky, 0.1), V(kx, ky - len, 0.1));
      arrPush.set(V(0.45, p.shY - 0.1 - len * fu, 0.25), V(0.45, p.shY - 0.1, 0.25));
      pts.kid = project(V(kx, ky + 0.14, 0.1)); pts.push = project(V(0.45, p.shY - 0.2 - len * fu, 0.25));
    }
    if (i === 6 && t < L - 0.9) p.ank.forEach((a, j) => { rings[j].visible = true; rings[j].position.copy(a); rings[j].lookAt(0, 1, 10); rings[j].scale.setScalar(1 + 0.2 * Math.sin(t * 8)); });
    if (i === 5 && t > 1.0) { pts.gapTop = project(V(-0.45, p.kHipY, 0)); pts.gapBot = project(V(-0.45, p.headY + 0.15, 0)); }
  } else {
    const u = 0.08 + 0.62 * ease(t / (L - 0.2));
    const pnt = curve.getPointAt(u), tan = curve.getTangentAt(u);
    cart.position.copy(pnt); cart.rotation.z = Math.atan2(tan.y, tan.x);
    const over = pnt.x > -0.6;
    cKid.setFace(over ? 'wow' : 'smile');
    cArms.forEach((a, j) => { const sg = j ? 1 : -1; bone(a, V(sg * 0.12, 0.52, 0), V(sg * (0.22 + 0.1 * over), 0.75 + 0.25 * over, 0.05)); });
    cam(11.5, 0.3, 0.1, lerp(-1.6, 0.8, ease(t / L)), 2.2);
    pts.over = over;
  }
  return pts;
}
