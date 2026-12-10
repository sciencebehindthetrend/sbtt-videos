// SBTT 3D kit — shared look for every episode (three.js r170, rendered headless by pipeline/render3d.py).
// An episode module (pipeline/3d/episodes/<date>_<slug>.js) imports this kit, builds its own props, and exports
//   export function renderAt(T)  -> returns an object of 2D label anchors (pixels), e.g. { kid: [x, y] }
// The kit owns: renderer, camera, sky, lights, park + stage, sparkles, humanoid characters, force arrows, mood colours.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
export { THREE };

export const W = 1080, H = 1920;

// ---------------- math helpers ----------------
export const ease = x => { x = Math.max(0, Math.min(1, x)); return 1 - (1 - x) ** 3; };
export const easeIO = x => { x = Math.max(0, Math.min(1, x)); return x < 0.5 ? 4 * x ** 3 : 1 - ((-2 * x + 2) ** 3) / 2; };
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = new THREE.Vector3(0, 1, 0);

// ---------------- renderer / scene ----------------
export const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);

export const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;
export const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 200);

// sky dome: vertical gradient, tinted by mood()
const skyU = { top: { value: new THREE.Color('#1b0f3a') }, mid: { value: new THREE.Color('#7a3aa8') }, bot: { value: new THREE.Color('#f08a5d') } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(80, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, uniforms: skyU,
  vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader: `uniform vec3 top; uniform vec3 mid; uniform vec3 bot; varying vec3 vp;
    void main(){ float h = vp.y; vec3 c = h > 0.08 ? mix(mid, top, smoothstep(0.08, 0.6, h)) : mix(bot, mid, smoothstep(-0.1, 0.08, h));
    gl_FragColor = vec4(c, 1.0); }`
}));
scene.add(sky);
scene.fog = new THREE.Fog('#6a3a8a', 14, 45);

export const hemi = new THREE.HemisphereLight('#c9b8ff', '#3a2048', 0.9);
scene.add(hemi);
export const key = new THREE.DirectionalLight('#ffe2c4', 2.6);
key.position.set(3.5, 6, 4.5);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
Object.assign(key.shadow.camera, { left: -3, right: 3, top: 4, bottom: -1 });
key.shadow.radius = 6; key.shadow.bias = -0.0004;
scene.add(key);
const rim = new THREE.DirectionalLight('#7fe0ff', 1.8);
rim.position.set(-4, 3, -4);
scene.add(rim);

// ---------------- materials ----------------
export const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, ...o });
export const glowMat = (c, k = 0.3) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: 0.3 });
export const M = {
  skin: mat('#f6c29b', { roughness: 0.65 }), hair: mat('#3a2440', { roughness: 0.8 }), kidHair: mat('#9a5530', { roughness: 0.8 }),
  hood: mat('#2bb7e0'), pants: mat('#3946a8'), shoe: mat('#f4f4ff'),
  kidHood: mat('#ff8a2a'), kidPants: mat('#ffd23f'), ink: mat('#1a1030', { roughness: 0.3 }), white: mat('#ffffff', { roughness: 0.2 }),
  mouth: mat('#7a1f3d'),
};
const BLUSH = new THREE.MeshBasicMaterial({ color: '#ff7a9a', transparent: true, opacity: 0.55 });

// ---------------- set: park + stage + sparkles ----------------
export const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 64), mat('#5b3f8c', { roughness: 0.95 }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
export const stage = new THREE.Group(); scene.add(stage);
const disk = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.7, 0.08, 64), mat('#8f6cd6', { roughness: 0.5, metalness: 0.1 }));
disk.position.y = 0.04; disk.receiveShadow = true; stage.add(disk);
export const stageRing = new THREE.Mesh(new THREE.TorusGeometry(1.66, 0.025, 8, 96), new THREE.MeshStandardMaterial({ color: '#ffd23f', emissive: '#ffb000', emissiveIntensity: 1.2 }));
stageRing.rotation.x = Math.PI / 2; stageRing.position.y = 0.085; stage.add(stageRing);

function rng(seed) { return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
export const park = new THREE.Group(); scene.add(park);
{
  const rnd = rng(7), cols = ['#3ccf8e', '#2fae7a', '#53d6a0', '#ff7aa8', '#ffb35c'];
  for (let i = 0; i < 26; i++) {
    const a = rnd() * Math.PI * 2, r = 4.5 + rnd() * 9, s = 0.7 + rnd() * 0.9;
    const x = Math.cos(a) * r, z = -Math.abs(Math.sin(a) * r) - 2.5;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.07 * s, 0.1 * s, 0.7 * s, 6), mat('#6b4226', { flatShading: true }));
    trunk.position.set(x, 0.35 * s, z); trunk.castShadow = true; park.add(trunk);
    const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55 * s, 0), mat(cols[i % cols.length], { flatShading: true, roughness: 0.8 }));
    leaf.position.set(x, 0.95 * s, z); leaf.rotation.set(rnd(), rnd(), rnd()); leaf.castShadow = true; park.add(leaf);
  }
}
const sparks = [];
{
  const rnd = rng(11), g = new THREE.OctahedronGeometry(0.04, 0);
  for (let i = 0; i < 40; i++) {
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: i % 2 ? '#ffd23f' : '#aef3ff' }));
    m.position.set((rnd() - 0.5) * 7, 0.3 + rnd() * 3.5, -1.5 - rnd() * 4); m.userData = { ph: rnd() * 6.28, sp: 1 + rnd() * 2 };
    scene.add(m); sparks.push(m);
  }
}

// ---------------- geometry helpers ----------------
export function capsule(r, m) {
  const mesh = new THREE.Mesh(new THREE.CapsuleGeometry(r, 1, 6, 16), m);
  mesh.castShadow = true; mesh.receiveShadow = true; return mesh;
}
// stretch a unit capsule/cylinder between two points
export function bone(mesh, a, b) {
  const d = new THREE.Vector3().subVectors(b, a), L = d.length();
  mesh.position.copy(a).addScaledVector(d, 0.5);
  mesh.quaternion.setFromUnitVectors(UP, d.clone().normalize());
  mesh.scale.set(1, Math.max(0.001, L), 1);
}
// two-bone IK: middle joint for root->target with lengths l1,l2, bending toward `hint`
export function ik(root, target, l1, l2, hint) {
  const d = new THREE.Vector3().subVectors(target, root); const L = Math.min(d.length(), l1 + l2 - 1e-4);
  const dir = d.clone().normalize();
  const a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const perp = hint.clone().sub(dir.clone().multiplyScalar(hint.dot(dir))).normalize();
  return root.clone().addScaledVector(dir, a).addScaledVector(perp, h);
}

// cartoon head with expressions: setFace('smile' | 'wow' | 'strain')
export function makeHead(r, skin, hairMat, kid) {
  const g = new THREE.Group();
  const s = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), skin); s.castShadow = true; g.add(s);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(r * 1.04, 32, 16, 0, Math.PI * 2, 0, Math.PI * (kid ? 0.42 : 0.47)), hairMat);
  hair.rotation.x = -0.25; hair.castShadow = true; g.add(hair);
  if (kid) { const tuft = new THREE.Mesh(new THREE.ConeGeometry(r * 0.22, r * 0.5, 8), hairMat); tuft.position.set(0.02, r * 1.05, -0.01); tuft.rotation.z = -0.5; g.add(tuft); }
  const eyes = [];
  for (const sg of [-1, 1]) {
    const er = r * (kid ? 0.2 : 0.11);
    const e = new THREE.Mesh(new THREE.SphereGeometry(er, 16, 12), kid ? M.white : M.ink);
    e.position.set(sg * r * 0.36, r * 0.08, r * 0.9); e.scale.z = 0.5; g.add(e); eyes.push(e);
    if (kid) {
      const p = new THREE.Mesh(new THREE.SphereGeometry(er * 0.58, 16, 12), M.ink); p.position.set(sg * r * 0.36, r * 0.06, r * 0.9 + er * 0.42); p.scale.z = 0.5; g.add(p);
      const hl = new THREE.Mesh(new THREE.SphereGeometry(er * 0.2, 8, 8), new THREE.MeshBasicMaterial({ color: '#fff' })); hl.position.set(sg * r * 0.36 - er * 0.2, r * 0.12, r * 0.9 + er * 0.62); g.add(hl);
    }
    const bl = new THREE.Mesh(new THREE.CircleGeometry(r * 0.15, 16), BLUSH); bl.position.set(sg * r * 0.6, -r * 0.22, r * 0.79); bl.lookAt(sg * r * 2, -r * 0.5, r * 3); g.add(bl);
  }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(r * 0.3, r * 0.05, 8, 24, Math.PI), M.ink);
  smile.rotation.z = Math.PI; smile.position.set(0, -r * 0.22, r * 0.93); g.add(smile);
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(r * 0.17, 16, 12), M.mouth); mouth.position.set(0, -r * 0.38, r * 0.9); g.add(mouth);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(r * 0.1, 12, 8), skin); nose.position.set(0, -r * 0.05, r * 1.0); g.add(nose);
  g.setFace = (f) => {
    smile.visible = f === 'smile'; mouth.visible = f !== 'smile';
    mouth.scale.set(f === 'strain' ? 0.8 : 1, f === 'strain' ? 0.6 : 1.3, 0.4);
    eyes.forEach(e => e.scale.y = f === 'strain' && !kid ? 0.25 : 1);
  };
  g.setFace('smile');
  return g;
}

// ---------------- humanoid ----------------
// makeHumanoid({ kid, scale, colors }) -> h.pose({ pelvis, feet:[L,R], hands:[L,R], lean, face, headRot, kneeHint, elbowHint })
// All positions are world-space Vector3. Knees/elbows are solved by IK. Returns joints { shoulders:[L,R], head, chestY }.
export function makeHumanoid({ kid = false, scale = kid ? 0.55 : 1, top, bottom, hairMat } = {}) {
  const s = scale, hs = kid ? 1.8 : 1;
  const T = top || (kid ? M.kidHood : M.hood), B = bottom || (kid ? M.kidPants : M.pants);
  const g = new THREE.Group(); scene.add(g);
  const P = {
    hipW: 0.11 * s, thigh: 0.44 * s, shin: 0.42 * s, torso: 0.5 * s, shW: 0.25 * s, upper: 0.3 * s, fore: 0.28 * s,
    headR: 0.15 * s * hs, neck: 0.22 * s * (kid ? 1.5 : 1),
  };
  const part = m => { g.add(m); return m; };
  const thigh = [0, 1].map(() => part(capsule(0.085 * s * (kid ? 1.15 : 1), B)));
  const shin = [0, 1].map(() => part(capsule(0.075 * s * (kid ? 1.15 : 1), B)));
  const shoe = [0, 1].map(() => { const m = part(new THREE.Mesh(new THREE.CapsuleGeometry(0.07 * s, 0.14 * s, 6, 12), M.shoe)); m.rotation.x = Math.PI / 2; m.castShadow = true; return m; });
  const torso = part(new THREE.Mesh(new THREE.CapsuleGeometry(0.2 * s, 0.36 * s, 8, 20), T));
  torso.castShadow = true; torso.scale.set(1.12, 1, 0.75);
  const upper = [0, 1].map(() => part(capsule(0.06 * s * (kid ? 1.2 : 1), T)));
  const fore = [0, 1].map(() => part(capsule(0.055 * s * (kid ? 1.2 : 1), T)));
  const hand = [0, 1].map(() => { const m = part(new THREE.Mesh(new THREE.SphereGeometry(0.062 * s * (kid ? 1.3 : 1), 16, 12), M.skin)); m.castShadow = true; return m; });
  const neck = part(capsule(0.05 * s, M.skin));
  const head = part(makeHead(P.headR, M.skin, hairMat || (kid ? M.kidHair : M.hair), kid));
  const h = { g, P, head, kid };
  h.pose = ({ pelvis, feet, hands, lean = 0, face = 'smile', headRot = [0, 0], kneeHint = V(0, 0, 1), elbowHint, shoesAt } = {}) => {
    const up = V(0, Math.cos(lean), Math.sin(lean));
    for (const i of [0, 1]) {
      const sg = i ? 1 : -1;
      const hip = pelvis.clone().add(V(sg * P.hipW, 0, 0));
      const knee = ik(hip, feet[i], P.thigh, P.shin, kneeHint.clone().add(V(sg * 0.15, 0, 0)));
      bone(thigh[i], hip, knee); bone(shin[i], knee, feet[i]);
      shoe[i].position.copy(feet[i]).add(V(0, -0.03 * s, 0.06 * s));
    }
    const chest = pelvis.clone().addScaledVector(up, P.torso);
    torso.position.copy(pelvis).addScaledVector(up, P.torso * 0.54); torso.rotation.x = lean;
    const shoulders = [-1, 1].map(sg => chest.clone().add(V(sg * P.shW, 0.04 * s, 0)));
    for (const i of [0, 1]) {
      const sg = i ? 1 : -1;
      const el = ik(shoulders[i], hands[i], P.upper, P.fore, elbowHint ? elbowHint(sg) : V(sg, -0.6, 0));
      bone(upper[i], shoulders[i], el); bone(fore[i], el, hands[i]); hand[i].position.copy(hands[i]);
    }
    const hp = chest.clone().addScaledVector(up, P.neck).add(V(0, 0, 0.03 * s));
    bone(neck, chest.clone().addScaledVector(up, -0.02), chest.clone().addScaledVector(up, P.neck * 0.6));
    head.position.copy(hp); head.rotation.set(headRot[0], headRot[1], 0);
    head.setFace(face);
    return { shoulders, head: hp, chest };
  };
  h.setVisible = v => { g.visible = v; };
  return h;
}

// ---------------- force arrows ----------------
export function makeArrow(col) {
  const g = new THREE.Group(), m = glowMat(col, 0.3);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 16), m); shaft.castShadow = true;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.18, 20), m); tip.castShadow = true;
  g.add(shaft, tip); scene.add(g);
  g.set = (from, to) => {
    const d = new THREE.Vector3().subVectors(to, from), L = d.length();
    if (L < 0.05) { g.visible = false; return; }
    g.visible = true; g.position.copy(from); g.quaternion.setFromUnitVectors(UP, d.clone().normalize());
    const sl = Math.max(0.01, L - 0.16);
    shaft.scale.y = sl; shaft.position.y = sl / 2; tip.position.y = sl + 0.08;
  };
  return g;
}
export const COL = { pink: '#ff4d8d', cyan: '#3ddcff', yellow: '#ffd23f', orange: '#ff8a2a', green: '#5ae68c', purple: '#b478ff' };

// ---------------- mood / camera / projection ----------------
const C_NEU = { mid: new THREE.Color('#7a3aa8'), bot: new THREE.Color('#f08a5d'), key: new THREE.Color('#ffe2c4') };
const C_WARM = { mid: new THREE.Color('#b0402a'), bot: new THREE.Color('#ffb347'), key: new THREE.Color('#ffc08a') };
const C_COOL = { mid: new THREE.Color('#1f5fa8'), bot: new THREE.Color('#6fe3ff'), key: new THREE.Color('#d8f4ff') };
// m in [-1, 1]: -1 cool (less / lighter / colder), 0 neutral, +1 warm (more / heavier / hotter)
export function mood(m) {
  const k = Math.min(1, Math.abs(m)), tgt = m >= 0 ? C_WARM : C_COOL;
  skyU.mid.value.copy(C_NEU.mid).lerp(tgt.mid, k * 0.8); skyU.bot.value.copy(C_NEU.bot).lerp(tgt.bot, k * 0.8);
  key.color.copy(C_NEU.key).lerp(tgt.key, k * 0.6);
}
// orbit camera: distance, azimuth (rad, 0 = front), elevation (rad), look-at target
export function cam(dist, az, el, tx, ty, tz = 0) {
  camera.position.set(tx + dist * Math.sin(az) * Math.cos(el), ty + dist * Math.sin(el), tz + dist * Math.cos(az) * Math.cos(el));
  camera.lookAt(tx, ty, tz); camera.updateMatrixWorld();
}
// framing rule of thumb (fov 30, 9:16): visible height = 0.536 * dist (m). Keep the action between y≈500 and y≈1300 px.
export function project(v) { const p = v.clone().project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }

// call once per frame before render(); beat in [0,1] pulses the stage ring
export function tick(T, beat = 0) {
  sparks.forEach(s => { const k = Math.max(0, Math.sin(T * s.userData.sp + s.userData.ph)); s.scale.setScalar(0.2 + k); s.rotation.y = T * 2; });
  stageRing.material.emissiveIntensity = 0.8 + 1.5 * beat;
}
export function render() { renderer.render(scene, camera); }
