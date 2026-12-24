// Four opening films. Each returns { duration, frame(t), clear() } and ends with P, S, C and T lying in the logo's layout.
import { T, R, TH, LOGO, clamp, lerp, smooth, inOut, seg, spring, V, yaw, turn, near } from './intro-kit.js';
const TAU = Math.PI * 2, LET = 'SCPT';

/* ================= 1. Card shuffle ================= */
const CL = 4.86, CW = 3.47, CT = 0.02, NC = 52;
function cardGeometry() {
  // columns bunch up near the ends so the corners are truly round, with enough in between to bend smoothly
  const r = 0.26, xs = []; for (let i = 0; i <= 6; i++) xs.push(r * (1 - Math.cos(i / 6 * Math.PI / 2))); for (let i = 1; i < 22; i++) xs.push(lerp(r, CL - r, i / 22)); for (let i = 6; i >= 0; i--) xs.push(CL - r * (1 - Math.cos(i / 6 * Math.PI / 2)));
  const hw = x => { const d = Math.min(x, CL - x); return CW / 2 - (d < r ? r - Math.sqrt(Math.max(0, r * r - (r - d) ** 2)) : 0); };
  const pos = [], nor = [], uv = [], idx = [], g = new T.BufferGeometry(), h = CT / 2;
  const strip = (row, flip, m) => { const s = idx.length, b = pos.length / 3; xs.forEach(x => row(x)); for (let i = 0; i < xs.length - 1; i++) { const a = b + i * 2; flip ? idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) : idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.addGroup(s, idx.length - s, m); };
  const put = (x, y, z, nx, ny, nz) => { pos.push(x, y, z); nor.push(nx, ny, nz); uv.push(z / CW + 0.5, x / CL); };
  strip(x => { put(x, h, -hw(x), 0, 1, 0); put(x, h, hw(x), 0, 1, 0); }, false, 0);
  strip(x => { put(x, -h, -hw(x), 0, -1, 0); put(x, -h, hw(x), 0, -1, 0); }, true, 1);
  strip(x => { put(x, h, hw(x), 0, 0, 1); put(x, -h, hw(x), 0, 0, 1); }, false, 2); strip(x => { put(x, h, -hw(x), 0, 0, -1); put(x, -h, -hw(x), 0, 0, -1); }, true, 2);
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
const BEND = `float s_=position.x, th_=iArc.x+iArc.y*s_; float k_=abs(iArc.y)<1e-4?1e-4:iArc.y; float t2_=iArc.x+k_*s_;
  vec3 c_=vec3((sin(t2_)-sin(iArc.x))/k_, -(cos(t2_)-cos(iArc.x))/k_, 0.); vec3 n_=vec3(-sin(th_),cos(th_),0.);
  float u_=clamp(s_/max(iRise.y,.05),0.,1.); c_.y+=iRise.x*u_*u_*(3.-2.*u_);`;
const bendy = m => { m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 iArc; attribute vec2 iFace; attribute vec2 iRise; varying vec2 vFace;')
  .replace('#include <beginnormal_vertex>', `${BEND}\nvFace=iFace; vec3 objectNormal=vec3(normal.x*cos(th_)-normal.y*sin(th_), normal.x*sin(th_)+normal.y*cos(th_), normal.z);`)
  .replace('#include <begin_vertex>', `${m.isMeshDepthMaterial ? BEND : ''}\nvec3 transformed=c_+n_*position.y+vec3(0.,0.,position.z);`); m.userData.extra?.(sh); }; return m; };
function cardMaterials(stage) {
  const back = (ground, gold) => { const w = 720, h = Math.round(720 * CL / CW), c = stage.canvasOf(w, h), g = c.getContext('2d'); g.fillStyle = ground; g.fillRect(0, 0, w, h); g.strokeStyle = g.fillStyle = gold;
    g.lineWidth = 7; g.strokeRect(34, 34, w - 68, h - 68); g.lineWidth = 2.5; g.strokeRect(50, 50, w - 100, h - 100); g.save(); g.beginPath(); g.rect(62, 62, w - 124, h - 124); g.clip();
    g.lineWidth = 2.2; for (let i = -30; i < 60; i++) { g.beginPath(); g.moveTo(i * 36, 0); g.lineTo(i * 36 + h * 0.58, h); g.moveTo(i * 36, 0); g.lineTo(i * 36 - h * 0.58, h); g.stroke(); }
    for (const [r, l] of [[196, 0], [186, 8], [168, 2.5]]) { g.beginPath(); g.arc(w / 2, h / 2, r, 0, 7); if (!l) { g.fillStyle = ground; g.fill(); } else { g.lineWidth = l; g.stroke(); } }
    g.fillStyle = gold; for (const [dx, dy] of [[0, -64], [-55, 0], [55, 0], [0, 64]]) { g.beginPath(); g.arc(w / 2 + dx, h / 2 + dy, 58, 0, 7); g.fillStyle = ground; g.fill(); g.lineWidth = 6; g.stroke(); g.beginPath(); g.arc(w / 2 + dx, h / 2 + dy, 38, 0, 7); g.lineWidth = 3; g.stroke(); }
    g.restore(); return c; };
  const cell = [190, 266], atlas = stage.canvasOf(cell[0] * 13, cell[1] * 4), g = atlas.getContext('2d');
  const P = { s: 'M50 5C57 25 92 42 92 66c0 15-13 24-25 21-6-1.5-11-6-13.5-11 1 9.5 5 16 12.5 20H34c7.5-4 11.5-10.5 12.5-20C44 81 39 85.5 33 87 21 90 8 81 8 66 8 42 43 25 50 5Z', h: 'M50 93C40 74 7 59 7 32 7 17 18 8 30 8c10 0 18 7 20 17C52 15 60 8 70 8c12 0 23 9 23 24 0 27-33 42-43 61Z', c: 'M50 5c12 0 21 9.5 21 21 0 7-3.5 12-8 16 3-1.5 6-2 9-2 12 0 21 9.5 21 21S84 82 72 82c-8 0-15-4-19-10 1 11 5 19 13 24H34c8-5 12-13 13-24-4 6-11 10-19 10C16 82 7 72.5 7 61s9-21 21-21c3 0 6 .5 9 2-4.5-4-8-9-8-16C29 14.5 38 5 50 5Z', d: 'M50 4c10 19 23 35 37 46-14 11-27 27-37 46C40 77 27 61 13 50 27 39 40 23 50 4Z' };
  g.textAlign = 'center'; 'shcd'.split('').forEach((s, y) => 'A23456789TJQK'.split('').forEach((r, x) => { g.save(); g.translate(x * cell[0], y * cell[1]); g.fillStyle = '#fff6e4'; g.fillRect(0, 0, ...cell); g.fillStyle = 'hd'.includes(s) ? '#b3262f' : '#1c0b14'; const sp = new Path2D(P[s]);
    for (let q = 0; q < 2; q++) { g.font = '46px "Gilda Display",Georgia,serif'; g.fillText(r === 'T' ? '10' : r, 28, 50); g.save(); g.translate(14, 58); g.scale(0.28, 0.28); g.fill(sp); g.restore(); g.translate(...cell); g.rotate(Math.PI); } g.translate(47, 85); g.scale(0.96, 0.96); g.fill(sp); g.restore(); }));
  const b = new T.MeshPhysicalMaterial({ map: stage.tex(back('#3c0d2b', '#e9c168'), 1), metalnessMap: stage.tex(back('rgb(0,120,0)', 'rgb(0,80,255)')), metalness: 1, roughness: 1, clearcoat: 0.25, clearcoatRoughness: 0.35, specularIntensity: 0.4 }); b.roughnessMap = b.metalnessMap;
  const f = new T.MeshStandardMaterial({ map: stage.tex(atlas, 1), roughness: 0.55 }); f.userData.extra = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vFace;').replace('#include <map_fragment>', 'diffuseColor *= texture2D(map, (vFace + vec2(vMapUv.x, vMapUv.y)) / vec2(13., 4.));'); };
  const e = new T.MeshStandardMaterial({ color: '#ecc266', metalness: 1, roughness: 0.3 }); return [bendy(b), bendy(f), bendy(e)];
}
export function cards(stage) {
  const geo = cardGeometry(), arc = new T.InstancedBufferAttribute(new Float32Array(NC * 2), 2), face = new T.InstancedBufferAttribute(new Float32Array(NC * 2), 2), rise = new T.InstancedBufferAttribute(new Float32Array(NC * 2), 2); arc.setUsage(T.DynamicDrawUsage); rise.setUsage(T.DynamicDrawUsage);
  for (let i = 0; i < NC; i++) { const c = (i * 23 + 7) % 52; face.setXY(i, c % 13, 3 - (c / 13 | 0)); } geo.setAttribute('iArc', arc); geo.setAttribute('iFace', face); geo.setAttribute('iRise', rise);
  const deck = stage.instanced(geo, cardMaterials(stage), NC); deck.mesh.customDepthMaterial = bendy(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }));
  const chips = stage.chips(LOGO.map(l => l[0])), m = new T.Matrix4(), one = V(1, 1, 1), DROP = 1.3, GAP = 0.021, HALF = NC / 2, OV = 1.2, HELD = 0.62;      // held cards may overlap only a little, or the two halves would cross
  return { duration: 7.0, still: 1.86,
    frame(t) {
      const split = seg(t, 0.15, 0.9, inOut), lift = seg(t, 0.75, 1.3), bridge = seg(t, 2.72, 3.1), square = seg(t, 3.45, 4.0, inOut), bloom = seg(t, 4.0, 5.45, inOut), iris = Math.pow(clamp((t - 5.65) / 1.35), 2.2), breathe = Math.sin(t * 1.7) * 0.004;
      for (let j = 0; j < NC; j++) {
        const left = j % 2 === 0, k = j >> 1, s = left ? -1 : 1, y0 = left ? CT * (HALF + k) : CT * k, tau = t - DROP - j * GAP;
        // one long curl held back, then let go: the free end falls, overshoots a hair and rests
        const fall = tau <= 0 ? 0 : 1 - Math.exp(-13 * tau) * (1 + 13 * tau), flick = tau > 0 ? Math.exp(-9 * tau) * Math.sin(tau * 24) * 0.012 : 0;
        const held = (0.125 + breathe) * lift * (1 + k * 0.004), down = seg(t, DROP + j * GAP + 0.04, DROP + j * GAP + 0.24);
        let bend = held * (1 - fall) + flick, a0 = 0;
        // the bridge: both halves arch as one, then pour flat from the bottom card up
        const arch = bridge * (1 - spring(t - 3.1 - j * 0.007, 11, 9)) * 0.62; a0 += arch; bend -= arch / CL;
        const push = seg(t, 2.42, 2.8), over = lerp(lerp(lerp(0, HELD, seg(t, DROP - 0.25, DROP + 0.1)), OV, push), CL, square), flat = lerp(-CL / 2, -CL, split);
        const outer = lerp(flat - 0.06 * split, over / 2 - CL, seg(t, DROP - 0.3, DROP + 0.05)), home = lerp(y0, CT * k, split), base = lerp(home, CT * j, square), y = base + Math.sin(Math.PI * split) * (left ? 0.75 : 0) + CT / 2 + 0.005;
        let x = left ? outer : -outer, z = Math.sin(j * 7.3) * 0.02 * (1 - square) + s * Math.sin(Math.PI * split) * 0.35, a = left ? 0 : Math.PI; a += s * 0.05 * split * (1 - square) + Math.sin(j * 3.1) * 0.006 * (1 - square);      // fully square before the fan starts, so no card pops
        rise.setXY(j, (CT * j - base) * down * split, Math.max(0.2, CL - over - 0.25));
        if (bloom > 0) {                                        // the squared deck opens into a full circle around its own centre
          const p = seg(t, 4.0 + j * 0.006, 5.14 + j * 0.006, inOut), phi = p * TAU * j / NC + 1.15 * p + iris * 1.3, rad = lerp(-CL / 2, 0.98, p) + iris * 15;
          const ang = phi, cx = Math.cos(ang) * rad, cz = -Math.sin(ang) * rad;
          if (p > 0) { if (left) { x = cx; z = cz; a = ang; } else { x = cx + Math.cos(ang) * CL; z = cz - Math.sin(ang) * CL; a = ang + Math.PI; } }
          const wave = Math.sin(Math.PI * p) * 0.5; a0 += wave * 0.55; bend -= wave * 1.1 / CL;
        }
        arc.setXY(j, a0, bend); deck.mesh.setMatrixAt(j, m.compose(V(x, y, z), yaw(a), one));
      }
      arc.needsUpdate = rise.needsUpdate = true; deck.mesh.instanceMatrix.needsUpdate = true;
      LOGO.forEach(([, lx, lz], i) => {
        const land = 5.15 + i * 0.1, f = clamp((t - land + 0.62) / 0.62), top = CT * NC + 0.05 + TH * (i + 0.5), hit = t - land; if (f <= 0) return chips.hide(i);
        const o = seg(t, 5.75 + i * 0.03, 6.6 + i * 0.03, inOut), y = lerp(13, top, f * f) + (hit > 0 ? Math.abs(Math.sin(hit * 17)) * Math.exp(-hit * 11) * 0.16 : 0);
        chips.set(i, V(lx * o, y, lz * o), turn((1 - f) * 0.35, (1 - f) * -3.2 + [0.5, -0.4, 0.7, -0.3][i] * (1 - o), (1 - f) * -0.25));
      }); chips.flush();
      const go = seg(t, 0, 4.4), k = seg(t, 3.3, 5.6, inOut); stage.shoot({ el: lerp(0.16, 0.42, go), az: lerp(-0.62, 0.12, go), d: lerp(17, 21, seg(t, 0.2, 2.2)), look: V(0, lerp(0.9, 0.8, go), 0), wide: 1.55 }, k, CT * NC + TH * 2.5);
    }, clear() { chips.show(false); deck.mesh.visible = deck.ghost.visible = false; } };
}

/* ================= 2. Chip weave ================= */
export function weave(stage) {
  const N = 20, HALF = N / 2, chips = stage.chips(Array.from({ length: N }, (_, j) => j >= N - 4 ? LOGO[j - N + 4][0] : LET[(j * 3 + (j >> 2)) % 4])), FLY = 0.8, SIDE = 2.75;
  const start = Array.from({ length: N }, (_, j) => { let t = 0.5; for (let i = 0; i < j; i++) t += lerp(0.15, 0.062, i / N); return t; }), last = start[N - 1] + FLY;
  return { duration: 6.5, still: 1.72,
    frame(t) {
      const spin = q => 2.6 * TAU / 4 * seg(q, last - 0.35, last + 2.3, inOut), twist = seg(t, last - 0.1, last + 0.95) * (1 - seg(t, last + 1.0, last + 2.2));
      let sway = 0; start.forEach((s, j) => { const h = t - s - FLY; if (h > 0) sway += (j % 2 ? -1 : 1) * Math.exp(-5 * h) * Math.sin(13 * h) * 0.05; });
      for (let j = 0; j < N; j++) {
        const s = j % 2 ? 1 : -1, k = HALF - 1 - (j >> 1), p = clamp((t - start[j]) / FLY), h = t - start[j] - FLY, a = V(s * SIDE, TH * (k + 0.5), 0), end = TH * (j + 0.5), e = p + 0.12 * Math.sin(TAU * p) / -TAU * 2, slack = Math.sin(j * 12.9) * 0.035;
        // thrown like real chips: steady across, a true arc up and down, one lazy somersault, left in front and right behind
        const peak = Math.max(a.y, end) + 1.25 - lerp(a.y, end, 0.5); let x = lerp(a.x, 0, e), z = -s * Math.sin(Math.PI * p) * 1.7 + slack * (1 - seg(t, last, last + 0.6)), y = lerp(a.y, end, p) + 4 * peak * p * (1 - p), ry = s * smooth(p) * 1.9 + Math.sin(j * 5.1) * 0.6 * (1 - p), flip = -s * TAU * smooth(clamp(p * 1.04));
        if (h > 0) { y += Math.abs(Math.sin(h * 19)) * Math.exp(-h * 14) * 0.07; const w = j / N; x += sway * w * w * 1.5 + slack * 0.6 * (1 - seg(t, last, last + 0.6)); }
        const lag = (N - 1 - j) * 0.022; ry += h > 0 ? 0 : 0; let turnY = lerp(ry, 0, 0) + spin(t - lag) + twist * (j - N / 2) * 0.17;
        if (h > 0) turnY += s * 0; let qy = turnY;
        if (j >= N - 4) { const i = j - N + 4, o = seg(t, 4.85 + i * 0.05, 6.0 + i * 0.05, inOut), q = near(qy); x = lerp(x, LOGO[i][1], o); z = lerp(z, LOGO[i][2], o); qy = lerp(qy, q, seg(t, 4.5, 6.05, inOut)); }
        chips.set(j, V(x, y, z), yaw(qy).multiply(turn(0, 0, flip)));
      } chips.flush();
      const go = seg(t, 0, 5), k = seg(t, 3.35, 5.75, inOut), rise = seg(t, 0.4, last); stage.shoot({ el: lerp(0.09, 0.3, go), az: lerp(-0.75, 0.85, seg(t, 0, 5.6)), d: lerp(12.5, 17, rise), look: V(0, lerp(1.35, 2.15, rise), 0), wide: 1.2 }, k, TH * (N - 1.5));
    }, clear() { chips.show(false); } };
}

/* ================= 3. The chip set ================= */
export function chipset(stage, { mark, word }) {
  const COLS = 4, ROW = 26, GX = 2.34, STEP = TH * 1.035, D = ROW * STEP + 0.7, W = COLS * GX + 0.5, SEAT = 1.32, HB = 1.5, HL = 0.95, order = 'SCPT', chips = stage.chips(Array.from({ length: COLS * ROW }, (_, i) => order[i / ROW | 0]));
  const lacquer = new T.MeshPhysicalMaterial({ color: '#0b0408', roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.06, envMap: stage.scene.environment, envMapIntensity: 0.16, specularIntensity: 0.4 }), gold = new T.MeshStandardMaterial({ color: '#e8bd62', metalness: 1, roughness: 0.2 }), velvet = new T.MeshPhysicalMaterial({ color: '#3a0d2a', roughness: 0.95, sheen: 1, sheenRoughness: 0.4, sheenColor: new T.Color('#b04a78'), envMapIntensity: 0.5 });
  const rr = (w, d, r) => { const s = new T.Shape(), x = w / 2, y = d / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5); return s; };
  const slab = (w, d, h, r, mat, hole, bevel = 0) => { const s = rr(w, d, r); if (hole) s.holes.push(rr(w - hole, d - hole, Math.max(0.05, r - hole / 2))); const g = new T.ExtrudeGeometry(s, { depth: h - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 5, curveSegments: 14 }).rotateX(-Math.PI / 2).translate(0, bevel, 0), m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m; };
  const box = new T.Group(), lid = new T.Group(), OW = W + 0.6, OD = D + 0.6; stage.scene.add(box);
  const add = (g, m, x = 0, y = 0, z = 0) => { m.position.set(x, y, z); g.add(m); return m; };
  add(box, slab(OW, OD, HB, 0.32, lacquer, 0.56, 0.05)); add(box, slab(W + 0.1, D + 0.1, 0.12, 0.1, velvet), 0, SEAT - 0.16); add(box, slab(OW + 0.02, OD + 0.02, 0.05, 0.33, gold, 0.1), 0, HB - 0.06);
  for (let c = 1; c < COLS; c++) add(box, slab(0.1, D, 0.16, 0.04, velvet), (c - COLS / 2) * GX, SEAT - 0.06);
  lid.position.set(0, HB, -OD / 2); box.add(lid);
  add(lid, slab(OW, OD, HL, 0.32, lacquer, 0.56, 0.05), 0, 0, OD / 2); add(lid, slab(OW, OD, 0.16, 0.32, lacquer, 0, 0.05), 0, HL - 0.12, OD / 2); add(lid, slab(W + 0.1, D + 0.1, 0.06, 0.1, velvet), 0, HL - 0.2, OD / 2); add(lid, slab(OW + 0.02, OD + 0.02, 0.05, 0.33, gold, 0.1), 0, 0.01, OD / 2);
  const foil = (img, w, h, px) => { const c = stage.canvasOf(px, Math.round(px * h / w)); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return stage.tex(c, 1); };
  const badge = new T.Mesh(new T.PlaneGeometry(2.6, 2.8), new T.MeshStandardMaterial({ map: foil(mark, 384, 414, 768), transparent: true, metalness: 0.6, roughness: 0.3 })); badge.rotation.x = -Math.PI / 2; add(lid, badge, 0, HL + 0.045, OD / 2);
  const wm = new T.Mesh(new T.PlaneGeometry(6.4, 6.4 * 122 / 706), new T.MeshStandardMaterial({ color: '#f0c970', alphaMap: null, map: foil(word, 706, 122, 1412), transparent: true, metalness: 0.85, roughness: 0.32 })); wm.rotation.x = Math.PI / 2; add(lid, wm, 0, HL - 0.21, OD / 2);
  const clasp = slab(0.9, 0.12, 0.62, 0.05, gold, 0, 0.02); add(lid, clasp, 0, -0.34, OD + 0.05); const hold = new T.Mesh(new T.PlaneGeometry(90, 90).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#170812', transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); hold.position.y = 5.5; hold.renderOrder = 5; stage.scene.add(hold);
  const glow = new T.PointLight('#ffcf8a', 0, 16, 1.6); glow.position.set(0, 3.2, 1); stage.scene.add(glow);
  const pick = 15, HIGH = 6.4;
  return { duration: 6.8, still: 2.72,
    frame(t) {
      const open = spring(t - 0.75, 3.1, 3.4) * seg(t, 0.7, 1.15); lid.rotation.x = -open * 1.93 - seg(t, 3.9, 5.0) * 0.8;      // it eases right back, clear of the final overhead shot
      clasp.rotation.x = -seg(t, 0.35, 0.75, inOut) * 1.0;
      glow.intensity = 60 * seg(t, 0.8, 1.7) * (1 - seg(t, 4, 5.2));
      for (let c = 0; c < COLS; c++) for (let r = 0; r < ROW; r++) {
        const i = c * ROW + r, x0 = (c - (COLS - 1) / 2) * GX, z0 = (r - (ROW - 1) / 2) * STEP, slot = LOGO.findIndex(l => l[0] === order[c]);
        // a ripple runs through the rows from the front corner to the back, the way a thumb runs along a rack
        const far = ((ROW - 1 - r) * 0.034 + c * 0.17), w = t - 1.65 - far, lift = w > 0 && w < 0.62 ? Math.sin(Math.PI * w / 0.62) ** 2 * 0.62 : 0, lean = w > 0 && w < 0.62 ? Math.sin(TAU * w / 0.62) * 0.16 : 0;
        if (r !== pick) { const gone = seg(t, 3.1 + c * 0.1, 3.7 + c * 0.1) * STEP * 0.5 * (r < pick ? 1 : -1); chips.set(i, V(x0, SEAT + lift, z0 + gone), turn(Math.PI / 2 + lean, 0, 0)); continue; }
        // one chip from each row floats out, rolls to face up and drifts into the mark
        const T0 = 2.5 + c * 0.12, up = seg(t, T0, T0 + 1.9), face = seg(t, T0 + 0.72, T0 + 2.2, inOut), over = seg(t, T0 + 0.85, 5.05 + c * 0.06, inOut), out = seg(t, 5.3 + slot * 0.05, 6.25 + slot * 0.05, inOut), [, lx, lz] = LOGO[slot], yy = HIGH + TH * (slot + 0.5), bob = Math.sin((t - T0) * 2.4) * 0.12 * up * (1 - over);
        const roll = turn(lerp(Math.PI / 2, TAU, face), 0, 0); const spin = yaw(Math.sin(Math.PI * face) * (c % 2 ? 0.9 : -0.9));
        chips.set(i, V(lerp(x0, 0, over) + lx * out, lerp(SEAT, yy, up) + bob + lift * (1 - up), lerp(z0, 0, over) + lz * out), spin.multiply(roll));
      } chips.flush(); chips.reflect(false);
      const go = seg(t, 0, 4.6), k = seg(t, 3.3, 5.5, inOut); hold.material.opacity = seg(k, 0.72, 0.985);
      stage.shoot({ el: lerp(0.3, 0.62, seg(t, 0.4, 3.4)), az: lerp(-0.6, 0.16, go), d: lerp(27, 23.5, seg(t, 0, 3)), look: V(0, lerp(1.3, 2.7, go), lerp(0.2, -0.3, go)), wide: 1.35 }, k, HIGH + TH * 2.5);
    }, clear() { chips.show(false); box.visible = false; } };
}

/* ================= 4. Spin and settle ================= */
export function spin(stage) {
  // A spinning coin, solved rather than keyframed: as it leans over, the wobble quickens until it lies flat.
  const chips = stage.chips(LOGO.map(l => l[0])), HZ = 480, END = 6.9, FALL = [3.05, 3.4, 3.75, 4.1], runs = LOGO.map((_, i) => {
    const flatAt = FALL[i] + 0.35, lean0 = 1.5, tipAt = 1.35 + i * 0.22, a = [], psi = [], chi = []; let p = i * 1.7, c = 0;
    for (let n = 0; n <= END * HZ; n++) { const t = n / HZ, u = clamp((flatAt - t) / (flatAt - tipAt)), al = t < tipAt ? lean0 : Math.max(0, lean0 * Math.pow(u, 0.72)), w = t > flatAt ? 0 : t < tipAt ? lerp(17, 11.5, t / tipAt) : Math.min(30, 11.5 / Math.pow(Math.max(0.05, Math.sin(al)), 0.5));
      p += w / HZ; c -= w * Math.cos(al) / HZ; a.push(al); psi.push(p); chi.push(c); }
    return { a, psi, chi, flatAt, rest: p + c };
  });
  const from = [[4.6, 1.2], [1.4, -4.4], [-4.8, -0.6], [-1.2, 4.2]], seat = [[2.15, -0.35], [0.35, -2.2], [-2.15, 0.3], [-0.3, 2.2]];
  return { duration: 6.9, still: 0.95,
    frame(t) {
      LOGO.forEach(([, lx, lz], i) => {
        const r = runs[i], n = Math.min(r.a.length - 1, Math.max(0, t) * HZ), n0 = Math.floor(n), n1 = Math.min(r.a.length - 1, n0 + 1), f = n - n0, al = lerp(r.a[n0], r.a[n1], f), psi = lerp(r.psi[n0], r.psi[n1], f), chi = lerp(r.chi[n0], r.chi[n1], f);
        const go = 1 - Math.pow(1 - clamp(t / (r.flatAt - 0.1)), 2.4), ang = (1 - go) * 1.5, bx = lerp(from[i][0], seat[i][0], go), bz = lerp(from[i][1], seat[i][1], go), c = Math.cos(ang), s = Math.sin(ang);
        let x = bx * c - bz * s, z = bx * s + bz * c, y = R * Math.sin(al) + TH / 2 * Math.cos(al), q = yaw(psi).multiply(turn(0, 0, al)).multiply(yaw(chi));
        const o = seg(t, 4.3 + i * 0.12, 5.2 + i * 0.12, inOut), hop = seg(t, 4.2 + i * 0.12, 4.75 + i * 0.12), out = seg(t, 5.65 + i * 0.04, 6.55 + i * 0.04, inOut);   // each glides over the last into one stack, then the stack opens
        x = lerp(x, 0, o) + lx * out; z = lerp(z, 0, o) + lz * out; y += TH * i * hop; if (o > 0) q = yaw(lerp(r.rest, near(r.rest), o));
        chips.set(i, V(x, y, z), q);
      }); chips.flush();
      const go = seg(t, 0, 4.6), k = seg(t, 2.7, 5.4, inOut); stage.shoot({ el: lerp(0.1, 0.26, go), az: lerp(-0.5, 0.35, seg(t, 0, 5)), d: lerp(13.5, 17, seg(t, 0, 3)), look: V(0, lerp(1.15, 0.9, go), 0), wide: 1.6 }, k, TH * 2.5);
    }, clear() { chips.show(false); } };
}
