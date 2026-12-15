// Drinks latinos em 3D, modelados a partir das fichas 360 do projeto (6 vistas cada):
// Michelada, Paloma, coquetel de limão com gengibre ("caipirinha") e Limonada suíça.
// Medidas tiradas da vista frontal de cada ficha; cores amostradas das fotos.
// Camadas transparentes em ordem fixa: vidro de trás → líquido de trás → peças submersas → líquido da frente → guarnição → vidro da frente.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export type DrinkId = 'michelada' | 'paloma' | 'caipirinha' | 'limonada';
type V2 = [number, number];

// ---------- utilidades ----------
const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
function canvasTex(w: number, h: number, draw: (x: CanvasRenderingContext2D) => void, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// alfa cresce na borda (Fresnel): vidro e gelo aparecem pelas bordas, como na foto
function fresnel<T extends THREE.Material>(m: T, power: number, gain: number): T {
  m.onBeforeCompile = sh => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>',
      `float frN = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), ${power.toFixed(2)});
       diffuseColor.a = clamp(diffuseColor.a + frN * ${gain.toFixed(2)}, 0.0, 1.0);
       #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `fr${power}_${gain}`; return m;
}
const lathe = (p: V2[], seg = 72) => new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(Math.max(r, 0), y)), seg);

// ---------- copo ----------
type GlassSpec = { H: number; rTop: number; rBot: number; base: number; wall: number; liquid: number };
const rAt = (g: GlassSpec, y: number) => g.rBot + (g.rTop - g.rBot) * (y / g.H);
function glassProfile(g: GlassSpec): V2[] {
  const { H, rTop, rBot, base, wall: t } = g; const p: V2[] = [];
  p.push([0, 0], [rBot - 0.03, 0], [rBot - 0.008, 0.003], [rBot, 0.016]);
  for (let i = 1; i <= 12; i++) { const y = 0.016 + (H - 0.02) * (i / 12); p.push([rAt(g, y), y]); }
  p.push([rTop - 0.002, H - 0.001], [rTop - t / 2, H], [rTop - t + 0.002, H - 0.001]);
  for (let i = 12; i >= 0; i--) { const y = base + 0.02 + (H - 0.006 - base - 0.02) * (i / 12); p.push([rAt(g, y) - t, y]); }
  p.push([rAt(g, base) - t - 0.012, base + 0.002], [0, base]);
  return p;
}
function glassMat(side: THREE.Side) {
  return fresnel(new THREE.MeshPhysicalMaterial({ color: '#f4f8f8', roughness: 0.04, metalness: 0, transparent: true, opacity: side === THREE.BackSide ? 0.05 : 0.07,
    envMapIntensity: 2.2, clearcoat: 1, clearcoatRoughness: 0.03, specularIntensity: 1, side, depthWrite: false }), 2.6, side === THREE.BackSide ? 0.35 : 0.75);
}
// fundo grosso de vidro: núcleo claro com a cor do líquido no topo (reflexo do drink, como na foto)
function baseCore(g: GlassSpec, tint: string) {
  const tex = canvasTex(8, 128, x => { const gr = x.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, tint); gr.addColorStop(0.18, tint); gr.addColorStop(0.32, '#eef3f3'); gr.addColorStop(0.9, '#d7dede'); gr.addColorStop(1, '#ffffff'); x.fillStyle = gr; x.fillRect(0, 0, 8, 128); });
  const geo = new THREE.CylinderGeometry(rAt(g, g.base) - 0.004, g.rBot - 0.006, g.base - 0.012, 72, 1);
  const m = new THREE.Mesh(geo, fresnel(new THREE.MeshStandardMaterial({ map: tex, transparent: true, opacity: 0.22, roughness: 0.05, envMapIntensity: 1.8, depthWrite: false }), 2, 0.55));
  m.position.y = (g.base - 0.012) / 2 + 0.008; m.renderOrder = 4; return m;
}
// gotas de condensação: casca levemente maior que o vidro
function dropletsTex(density: number) {
  return canvasTex(1024, 512, x => {
    for (let i = 0; i < density; i++) {
      const cx = rnd() * 1024, cy = rnd() * 512, r = 1.6 + rnd() ** 4 * 7, ry = r * (1 + rnd() * 0.5);
      const g = x.createRadialGradient(cx - r * 0.3, cy - ry * 0.35, 0, cx, cy, r * 1.15);
      g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.25, 'rgba(255,255,255,.35)'); g.addColorStop(0.7, 'rgba(255,255,255,.05)'); g.addColorStop(0.9, 'rgba(40,40,40,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g; x.beginPath(); x.ellipse(cx, cy, r * 1.15, ry * 1.15, 0, 0, 7); x.fill();
    }
  });
}
function droplets(g: GlassSpec, density: number, y0: number, y1: number) {
  const prof: V2[] = []; for (let i = 0; i <= 10; i++) { const y = y0 + (y1 - y0) * i / 10; prof.push([rAt(g, y) + 0.0015, y]); }
  const m = new THREE.Mesh(lathe(prof), new THREE.MeshBasicMaterial({ map: dropletsTex(density), transparent: true, depthWrite: false, opacity: 0.5 }));
  (m.material as THREE.MeshBasicMaterial).map!.wrapS = THREE.RepeatWrapping; (m.material as THREE.MeshBasicMaterial).map!.repeat.set(2, 1);
  m.renderOrder = 6; return m;
}

// ---------- líquido ----------
function liquid(g: GlassSpec, c: { top: string; mid: string; bot: string; surf: string }, opFront: number, opBack: number, specks = false) {
  const grp = new THREE.Group(); const L = g.liquid, b = g.base + 0.003; const prof: V2[] = [[0, b], [rAt(g, b) - g.wall - 0.016, b], [rAt(g, b) - g.wall - 0.004, b + 0.012]];
  for (let i = 1; i <= 10; i++) { const y = b + 0.012 + (L - b - 0.012) * i / 10; prof.push([rAt(g, y) - g.wall - 0.003, y]); }
  const geo = lathe(prof); const pos = geo.attributes.position; const col = new Float32Array(pos.count * 3);
  const ct = new THREE.Color(c.top), cm = new THREE.Color(c.mid), cb = new THREE.Color(c.bot), tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) { const k = (pos.getY(i) - b) / (L - b); k > 0.5 ? tmp.lerpColors(cm, ct, (k - 0.5) * 2) : tmp.lerpColors(cb, cm, k * 2); col.set([tmp.r, tmp.g, tmp.b], i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const map = specks ? canvasTex(512, 512, x => { x.fillStyle = '#fff'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 260; i++) { x.fillStyle = rnd() < 0.7 ? '#8fb73a' : '#b9d46a'; x.save(); x.translate(rnd() * 512, rnd() * 512); x.rotate(rnd() * 3); x.fillRect(0, 0, 2 + rnd() * 7, 1.5 + rnd() * 1.5); x.restore(); } }) : null;
  if (map) { map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(3, 2); }
  const mk = (side: THREE.Side, op: number, order: number) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, map, side, transparent: true, opacity: op, roughness: 0.12, envMapIntensity: 0.7, emissive: new THREE.Color(c.mid), emissiveIntensity: 0.32, depthWrite: side === THREE.FrontSide })); m.renderOrder = order; return m; };
  grp.add(mk(THREE.BackSide, opBack, 1), mk(THREE.FrontSide, opFront, 3));
  const surf = new THREE.Mesh(new THREE.CircleGeometry(rAt(g, L) - g.wall - 0.003, 72), new THREE.MeshStandardMaterial({ color: c.surf, map, transparent: true, opacity: Math.min(1, opFront + 0.15), roughness: 0.05, envMapIntensity: 1.2, depthWrite: false }));
  surf.rotation.x = -Math.PI / 2; surf.position.y = L; surf.renderOrder = 3; grp.add(surf);
  return grp;
}

// ---------- gelo ----------
const iceTex = canvasTex(256, 256, x => {
  x.fillStyle = 'rgba(255,255,255,0.12)'; x.fillRect(0, 0, 256, 256);
  const g = x.createRadialGradient(128, 128, 10, 128, 128, 110); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(0.5, 'rgba(255,255,255,.25)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 1.2; for (let i = 0; i < 6; i++) { x.beginPath(); let px = 128 + (rnd() - .5) * 120, py = 128 + (rnd() - .5) * 120; x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += (rnd() - .5) * 50; py += (rnd() - .5) * 50; x.lineTo(px, py); } x.stroke(); }
  for (let i = 0; i < 30; i++) { x.fillStyle = 'rgba(255,255,255,.8)'; x.beginPath(); x.arc(rnd() * 256, rnd() * 256, rnd() * 2.5, 0, 7); x.fill(); }
});
function iceCube(s: number, tint: string, order: number) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(s, s * (0.9 + rnd() * 0.15), s * (0.92 + rnd() * 0.1), 3, s * 0.16),
    fresnel(new THREE.MeshStandardMaterial({ color: tint, map: iceTex, transparent: true, opacity: 0.3, roughness: 0.08, envMapIntensity: 2.4, depthWrite: false }), 1.8, 0.75));
  m.renderOrder = order; m.rotation.set(rnd() * 0.9, rnd() * 3, rnd() * 0.9); return m;
}

// ---------- frutas ----------
// a textura de cada fruta é desenhada uma vez e reaproveitada por todas as fatias
const citrusCache = new Map<object, THREE.Texture>();
function citrusTex(o: { rind: string; rind2: string; pith: string; flesh: string; flesh2: string; segs: number }) {
  let t = citrusCache.get(o); if (!t) citrusCache.set(o, t = citrusTexRaw(o)); return t;
}
function citrusTexRaw(o: { rind: string; rind2: string; pith: string; flesh: string; flesh2: string; segs: number }) {
  return canvasTex(512, 512, x => {
    const C = 256; x.fillStyle = o.rind; x.beginPath(); x.arc(C, C, 255, 0, 7); x.fill();
    x.fillStyle = o.rind2; x.beginPath(); x.arc(C, C, 246, 0, 7); x.fill();
    x.fillStyle = o.pith; x.beginPath(); x.arc(C, C, 236, 0, 7); x.fill();
    for (let i = 0; i < o.segs; i++) {
      const a0 = (i / o.segs) * Math.PI * 2 + 0.035, a1 = ((i + 1) / o.segs) * Math.PI * 2 - 0.035;
      const g = x.createRadialGradient(C, C, 20, C, C, 222); g.addColorStop(0, o.flesh2); g.addColorStop(0.6, o.flesh); g.addColorStop(1, o.flesh2);
      x.fillStyle = g; x.beginPath(); x.moveTo(C + Math.cos((a0 + a1) / 2) * 22, C + Math.sin((a0 + a1) / 2) * 22); x.arc(C, C, 222, a0, a1); x.closePath(); x.fill();
      for (let k = 0; k < 70; k++) { const a = a0 + rnd() * (a1 - a0), r = 30 + rnd() * 185; x.fillStyle = `rgba(255,255,255,${0.08 + rnd() * 0.22})`; x.beginPath(); x.ellipse(C + Math.cos(a) * r, C + Math.sin(a) * r, 2 + rnd() * 3, 6 + rnd() * 8, a, 0, 7); x.fill(); }
    }
    x.fillStyle = o.pith; x.beginPath(); x.arc(C, C, 18, 0, 7); x.fill();
  });
}
const LIME = { rind: '#3f7d14', rind2: '#5c9a22', pith: '#eef3cf', flesh: '#b9d65c', flesh2: '#d6e88c', segs: 10 };
const GRAPEFRUIT = { rind: '#e8782a', rind2: '#f39a45', pith: '#fbe1c9', flesh: '#e4553c', flesh2: '#f08a6f', segs: 12 };
// fatia de fruta (disco inteiro ou meia-lua), com casca na borda
function citrusSlice(o: typeof LIME, R: number, thick: number, half: boolean) {
  const shape = new THREE.Shape(); if (half) { shape.absarc(0, 0, R, 0, Math.PI, false); shape.lineTo(R, 0); } else shape.absarc(0, 0, R, 0, Math.PI * 2, false);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: true, bevelThickness: thick * 0.25, bevelSize: R * 0.03, bevelSegments: 3, curveSegments: 48 });
  geo.translate(0, 0, -thick / 2);
  const uv = geo.attributes.uv as THREE.BufferAttribute, p = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + p.getX(i) / (2 * R), 0.5 + p.getY(i) / (2 * R));
  const face = new THREE.MeshStandardMaterial({ map: citrusTex(o), roughness: 0.3 });
  const rind = new THREE.MeshStandardMaterial({ color: half ? o.rind : o.rind, roughness: 0.55 });
  return new THREE.Mesh(geo, [face, rind]);
}
function lime_wedge(R: number) { // gomo: um quarto do limão, com casca curva
  const g = new THREE.Group(); const geo = new THREE.SphereGeometry(R, 32, 16, 0, Math.PI / 2, 0, Math.PI); geo.scale(1, 1.25, 1);
  g.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: LIME.rind2, roughness: 0.5, side: THREE.DoubleSide })));
  const flesh = new THREE.MeshStandardMaterial({ map: citrusTex(LIME), roughness: 0.3, side: THREE.DoubleSide });
  const half = (rot: number) => { const s = new THREE.Shape(); s.absellipse(0, 0, R, R * 1.25, -Math.PI / 2, Math.PI / 2, false); const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 32), flesh); m.rotation.y = rot; return m; };
  g.add(half(0)); g.add(half(-Math.PI / 2)); return g;
}
function ginger(R: number) {
  const tex = canvasTex(256, 256, x => { x.fillStyle = '#b98a52'; x.beginPath(); x.ellipse(128, 128, 126, 110, 0, 0, 7); x.fill(); const g = x.createRadialGradient(128, 128, 10, 128, 128, 110); g.addColorStop(0, '#f6e7b0'); g.addColorStop(0.7, '#efd894'); g.addColorStop(1, '#d9b870'); x.fillStyle = g; x.beginPath(); x.ellipse(128, 128, 114, 98, 0, 0, 7); x.fill(); x.strokeStyle = 'rgba(190,150,80,.35)'; for (let i = 0; i < 40; i++) { const a = rnd() * 7; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 85); x.stroke(); } });
  const s = new THREE.Shape(); const n = 14; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2, r = R * (0.82 + 0.25 * Math.sin(a * 3 + 1) * rnd()); const px = Math.cos(a) * r * 1.15, py = Math.sin(a) * r; i ? s.lineTo(px, py) : s.moveTo(px, py); }
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.016, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 }); geo.translate(0, 0, -0.008);
  const uv = geo.attributes.uv as THREE.BufferAttribute, p = geo.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + p.getX(i) / (2.6 * R), 0.5 + p.getY(i) / (2.3 * R));
  return new THREE.Mesh(geo, [new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }), new THREE.MeshStandardMaterial({ color: '#a97c48', roughness: 0.8 })]);
}
function rosemary(len: number) {
  const g = new THREE.Group(); const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.01, len * 0.5, 0.005), new THREE.Vector3(-0.005, len, 0)]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.005, 6), new THREE.MeshStandardMaterial({ color: '#5b5a33', roughness: 0.8 })));
  const n = 110; const needle = new THREE.CapsuleGeometry(0.005, 0.055, 2, 5); needle.translate(0, 0.027, 0);
  const im = new THREE.InstancedMesh(needle, new THREE.MeshStandardMaterial({ color: '#41612f', roughness: 0.55 }), n); const o = new THREE.Object3D(); const c = new THREE.Color();
  for (let i = 0; i < n; i++) { const t = 0.25 + 0.75 * (i / n); o.position.copy(curve.getPoint(t)); const a = i * 2.4; o.rotation.set(Math.cos(a) * 0.95, a, Math.sin(a) * 0.95 * (0.6 + 0.4 * t)); o.scale.setScalar(0.65 + 0.45 * (1 - Math.abs(t - 0.6))); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.set(i % 3 ? '#5a7f40' : '#6f9550')); }
  g.add(im); return g;
}
function straw(len: number) {
  const tex = canvasTex(64, 256, x => { x.fillStyle = '#f7f9f3'; x.fillRect(0, 0, 64, 256); x.fillStyle = '#4fa63a'; for (let i = -2; i < 12; i++) { x.beginPath(); x.moveTo(0, i * 32); x.lineTo(64, i * 32 - 30); x.lineTo(64, i * 32 - 14); x.lineTo(0, i * 32 + 16); x.fill(); } });
  tex.wrapT = tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(1, len / 0.14);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, len, 32, 1, true), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6, side: THREE.DoubleSide })); return m;
}
// crosta de sal com pimenta (tajín) na borda da Michelada
function chiliRim(g: GlassSpec, band: number) {
  const tex = canvasTex(1024, 128, x => { x.fillStyle = '#b84a1c'; x.fillRect(0, 0, 1024, 128); const cols = ['#c9541e', '#9e3412', '#e07a3c', '#7a2a0e', '#f1e2cf', '#d8653a', '#f7efe3']; for (let i = 0; i < 9000; i++) { x.fillStyle = cols[(rnd() * cols.length) | 0]; const s = 1 + rnd() * 3.2; x.fillRect(rnd() * 1024, rnd() * 128, s, s); } const gr = x.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.85, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.25)'); x.fillStyle = gr; x.fillRect(0, 0, 1024, 128); });
  tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(3, 1);
  const bump = tex.clone(); bump.colorSpace = THREE.NoColorSpace;
  const prof: V2[] = []; const y0 = g.H - band, k = 0.013;
  for (let i = 0; i <= 8; i++) { const y = y0 + band * i / 8; prof.push([rAt(g, y) + k * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, (i + 1) / 8))), y]); }
  prof.push([g.rTop + k * 0.6, g.H + 0.009], [g.rTop - g.wall / 2, g.H + 0.014], [g.rTop - g.wall - k * 0.5, g.H + 0.006], [g.rTop - g.wall - k * 0.6, g.H - 0.03]);
  const geo = lathe(prof, 160); const p = geo.attributes.position; const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const r = Math.hypot(v.x, v.z); const s = 1 + (rnd() - 0.5) * 0.006 / r; p.setXYZ(i, v.x * s, v.y + (rnd() - 0.5) * 0.003, v.z * s); }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, bumpMap: bump, bumpScale: 1.2, roughness: 0.95 }));
}

// garnish encaixado na borda: plano do disco contém a direção radial (como na ficha)
function onRim(obj: THREE.Object3D, g: GlassSpec, azimuth: number, dy: number, roll = 0, out = 0) {
  const pivot = new THREE.Group(); pivot.rotation.y = azimuth; obj.position.set(g.rTop + out, g.H + dy, 0); obj.rotation.z = roll; pivot.add(obj); return pivot;
}

function build(g: GlassSpec, tint: string) {
  const grp = new THREE.Group(); const geo = lathe(glassProfile(g), 96);
  const back = new THREE.Mesh(geo, glassMat(THREE.BackSide)); back.renderOrder = 0;
  const front = new THREE.Mesh(geo, glassMat(THREE.FrontSide)); front.renderOrder = 5;
  grp.add(back, front, baseCore(g, tint)); return grp;
}

export function createDrink(id: DrinkId): THREE.Group {
  const root = new THREE.Group(); root.name = id; const d = new THREE.Group(); root.add(d);
  let top = 1;
  if (id === 'michelada') { // copo long drink cônico, fundo grosso, cerveja âmbar, crosta de tajín, gomo de limão
    const g: GlassSpec = { H: 1.0, rTop: 0.223, rBot: 0.195, base: 0.12, wall: 0.011, liquid: 0.845 };
    d.add(build(g, '#c0561e'));
    d.add(liquid(g, { top: '#c4501a', mid: '#b4440f', bot: '#9a370a', surf: '#b04c18' }, 0.66, 0.85));
    [0.66, 0.76].forEach((y, i) => { const c = iceCube(0.15, '#f3d9c4', 2); c.position.set((i - 0.5) * 0.06, y, (i - 0.5) * 0.04); d.add(c); });
    d.add(droplets(g, 1300, g.base + 0.02, g.H - 0.1));
    d.add(chiliRim(g, 0.085));
    const lime = citrusSlice(LIME, 0.165, 0.05, true); d.add(onRim(lime, g, 0.35, 0.0, -0.45, -0.01)); lime.renderOrder = 4;
    top = 1.16;
  }
  if (id === 'paloma') { // long drink reto, líquido rosado, gelo cristalino, rodela de toranja + alecrim
    const g: GlassSpec = { H: 1.0, rTop: 0.217, rBot: 0.205, base: 0.13, wall: 0.01, liquid: 0.95 };
    d.add(build(g, '#e9a38a'));
    d.add(liquid(g, { top: '#f2b39a', mid: '#e9a080', bot: '#dc8a6c', surf: '#f6c2ad' }, 0.5, 0.78));
    const cubes: [number, number, number][] = [[0.04, 0.84, 0.03], [-0.05, 0.69, -0.02], [0.05, 0.54, 0.02], [-0.03, 0.4, 0.04], [0.02, 0.26, -0.03]];
    cubes.forEach(([x, y, z]) => { const c = iceCube(0.165, '#fff1ea', 2); c.position.set(x, y, z); d.add(c); });
    d.add(droplets(g, 700, g.base + 0.02, g.H - 0.03));
    const gf = citrusSlice(GRAPEFRUIT, 0.2, 0.035, false); gf.renderOrder = 4; d.add(onRim(gf, g, 0.25, -0.05, 0, -0.03));
    const ro = rosemary(0.5); ro.position.set(-0.06, 0.62, 0.05); ro.rotation.set(0.05, 0.4, 0.22); d.add(ro);
    top = 1.22;
  }
  if (id === 'caipirinha') { // copo baixo, líquido dourado, gomos de limão e fatias de gengibre submersos, gelo no topo
    const g: GlassSpec = { H: 0.66, rTop: 0.29, rBot: 0.275, base: 0.11, wall: 0.011, liquid: 0.54 };
    d.add(build(g, '#c9b862'));
    d.add(liquid(g, { top: '#d8c56e', mid: '#cbb658', bot: '#b9a448', surf: '#e6d690' }, 0.4, 0.7));
    const pieces: [THREE.Object3D, number, number, number, number, number][] = [
      [citrusSlice(LIME, 0.095, 0.05, true), 0.09, 0.22, 0.12, 0.3, 0.2], [citrusSlice(LIME, 0.095, 0.05, true), -0.11, 0.2, 0.1, -0.2, -0.5], [citrusSlice(LIME, 0.09, 0.05, true), 0.06, 0.3, -0.13, 0.4, 2.8], [citrusSlice(LIME, 0.09, 0.05, true), -0.12, 0.33, -0.08, 0.1, 2.2], [citrusSlice(LIME, 0.085, 0.05, true), 0.17, 0.36, 0.0, 0.2, 1.5],
      [ginger(0.085), 0.02, 0.31, 0.17, 0.15, 0.1], [ginger(0.08), -0.19, 0.3, 0.02, 0.3, 1.7], [ginger(0.08), 0.18, 0.28, -0.08, 0.2, 2.0]];
    pieces.forEach(([o, x, y, z, rx, ry]) => { o.position.set(x, y, z); o.rotation.set(rx, ry, 0.3); d.add(o); });
    const ice: [number, number, number][] = [[0.11, 0.53, 0.08], [-0.1, 0.52, 0.1], [0.02, 0.55, -0.12], [-0.12, 0.49, -0.08], [0.13, 0.48, -0.1], [0.0, 0.6, 0.02]];
    ice.forEach(([x, y, z]) => { const c = iceCube(0.13, '#fbf6dc', y > 0.54 ? 4 : 2); c.position.set(x, y, z); d.add(c); });
    d.add(droplets(g, 600, g.base + 0.02, g.H - 0.03));
    const w = citrusSlice(LIME, 0.15, 0.045, true); w.renderOrder = 4; d.add(onRim(w, g, 0.3, 0.02, -0.75, -0.02));
    top = 0.82; root.scale.setScalar(1.3);
  }
  if (id === 'limonada') { // long drink cônico, limonada cremosa com raspas, gelo, rodela de limão e canudo listrado
    const g: GlassSpec = { H: 1.0, rTop: 0.26, rBot: 0.212, base: 0.11, wall: 0.011, liquid: 0.89 };
    d.add(build(g, '#dfe2c3'));
    d.add(liquid(g, { top: '#f2f3e4', mid: '#eaedd6', bot: '#e0e4c6', surf: '#f4f5e8' }, 0.9, 0.95, true));
    [[0.06, 0.86, 0.05], [-0.08, 0.85, -0.04], [0.03, 0.87, -0.1]].forEach(([x, y, z]) => { const c = iceCube(0.15, '#ffffff', 4); c.position.set(x, y, z); d.add(c); });
    d.add(droplets(g, 500, g.base + 0.02, g.H - 0.04));
    const l = citrusSlice(LIME, 0.17, 0.035, false); l.renderOrder = 4; d.add(onRim(l, g, Math.PI - 0.25, -0.02, 0, -0.03));
    const s = straw(1.0); s.position.set(0.08, 0.66, 0.03); s.rotation.z = -0.17; d.add(s);
    top = 1.22;
  }
  d.position.y = -top / 2; return root;
}
