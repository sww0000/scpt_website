// Shared set for the opening films: light, lacquer table, chips, cards and the final overhead shot
// that lines the four chips up with the vector logo. Each film only decides how things move.
import * as T from './vendor/three.module.min.js';
import { WEDGES, LETTERS } from './chip-face.js';

export { T };
export const R = 1.065, TH = 0.2;                              // chip radius (printed face is 1.0) and thickness
export const LOGO = [['P', 0.846, 0], ['S', 0, -1], ['C', -0.846, 0], ['T', 0, 1]];   // bottom chip first
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = k => k * k * k * (k * (k * 6 - 15) + 10);       // no jerk at either end
export const inOut = k => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
export const seg = (t, a, b, f = smooth) => f(clamp((t - a) / (b - a)));
export const spring = (t, freq, decay) => t <= 0 ? 0 : 1 - Math.exp(-decay * t) * (Math.cos(freq * t) + decay / freq * Math.sin(freq * t));   // 0 to 1 with follow-through
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c, srgb) => { const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };

function faceTextures(letter, size) {
  const paint = (black, gold) => {
    const c = canvasOf(size, size), g = c.getContext('2d'); g.fillStyle = black; g.fillRect(0, 0, size, size);
    g.translate(size / 2, size / 2); g.scale(size / 214, size / 214);
    const disc = (r, f) => { g.fillStyle = f; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); };
    disc(100, gold); g.fillStyle = black; g.fill(new Path2D(WEDGES)); disc(61.6, black);
    g.strokeStyle = gold; g.lineWidth = 3.8; g.beginPath(); g.arc(0, 0, 54.7, 0, 7); g.stroke();
    const p = new Path2D(LETTERS[letter]); g.fillStyle = gold; g.fill(p); g.lineWidth = 1.3; g.stroke(p); return c;
  };
  return { map: tex(paint('#060304', '#e9c168'), 1), orm: tex(paint('rgb(0,105,0)', 'rgb(0,72,255)')) };
}
function edgeTextures() {
  const paint = (black, gold) => { const c = canvasOf(1440, 32), g = c.getContext('2d'); g.fillStyle = black; g.fillRect(0, 0, 1440, 32); g.fillStyle = gold;
    for (let q = 0; q < 4; q++) { g.fillRect(q * 360 - 88, 0, 176, 32); g.fillRect(q * 360 + 176, 13, 8, 6); } g.fillRect(1352, 0, 88, 32); return c; };
  return { map: tex(paint('#0d080a', '#e2b75c'), 1), orm: tex(paint('rgb(0,110,0)', 'rgb(0,84,235)')) };
}
function merge(parts) {                                        // one geometry, one material group per part
  const g = new T.BufferGeometry(), idx = [], out = { position: [], normal: [], uv: [] }; let base = 0;
  parts.forEach((p, m) => { const n = p.attributes.position.count, at = idx.length; for (const k in out) out[k].push(...p.attributes[k].array); idx.push(...Array.from(p.index.array, i => i + base)); base += n; g.addGroup(at, idx.length - at, m); });
  for (const k in out) g.setAttribute(k, new T.Float32BufferAttribute(out[k], k === 'uv' ? 2 : 3)); g.setIndex(idx); return g;
}
function chipGeometry() {
  const face = new T.CircleGeometry(1.03, 64), h = TH / 2, uv = face.attributes.uv, p = face.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 2.14 + 0.5, p.getY(i) / 2.14 + 0.5);
  const pts = [[1.03, -h], [R - 0.008, -h + 0.018], [R, -h + 0.042], [R, h - 0.042], [R - 0.008, h - 0.018], [1.03, h]].map(q => new T.Vector2(...q));
  return merge([face.clone().rotateX(-Math.PI / 2).translate(0, h, 0), face.clone().rotateX(Math.PI / 2).translate(0, -h, 0), new T.LatheGeometry(pts, 80)]);
}
function environment(renderer) {
  const s = new T.Scene();
  s.add(new T.Mesh(new T.SphereGeometry(20, 48, 32), new T.ShaderMaterial({ side: T.BackSide,
    vertexShader: 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 p; void main(){ vec3 d=normalize(p); float y=d.y;
      vec3 c=mix(vec3(.10,.035,.05),vec3(.92,.50,.33),smoothstep(-.12,.10,y)); c=mix(c,vec3(1.,.78,.52),smoothstep(.05,.42,y));
      c=mix(c,vec3(1.12,.86,.55),smoothstep(.5,1.,y)); c*=1.-.45*smoothstep(.6,1.,y)*smoothstep(-.1,.5,d.x-d.z*.6);
      float sun=max(dot(d,normalize(vec3(.75,.32,-.5))),0.); c+=vec3(3.4,2.1,1.)*pow(sun,24.)+vec3(.8,.36,.16)*pow(sun,4.); gl_FragColor=vec4(c,1.); }` })));
  const panel = (w, h, x, y, z, c, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  panel(9, 5, -3, 12, 3, '#fff0d8', 3.2); panel(2, 9, -13, 4, 5, '#f7b7a6', 2.6); panel(7, 1.6, 5, 5, 13, '#ffe6c4', 2.4);
  const pm = new T.PMREMGenerator(renderer), rt = pm.fromScene(s, 0.02); pm.dispose(); return rt.texture;
}

export function createStage(canvas, { backdrop }) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 0.5, 200);
  scene.background = new T.Color('#170812'); scene.environment = environment(renderer); scene.environmentIntensity = 0.85;
  const key = new T.SpotLight('#ffe0b4', 900, 0, 0.62, 0.7, 2); key.position.set(-5, 15, 7); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow, { radius: 5, bias: -0.0006, normalBias: 0.02 }); key.shadow.camera.near = 4; key.shadow.camera.far = 34;
  const sun = new T.DirectionalLight('#ff9a5e', 3.6); sun.position.set(9, 4.5, -8);
  const rose = new T.DirectionalLight('#e0607a', 1.6); rose.position.set(-9, 3, -4); scene.add(key, key.target, sun, rose);

  const tx = new T.Texture(backdrop); tx.colorSpace = T.SRGBColorSpace; tx.needsUpdate = true;
  const haze = canvasOf(4, 256); { const g = haze.getContext('2d'), r = g.createLinearGradient(0, 256, 0, 0); r.addColorStop(0, '#000'); r.addColorStop(0.05, '#444'); r.addColorStop(0.15, '#fff'); g.fillStyle = r; g.fillRect(0, 0, 4, 256); }
  const sky = new T.Mesh(new T.PlaneGeometry(96, 54), new T.MeshBasicMaterial({ map: tx, alphaMap: tex(haze), toneMapped: false, depthWrite: false, transparent: true })); sky.renderOrder = -10; scene.add(sky);
  const fall = canvasOf(512, 512); { const g = fall.getContext('2d'), r = g.createRadialGradient(256, 256, 40, 256, 256, 256); r.addColorStop(0, '#fff'); r.addColorStop(0.3, '#fff'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(0, 0, 512, 512); }
  const table = new T.Mesh(new T.CircleGeometry(60, 96).rotateX(-Math.PI / 2), new T.MeshPhysicalMaterial({ color: '#1c0a30', roughness: 0.34, transparent: true, opacity: 0.86, envMap: scene.environment, envMapIntensity: 0.5, specularIntensity: 0.3, alphaMap: tex(fall) }));
  table.receiveShadow = true; table.renderOrder = 1; scene.add(table);
  const mirror = new T.Group(); mirror.scale.y = -1; scene.add(mirror);

  // an instanced mesh and its reflection, sharing one set of matrices
  const instanced = (geo, mats, n, shadow = true) => {
    const a = new T.InstancedMesh(geo, mats, n), b = new T.InstancedMesh(geo, mats, n); b.instanceMatrix = a.instanceMatrix; a.instanceMatrix.setUsage(T.DynamicDrawUsage);
    a.castShadow = a.receiveShadow = shadow; a.frustumCulled = b.frustumCulled = false; scene.add(a); mirror.add(b); return { mesh: a, ghost: b };
  };
  const mat = new T.Matrix4(), one = V(1, 1, 1), nil = new T.Matrix4().makeScale(0, 0, 0);
  const chips = letters => {
    const geo = chipGeometry(), e = edgeTextures(), phys = o => new T.MeshPhysicalMaterial({ map: o.map, metalnessMap: o.orm, roughnessMap: o.orm, metalness: 1, roughness: 1, specularIntensity: 0.2 }), edge = phys(e), sets = {}, at = [];
    letters.forEach((l, i) => { sets[l] ||= []; at[i] = [l, sets[l].length]; sets[l].push(i); });
    for (const l in sets) { const f = phys(faceTextures(l, 1024)); sets[l] = instanced(geo, [f, f, edge], sets[l].length); }
    return { n: letters.length, set(i, p, q) { const [l, k] = at[i]; sets[l].mesh.setMatrixAt(k, mat.compose(p, q, one)); }, hide(i) { const [l, k] = at[i]; sets[l].mesh.setMatrixAt(k, nil); },
      flush() { for (const l in sets) sets[l].mesh.instanceMatrix.needsUpdate = true; }, reflect(v) { for (const l in sets) sets[l].ghost.visible = v; }, show(v) { for (const l in sets) sets[l].mesh.visible = sets[l].ghost.visible = v; } };
  };

  let W = 1, H = 1, rpx = 100;
  // a: { el, az, d, look, fov, wide }.  k: 0 is the film's own angle, 1 is straight down on the logo at height topY
  const shoot = (a, k, topY) => {
    const asp = W / H, el = lerp(a.el, Math.PI / 2, k), az = lerp(a.az, 0, k), fov = lerp(a.fov || 26, 14, k), tf = Math.tan(fov * Math.PI / 360);
    const d0 = a.d * Math.max(1, (a.wide || 1.3) / asp), d1 = H / 2 / (tf * rpx), d = 1 / lerp(1 / d0, 1 / d1, k), look = a.look.clone().lerp(V(0, topY, 0), k);
    const n = V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)), up = V(-Math.sin(az) * Math.sin(el), Math.cos(el), -Math.cos(az) * Math.sin(el));
    cam.position.copy(look).addScaledVector(n, d); cam.up.copy(up); cam.fov = fov; cam.aspect = asp; cam.lookAt(look); cam.updateProjectionMatrix();
    const D = 100, h = 2 * D * tf, rise = D * Math.tan(Math.min(el, 1.45)), sc = Math.max(h * asp * 1.12 / 96, (h * 0.56 - Math.min(rise, h * 0.5)) / (54 * 0.81));
    sky.scale.setScalar(sc); sky.quaternion.copy(cam.quaternion); sky.position.copy(cam.position).addScaledVector(n, -D).addScaledVector(up, rise + 0.31 * 54 * sc); sky.material.opacity = 1 - smooth(clamp((el - 0.2) / 0.34)); sky.visible = el < 0.54;      // the sun goes down as the camera climbs
    key.position.set(lerp(-5, -2.4, k), 15 + topY * k, lerp(7, 1.4, k)); key.intensity = lerp(900, 130, k); table.material.specularIntensity = lerp(0.3, 0.06, k);
  };
  return { T, scene, cam, key, sun, rose, table, mirror, instanced, chips, shoot, tex, canvasOf, aspect: () => W / H,
    resize(w, h, dpr, px) { W = w; H = h; rpx = px; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); },
    render() { renderer.render(scene, cam); }, dispose() { renderer.dispose(); renderer.forceContextLoss?.(); } };
}

const qa = new T.Quaternion(), eu = new T.Euler();
export const yaw = a => new T.Quaternion().setFromAxisAngle(V(0, 1, 0), a);
export const turn = (x, y, z, order = 'YXZ') => new T.Quaternion().setFromEuler(eu.set(x, y, z, order));
export const near = a => Math.round(a / (2 * Math.PI)) * 2 * Math.PI;       // the closest angle at which a letter is upright
