// Palco WebGL do bloco principal: 4 telas, saco 3D fixo, troca ACENDE/BRASA com wipe líquido,
// distorção de ar quente em volta do saco e saco entrando na churrasqueira na 4ª tela.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createSacoModel, SacoRuntime } from './three/saco';

export const C = { stage: '#121110', laranja: '#F85E00', ink: '#eeede8', cinza: '#8A8580', label: '#9a948c', divider: '#3a3835' };
export const STATES = {
  A: { word: 'ACENDE', bg: C.stage, wordC: C.laranja, copyC: C.ink, l1: 'O carvão que já vem com acendedor.', l2: 'Acendeu o pavio, o fogo faz o resto.', brasa: 0 },
  B: { word: 'BRASA', bg: C.laranja, wordC: C.stage, copyC: C.stage, l1: '30 minutos de brasa na medida certa.', l2: 'Sem álcool, sem jornal, sem sujeira.', brasa: 1 },
};
export type StateKey = keyof typeof STATES;

const sm = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export type Frame = { mobile: boolean; S: number; OX: number; OY: number; vw: number; vh: number; dpr: number };
export function frame(): Frame {
  const vw = innerWidth, vh = innerHeight; const mobile = vw < 820 || vw / vh < 0.9;
  const fw = mobile ? 390 : 1440, fh = mobile ? 844 : 900;
  let S = Math.min(vw / fw, vh / fh); if (mobile && vw >= 700) S = Math.min(S, 1.21 * Math.min(vw / 768, vh / 1024) * (768 / 390) / 1.6);
  return { mobile, S, OX: (vw - fw * S) / 2, OY: (vh - fh * S) / 2, vw, vh, dpr: Math.min(devicePixelRatio || 1, 2) };
}

let capRatio = 0.735, capTopRatio = 0.12;
export function measureAnton() {
  const c = document.createElement('canvas').getContext('2d')!; c.font = '100px Anton';
  const m = c.measureText('H'); capRatio = m.actualBoundingBoxAscent / 100;
  capTopRatio = (m.fontBoundingBoxAscent - m.actualBoundingBoxAscent) / 100;
  return { capRatio, capTopRatio };
}

// ---------- desenho das camadas em canvas ----------
type Ctx = CanvasRenderingContext2D;
function mk(f: Frame) { const c = document.createElement('canvas'); c.width = Math.round(f.vw * f.dpr); c.height = Math.round(f.vh * f.dpr); const x = c.getContext('2d')!; x.scale(f.dpr, f.dpr); return { c, x }; }
const P = (f: Frame, x: number, y: number) => [f.OX + x * f.S, f.OY + y * f.S] as const;
function capLine(x: Ctx, f: Frame, text: string, dx: number, dy: number, cap: number, opts: { align?: CanvasTextAlign; stroke?: string; fill?: string; width?: number }) {
  const size = (cap / capRatio) * f.S; x.font = `${size}px Anton`; x.textAlign = opts.align || 'left'; x.textBaseline = 'alphabetic';
  const [px, py] = P(f, dx, dy); const base = py + (cap * f.S) / 2;
  if (opts.stroke) { x.lineJoin = 'round'; x.lineWidth = (opts.width || 1.7) * f.S; x.strokeStyle = opts.stroke; x.strokeText(text, px, base); }
  if (opts.fill) { x.fillStyle = opts.fill; x.fillText(text, px, base); }
}
function body(x: Ctx, f: Frame, lines: string[], dx: number, y0: number, lead: number, size: number, color: string, font = 'Archivo Narrow') {
  x.font = `400 ${size * f.S}px "${font}"`; x.fillStyle = color; x.textAlign = 'left';
  lines.forEach((l, i) => { const [px, py] = P(f, dx, y0 + i * lead); x.fillText(l, px, py); });
}
function wrap(x: Ctx, text: string, maxW: number) { const out: string[] = []; let cur = ''; for (const w of text.split(' ')) { const t = cur ? cur + ' ' + w : w; if (x.measureText(t).width > maxW && cur) { out.push(cur); cur = w; } else cur = t; } if (cur) out.push(cur); return out; }

function heroLayers(f: Frame, k: StateKey) {
  const st = STATES[k];
  const s = mk(f); s.x.fillStyle = st.bg; s.x.fillRect(0, 0, f.vw, f.vh);
  if (f.mobile) { s.x.font = `400 ${17 * f.S}px "Archivo Narrow"`; const lines = wrap(s.x, st.l1 + ' ' + st.l2, 300 * f.S); body(s.x, f, lines, 20, 750, 26, 17, st.copyC); }
  else body(s.x, f, [st.l1, st.l2], 55, 770, 33, 23, st.copyC);
  // máscara da palavra gigante (branco em transparente), ajustada pela largura de tinta
  const w = mk(f); const targetW = f.mobile ? 350 : 1209; const cx = f.mobile ? 195 : 725, cy = f.mobile ? 300 : 453;
  w.x.font = `100px Anton`; const ink = w.x.measureText(st.word); const inkW = ink.actualBoundingBoxLeft + ink.actualBoundingBoxRight;
  const size = (targetW / inkW) * 100 * f.S; w.x.font = `${size}px Anton`; w.x.textAlign = 'center'; w.x.fillStyle = '#fff';
  const capPx = (size * capRatio); const [px, py] = P(f, cx, cy); w.x.fillText(st.word, px, py + capPx / 2);
  // selo ACENDA AQUI (por cima da palavra)
  const o = mk(f); const r = (f.mobile ? 40 : 70) * f.S; const [bx, by] = P(f, f.mobile ? 318 : 137, f.mobile ? 190 : 252);
  o.x.save(); o.x.translate(bx, by); o.x.beginPath();
  for (let i = 0; i < 44; i++) { const a = (i / 44) * Math.PI * 2; const rr = i % 2 ? r * 0.86 : r; o.x.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  o.x.closePath(); o.x.fillStyle = k === 'A' ? '#2a2724' : C.stage; o.x.fill();
  o.x.fillStyle = C.laranja; o.x.textAlign = 'center'; o.x.font = `${r * 0.62}px Anton`; o.x.fillText('✱', 0, r * 0.12);
  o.x.font = `${r * 0.2}px Anton`; o.x.fillText('ACENDA AQUI', 0, r * 0.5); o.x.restore();
  return { s: s.c, w: w.c, o: o.c, capUv: capPx / (f.vh * f.dpr) * f.dpr, baseUv: 1 - (py + capPx / 2) / f.vh };
}

function sectionLayer(f: Frame, i: number, img: HTMLImageElement | null) {
  const { c, x } = mk(f); x.fillStyle = C.stage; x.fillRect(0, 0, f.vw, f.vh);
  const o = (t: string, dx: number, dy: number, cap: number) => capLine(x, f, t, dx, dy, cap, { stroke: C.ink, width: 1.7 });
  if (!f.mobile) {
    if (i === 1) { o('ACENDEU', 55, 222, 163); o('O PAVIO,', 55, 412, 163); o('PRONTO.', 55, 603, 163); body(x, f, ['Nada de álcool, jornal ou mão preta.', 'O saco vai inteiro para a churrasqueira.'], 55, 754, 35, 23, C.ink); }
    if (i === 2) { o('30 MINUTOS', 55, 203, 124); o('DE BRASA', 55, 354, 124); o('NA MEDIDA.', 55, 506, 124); body(x, f, ['Tempo certo para um churrasco', 'ou um hambúrguer rápido.'], 55, 686, 35, 23, C.ink);
      if (img) { const w = 622 * f.S, h = 555 * f.S; const [px, py] = P(f, 763, 453 - 555 / 2); x.save(); x.beginPath(); x.roundRect(px, py, w, h, 40 * f.S); x.clip(); const s = Math.max(w / img.width, h / img.height); x.drawImage(img, px + (w - img.width * s) / 2, py + (h - img.height * s) / 2, img.width * s, img.height * s); x.restore(); } }
    if (i === 3) { o('MAIS TEMPO', 55, 150, 110); o('PARA O QUE', 55, 280, 110); o('IMPORTA.', 55, 410, 110);
      const blurbs = [['JÁ VEM COM ACENDEDOR', 'Acende pelo pavio,', 'sem nada a mais.'], ['30 MIN DE BRASA', 'Tempo ideal para', 'o seu churrasco.'], ['SEM SUJEIRA', 'Menos bagunça,', 'mais sabor.']];
      blurbs.forEach((b, k) => { const bx = [55, 335, 615][k]; x.font = `600 ${13 * f.S}px "Archivo Narrow"`; x.fillStyle = C.label; (x as any).letterSpacing = `${1.4 * f.S}px`; const [px, py] = P(f, bx, 560); x.fillText(b[0], px, py); (x as any).letterSpacing = '0px'; body(x, f, [b[1], b[2]], bx, 590, 28, 18, C.ink); });
      x.fillStyle = C.divider; [300, 580].forEach(dx => { const [px, py] = P(f, dx, 545); x.fillRect(px, py, 1, 92 * f.S); }); }
  } else {
    if (i === 1) { ['ACENDEU', 'O PAVIO,', 'PRONTO.'].forEach((t, k) => o(t, 20, 150 + k * 80, 66)); body(x, f, ['Nada de álcool, jornal ou mão preta.', 'O saco vai inteiro para a churrasqueira.'], 20, 730, 24, 15, C.ink); }
    if (i === 2) { ['30 MINUTOS', 'DE BRASA', 'NA MEDIDA.'].forEach((t, k) => o(t, 20, 120 + k * 60, 50)); body(x, f, ['Tempo certo para um churrasco', 'ou um hambúrguer rápido.'], 20, 300, 24, 15, C.ink);
      if (img) { const w = 350 * f.S, h = 260 * f.S; const [px, py] = P(f, 20, 620 - 130); x.save(); x.beginPath(); x.roundRect(px, py, w, h, 26 * f.S); x.clip(); const s = Math.max(w / img.width, h / img.height); x.drawImage(img, px + (w - img.width * s) / 2, py + (h - img.height * s) / 2, img.width * s, img.height * s); x.restore(); } }
    if (i === 3) { ['MAIS TEMPO', 'PARA O QUE', 'IMPORTA.'].forEach((t, k) => o(t, 20, 110 + k * 60, 48)); }
  }
  return c;
}

// folha de objetos procedural: briquetes de carvão e brasas
function objectSheet() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d')!;
  const briq = (cx: number, cy: number, w: number, h: number, rot: number, glow: boolean) => {
    x.save(); x.translate(cx, cy); x.rotate(rot); const g = x.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); g.addColorStop(0, '#3a3633'); g.addColorStop(0.5, '#1b1918'); g.addColorStop(1, '#0c0b0a');
    x.fillStyle = g; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, h * 0.35); x.fill();
    x.strokeStyle = glow ? '#ff7a1a' : '#2c2826'; x.lineWidth = 3; x.shadowColor = '#ff5a00'; x.shadowBlur = glow ? 12 : 0;
    for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(-w / 2 + Math.random() * w, -h / 2 + Math.random() * h); x.lineTo(-w / 2 + Math.random() * w, -h / 2 + Math.random() * h); x.stroke(); }
    x.restore();
  };
  briq(128, 128, 200, 120, 0.2, false); briq(384, 128, 180, 110, -0.3, true);
  const ember = (cx: number, cy: number, r: number) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, '#fff3c4'); g.addColorStop(0.25, '#ffb02e'); g.addColorStop(0.6, '#ff4a00'); g.addColorStop(1, 'rgba(255,60,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); };
  ember(128, 384, 90); for (let i = 0; i < 3; i++) ember(330 + i * 45, 360 + (i % 2) * 50, 34);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const CELLS = [[0, 0.5, 0.5, 0.5], [0.5, 0.5, 0.5, 0.5], [0, 0, 0.5, 0.5], [0.5, 0, 0.5, 0.5]]; // u,v,w,h (v de baixo)
type Obj = { mesh: THREE.Mesh; sec: number; x: number; y: number; w: number; rot: number; par: number; phase: number };
const OBJS_D: [number, number, number, number, number, number][] = [ // sec, cell, x, y, width, rot
  [0, 1, 880, 220, 180, -2.34], [1, 0, 930, 140, 150, 0.05], [1, 2, 805, 166, 40, 0], [1, 2, 888, 244, 46, 0], [1, 3, 1248, 588, 70, 2.0], [1, 2, 1025, 669, 46, 0], [1, 1, 1084, 738, 140, 0.1],
  [2, 0, 812, 760, 150, 0.1], [2, 3, 1360, 664, 90, 0.5], [3, 1, 1160, 173, 170, 3.14], [3, 0, 620, 820, 170, 3.3], [3, 2, 187, 800, 32, 0]];
const OBJS_M: [number, number, number, number, number, number][] = [[0, 1, 70, 440, 80, -2.34], [1, 0, 300, 470, 90, 0.1], [1, 2, 60, 520, 30, 0], [2, 3, 330, 420, 60, 0.4], [3, 1, 320, 120, 90, 3.1]];

const VERT = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const HAZE = `
uniform vec2 uBag; uniform vec2 uBagR; uniform float uTime; uniform float uHaze;
float h21(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
vec2 haze(vec2 uv){ vec2 d=(uv-uBag)/uBagR; float fall=exp(-dot(d,d)*2.2)*(0.55+0.45*smoothstep(0.6,-0.8,d.y));
  float n1=vn(uv*vec2(18.,34.)+vec2(0.,-uTime*1.6)); float n2=vn(uv*vec2(41.,70.)+vec2(uTime*0.4,-uTime*2.7));
  return vec2(n1-.5, n2-.5)*0.009*uHaze*fall; }`;

function grillCanvas(part: 'back' | 'front' | 'glow') {
  const W = 1024, H = part === 'back' ? 640 : 512; const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d')!;
  if (part === 'back') { // parede de trás + leito de brasa
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a2725'); g.addColorStop(1, '#0d0c0b'); x.fillStyle = g; x.beginPath(); x.roundRect(40, 96, W - 80, H - 96, 18); x.fill();
    x.fillStyle = '#4a4542'; x.fillRect(40, 96, W - 80, 10);
    for (let i = 0; i < 26; i++) { const cx = 80 + Math.random() * (W - 160), cy = 470 + Math.random() * 90; x.fillStyle = ['#1c1a19', '#262321', '#141312'][i % 3]; x.beginPath(); x.ellipse(cx, cy, 40 + Math.random() * 30, 24 + Math.random() * 10, Math.random(), 0, 7); x.fill(); }
  } else if (part === 'glow') {
    x.setTransform(1, 0, 0, 0.5, 0, H * 0.25); const g = x.createRadialGradient(W / 2, H * 0.5, 10, W / 2, H * 0.5, W * 0.49); g.addColorStop(0, 'rgba(255,190,80,1)'); g.addColorStop(0.35, 'rgba(255,90,0,.75)'); g.addColorStop(1, 'rgba(255,60,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, W, H * 2);
  } else { // frente da churrasqueira
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3b3734'); g.addColorStop(0.08, '#1d1b1a'); g.addColorStop(1, '#0b0a0a');
    x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.lineTo(W, 0); x.lineTo(W - 60, H - 150); x.quadraticCurveTo(W - 70, H - 110, W - 120, H - 110); x.lineTo(120, H - 110); x.quadraticCurveTo(70, H - 110, 60, H - 150); x.closePath(); x.fill();
    x.fillStyle = '#5a5450'; x.fillRect(0, 0, W, 8);
    x.fillStyle = '#0a0909'; for (let i = 0; i < 7; i++) { x.beginPath(); x.roundRect(250 + i * 76, 190, 44, 12, 6); x.fill(); } x.fillStyle = '#F85E00'; x.globalAlpha = .9; x.font = '64px Anton'; x.textAlign = 'center'; x.globalAlpha = 1;
    x.strokeStyle = '#151413'; x.lineWidth = 22; x.lineCap = 'round'; x.beginPath(); x.moveTo(200, H - 110); x.lineTo(160, H - 10); x.moveTo(W - 200, H - 110); x.lineTo(W - 160, H - 10); x.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export class Stage {
  renderer: THREE.WebGLRenderer; scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(18, 1, 1, 20000);
  f!: Frame; CAMZ = 1; KZ = 1; planes: THREE.Mesh[] = []; objs: Obj[] = []; saco: SacoRuntime; sacoPivot = new THREE.Group(); shadow: THREE.Mesh;
  heroMat!: THREE.ShaderMaterial; hero: Record<StateKey, ReturnType<typeof heroLayers>> = {} as any; heroTex: THREE.Texture[] = [];
  cur: StateKey = 'A'; next: StateKey = 'B'; pw = 0; slide = 0; sacoVisible = true; heroBrasa = 0; finalBrasa = 0; reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  grill: HTMLImageElement | null = null; sheet = objectSheet(); sparks!: THREE.Points;
  gBack = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.625), new THREE.MeshBasicMaterial({ map: grillCanvas('back'), transparent: true }));
  gGlow = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5), new THREE.MeshBasicMaterial({ map: grillCanvas('glow'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
  gFront = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5), new THREE.MeshBasicMaterial({ map: grillCanvas('front'), transparent: true }));
  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); this.renderer.outputColorSpace = THREE.SRGBColorSpace; this.renderer.toneMapping = THREE.NoToneMapping;
    const pm = new THREE.PMREMGenerator(this.renderer); this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    const dl = new THREE.DirectionalLight('#fff', 2.2); dl.position.set(-0.6, 1, 0.9); this.scene.add(dl); this.scene.add(new THREE.AmbientLight('#fff', 0.35));
    const warm = new THREE.PointLight('#ff6a1a', 0, 2000, 1.2); warm.name = 'warm'; this.scene.add(warm);
    this.saco = createSacoModel(); this.sacoPivot.add(this.saco.group); this.scene.add(this.sacoPivot);
    const sc = document.createElement('canvas'); sc.width = 256; sc.height = 64; const sx = sc.getContext('2d')!; const g = sx.createRadialGradient(128, 32, 0, 128, 32, 128); g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(.55, 'rgba(0,0,0,.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); sx.setTransform(1, 0, 0, 0.25, 0, 24); sx.fillStyle = g; sx.fillRect(0, 0, 256, 256);
    this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, opacity: 0.5, depthWrite: false })); this.scene.add(this.shadow);
    // fagulhas subindo da churrasqueira
    const N = 140, pos = new Float32Array(N * 3), seed = new Float32Array(N); for (let i = 0; i < N; i++) seed[i] = Math.random();
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pg.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
    this.sparks = new THREE.Points(pg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: { value: 0 }, uA: { value: 0 }, uW: { value: 300 }, uH: { value: 500 }, uS: { value: 1 } },
      vertexShader: `attribute float seed; uniform float uTime,uW,uH,uS; varying float vA; void main(){ float t=fract(seed*7.3+uTime*(0.18+seed*0.25)); vec3 p=vec3((seed-.5)*uW + sin(t*9.+seed*40.)*18.*uS, t*uH, 0.); vA=1.-t; vec4 mv=modelViewMatrix*vec4(p,1.); gl_PointSize=(2.+seed*4.)*uS*2.; gl_Position=projectionMatrix*mv; }`,
      fragmentShader: `uniform float uA; varying float vA; void main(){ float d=length(gl_PointCoord-.5); float a=smoothstep(.5,.0,d)*vA*uA; gl_FragColor=vec4(1.,.55+.3*vA,.15,a); }` }));
    this.scene.add(this.sparks); this.gFront.renderOrder = 10; (this.gFront.material as THREE.Material).depthTest = false;  this.scene.add(this.gBack, this.gGlow, this.gFront);
  }
  grillDesign() { return this.f.mobile ? { x: 195, y: 650, w: 340 } : { x: 1060, y: 690, w: 560 }; }
  placeAt(m: THREE.Object3D, px: number, py: number, wpx: number, z: number) { const mag = this.CAMZ / (this.CAMZ - z); m.position.set((px - this.f.vw / 2) / mag, -(py - this.f.vh / 2) / mag, z); m.scale.setScalar(wpx / mag); }
  async build(grill: HTMLImageElement) {
    this.grill = grill; this.resize();
  }
  bagScreen() { const f = this.f; const [x, y] = P(f, f.mobile ? 195 : 720, f.mobile ? 560 : 470); const h = (f.mobile ? 250 : 560) * f.S; return { x, y, h, w: h * 0.86 }; }
  resize() {
    const f = this.f = frame(); this.renderer.setPixelRatio(f.dpr); this.renderer.setSize(f.vw, f.vh, false);
    this.camera.aspect = f.vw / f.vh; this.CAMZ = (f.vh / 2) / Math.tan(THREE.MathUtils.degToRad(9)); this.camera.position.set(0, 0, this.CAMZ); this.camera.near = 10; this.camera.far = this.CAMZ + 3000; this.camera.updateProjectionMatrix();
    this.KZ = (this.CAMZ + 1100) / this.CAMZ;
    for (const p of this.planes) { this.scene.remove(p); (p.material as THREE.ShaderMaterial).dispose(); } this.planes = []; this.heroTex.forEach(t => t.dispose()); this.heroTex = [];
    for (const o of this.objs) this.scene.remove(o.mesh); this.objs = [];
    this.hero.A = heroLayers(f, 'A'); this.hero.B = heroLayers(f, 'B');
    const geo = new THREE.PlaneGeometry(f.vw * this.KZ, f.vh * this.KZ);
    const common = () => ({ uBag: { value: new THREE.Vector2(.5, .5) }, uBagR: { value: new THREE.Vector2(.2, .3) }, uTime: { value: 0 }, uHaze: { value: 1 } });
    const T = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearFilter; this.heroTex.push(t); return t; };
    this.heroMat = new THREE.ShaderMaterial({ vertexShader: VERT, uniforms: { ...common(), tA: { value: null }, tB: { value: null }, wA: { value: null }, wB: { value: null }, oA: { value: null }, oB: { value: null }, cwA: { value: new THREE.Color() }, cwB: { value: new THREE.Color() }, pw: { value: 0 }, base: { value: 0.5 }, capH: { value: 0.3 } },
      fragmentShader: HAZE + `
      uniform sampler2D tA,tB,wA,wB,oA,oB; uniform vec3 cwA,cwB; uniform float pw,base,capH; varying vec2 vUv;
      float m(sampler2D t, vec2 uv){ if(uv.x<0.||uv.x>1.) return 0.; return texture2D(t,uv).a; }
      void main(){ vec2 uv=vUv+haze(vUv);
        float wave=0.045*sin(uv.y*7.+pw*6.2832)+0.025*sin(uv.y*15.-pw*9.);
        float edge=mix(1.12,-0.12,pw)+wave*smoothstep(0.,.15,pw)*smoothstep(1.,.85,pw);
        float onNew=step(edge,uv.x);
        float near=exp(-pow((uv.x-edge)/0.16,2.)); float s=sin((uv.y-base)/capH*6.2832+1.2);
        float bend=0.07*near*s*smoothstep(0.,.12,pw)*smoothstep(1.,.88,pw);
        vec3 col=mix(texture2D(tA,uv).rgb,texture2D(tB,uv).rgb,onNew);
        float mo=m(wA,uv+vec2(pw*0.30+bend,0.))*(1.-onNew); col=mix(col,cwA,mo);
        float mn=m(wB,uv+vec2(-(1.-pw)*0.22+bend,0.))*onNew; col=mix(col,cwB,mn);
        vec4 ov=mix(texture2D(oA,vUv),texture2D(oB,vUv),onNew); col=mix(col,ov.rgb,ov.a);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }` });
    this.applyHero(this.cur, this.next);
    const p0 = new THREE.Mesh(geo, this.heroMat); this.planes.push(p0); this.scene.add(p0);
    for (let i = 1; i < 4; i++) {
      const mat = new THREE.ShaderMaterial({ vertexShader: VERT, uniforms: { ...common(), t: { value: T(sectionLayer(f, i, this.grill)) } },
        fragmentShader: HAZE + `uniform sampler2D t; varying vec2 vUv; void main(){ gl_FragColor=vec4(texture2D(t,vUv+haze(vUv)).rgb,1.);
        #include <colorspace_fragment>
        }` });
      const p = new THREE.Mesh(geo, mat); this.planes.push(p); this.scene.add(p);
    }
    for (const p of this.planes) p.position.z = -1100;
    const list = f.mobile ? OBJS_M : OBJS_D;
    for (const [sec, cell, x, y, w, rot] of list) {
      const [u, v, cw, ch] = CELLS[cell]; const g = new THREE.PlaneGeometry(1, 1); const uv = g.attributes.uv as THREE.BufferAttribute;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, u + uv.getX(i) * cw, v + uv.getY(i) * ch);
      const mat = cell >= 2 ? new THREE.MeshBasicMaterial({ map: this.sheet, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }) : new THREE.MeshBasicMaterial({ map: this.sheet, alphaTest: 0.5 });
      const mesh = new THREE.Mesh(g, mat); const ww = w * f.S * this.KZ; mesh.scale.set(ww, ww * (ch / cw) * 0.62, 1); mesh.position.z = -1099; this.scene.add(mesh);
      this.objs.push({ mesh, sec, x, y, w, rot, par: sec === 0 ? 1 : 1.5, phase: Math.random() * 6 });
    }
  }
  applyHero(a: StateKey, b: StateKey) {
    this.heroTex.splice(0, 6).forEach(t => t.dispose());
    const T = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearFilter; return t; };
    const A = this.hero[a], B = this.hero[b]; const u = this.heroMat.uniforms;
    const ts = [T(A.s), T(B.s), T(A.w), T(B.w), T(A.o), T(B.o)]; this.heroTex.unshift(...ts);
    u.tA.value = ts[0]; u.tB.value = ts[1]; u.wA.value = ts[2]; u.wB.value = ts[3]; u.oA.value = ts[4]; u.oB.value = ts[5];
    u.cwA.value.set(STATES[a].wordC); u.cwB.value.set(STATES[b].wordC); u.base.value = A.baseUv; u.capH.value = A.capUv;
  }
  render(scrollY: number, t: number) {
    const f = this.f, vh = f.vh, sc = scrollY / vh, KZ = this.KZ;
    this.planes.forEach((p, i) => { p.position.y = -(i * vh - scrollY) * KZ; });
    const bag = this.bagScreen(); const gd = this.grillDesign(); const top3 = 3 * vh - scrollY;
    const tilt = 0.105 * (1 - sm(0, 0.9, sc));
    const KF = [-0.45, 0.62, Math.PI * 2 - 0.62, Math.PI * 2 + 0.28]; const si = Math.min(2, Math.floor(Math.min(sc, 2.999))); const sf = sm(0, 1, Math.min(sc, 3) - si);
    const spin = KF[si] + (KF[si + 1] - KF[si]) * sf;
    const drop = sm(2.25, 3.0, sc); const z = 260; const mag = this.CAMZ / (this.CAMZ - z);
    const [gpx, gpy] = P(f, gd.x, gd.y); const gy = gpy + top3;
    const scale = (bag.h / this.saco.height) / mag * (1 - 0.12 * drop);
    const slideX = this.slide * (f.vw * 0.5 + bag.w * 1.3);
    const bx = bag.x + (gpx - bag.x) * drop + slideX;
    const by = bag.y + ((gy - bag.h * 0.12) - bag.y) * drop; // centro do saco termina um pouco acima da borda
    this.sacoPivot.position.set((bx - f.vw / 2) / mag, -(by - vh / 2) / mag, z); this.sacoPivot.scale.setScalar(scale); this.sacoPivot.rotation.set(0, 0, -tilt);
    this.saco.group.rotation.set(0.04 * drop, spin, 0); this.sacoPivot.visible = this.sacoVisible;
    this.finalBrasa = sm(2.55, 2.97, sc); const br = Math.max(sc < 1 ? this.heroBrasa * (1 - sm(0.3, 0.9, sc)) : 0, this.finalBrasa);
    this.saco.setBrasa(br); this.saco.tick(t);
    const warm = this.scene.getObjectByName('warm') as THREE.PointLight; warm.intensity = br * 3.5; warm.position.set((bx - f.vw / 2) / mag, -(by + bag.h * 0.4 - vh / 2) / mag, z + 200);
    // churrasqueira (só na 4ª tela)
    const gw = gd.w * f.S; const showG = top3 < vh * 1.2;
    [this.gBack, this.gGlow, this.gFront].forEach(m => m.visible = showG);
    this.placeAt(this.gBack, gpx, gy + gw * 0.138, gw, 120);
    this.placeAt(this.gGlow, gpx, gy - gw * 0.05, gw * 1.1, 140); (this.gGlow.material as THREE.MeshBasicMaterial).opacity = this.finalBrasa * (0.85 + 0.15 * Math.sin(t * 7));
    this.placeAt(this.gFront, gpx, gy + gw * 0.25, gw, 330);
    // sombra
    this.shadow.visible = this.sacoVisible && drop < 0.4; this.shadow.position.set((bx + 10 * f.S - f.vw / 2) * KZ, -(by + bag.h * 0.5 - vh / 2) * KZ, -1097);
    this.shadow.scale.set(bag.w * 1.3 * KZ, bag.w * 0.35 * KZ, 1);
    // fagulhas
    const sp = this.sparks.material as THREE.ShaderMaterial; sp.uniforms.uTime.value = t; sp.uniforms.uA.value = this.reduced ? 0 : this.finalBrasa; sp.uniforms.uW.value = gw * 0.8; sp.uniforms.uH.value = vh * 0.75; sp.uniforms.uS.value = f.S;
    this.sparks.position.set(gpx - f.vw / 2, -(gy - vh / 2), 100);
    // haze: centro do saco em UV de cada plano
    this.planes.forEach((p, i) => { const m = p.material as THREE.ShaderMaterial; const top = i * vh - scrollY;
      m.uniforms.uBag.value.set(bx / f.vw, 1 - (by - top) / vh); m.uniforms.uBagR.value.set(bag.w * 0.75 / f.vw, bag.h * 0.7 / vh);
      m.uniforms.uTime.value = t; m.uniforms.uHaze.value = (this.reduced ? 0.3 : 1) * (this.sacoVisible ? 1 : 0) * (0.6 + 0.7 * br); });
    this.heroMat.uniforms.pw.value = this.pw;
    // objetos flutuantes
    for (const o of this.objs) { const d = scrollY - o.sec * vh; const yy = o.y * f.S + f.OY + o.sec * vh - scrollY - d * (o.par - 1) + (o.sec === 0 && !this.reduced ? Math.sin(t * 0.9 + o.phase) * 3 : 0);
      const xx = f.OX + o.x * f.S; o.mesh.position.set((xx - f.vw / 2) * KZ, -(yy - vh / 2) * KZ, o.mesh.position.z);
      o.mesh.rotation.z = o.rot + (o.par > 1 ? d * 0.00045 : (this.reduced ? 0 : Math.sin(t * 0.6 + o.phase) * 0.02)); o.mesh.visible = yy > -300 && yy < vh + 300; }
    this.renderer.render(this.scene, this.camera);
  }
}
