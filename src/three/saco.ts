// Saco Fogo Fácil 1,5 kg — fábrica refinada a partir da spec img2threejs (work/saco/spec.json).
// Passada de blockout gerada pelo forge; refinamento manual (refine-code): fole, estreitamento do topo,
// texturas projetadas das vistas da ficha, cordinha, ilhoses e estado BRASA (emissivo).
import * as THREE from 'three';

export type SacoRuntime = { group: THREE.Group; setBrasa: (v: number) => void; tick: (t: number) => void; loadDetail: () => void; width: number; height: number; depth: number };

const W = 1.0, H = 1.074, D = 0.40;

function smooth(a: number, b: number, x: number) { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
function hash(x: number, y: number, z: number) { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); }

function bodyGeometry() {
  const g = new THREE.BoxGeometry(W, H, D, 32, 36, 10);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const yn = v.y / H + 0.5; // 0 base, 1 topo
    const xn = v.x / W + 0.5;
    const zn = v.z / (D / 2); // -1..1
    // topo converge para a aba (vista lateral em gota)
    const close = smooth(0.5, 0.97, yn);
    let z = v.z * (1 - close * 0.93);
    // frente/costas levemente abauladas no meio
    const bul = Math.sin(Math.PI * xn) * Math.sin(Math.PI * Math.min(1, yn * 1.1)) * (1 - close);
    z += Math.sign(v.z || 1) * 0.035 * bul * Math.abs(zn);
    // fole: lateral entra em V no centro da profundidade
    const side = Math.abs(v.x) > W / 2 - 1e-4 ? 1 : 0;
    let x = v.x;
    if (side) x -= Math.sign(v.x) * 0.09 * (1 - Math.abs(zn)) * (1 - close * 0.6) * smooth(0.0, 0.08, yn);
    // laterais da frente acompanham o fole perto das quinas
    x -= Math.sign(v.x) * 0.02 * (1 - Math.abs(zn)) * smooth(0.45, 0.5, Math.abs(xn - 0.5));
    // contorno frontal levemente estufado (lados abaulam a meia altura)
    x += Math.sign(v.x) * 0.03 * Math.sin(Math.PI * Math.min(1, yn / 0.92)) * Math.abs(xn - 0.5) * 2;
    // rugas do papel (baixa frequência; o normal map cuida do fino)
    const n = (hash(Math.round(v.x * 18), Math.round(v.y * 18), Math.round(v.z * 18)) - 0.5) * 0.006;
    p.setXYZ(i, x + n, v.y + H / 2, z + n);
  }
  g.computeVertexNormals();
  return g;
}

// relevo do papel (normal e roughness) entra depois da revelação. Até lá ficam texturas 1×1 neutras
// no mesmo lugar, para o shader já nascer compilado com os mapas e não recompilar quando chegarem.
function lazyTex(color: string) {
  const c = document.createElement('canvas'); c.width = c.height = 1; const x = c.getContext('2d')!; x.fillStyle = color; x.fillRect(0, 0, 1, 1);
  const t = new THREE.Texture(c); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); t.anisotropy = 8; return t;
}

export function createSacoModel(loader = new THREE.TextureLoader(), base = './models/saco/'): SacoRuntime {
  const tex = (f: string, srgb = true) => { const t = loader.load(base + f); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const normal = lazyTex('#8080ff'), rough = lazyTex('#ffffff');
  const loadDetail = () => {
    const l = new THREE.TextureLoader();
    ([[normal, 'paper_normal.jpg'], [rough, 'paper_roughness.jpg']] as const).forEach(([t, f]) => l.load(base + f, img => { t.image = img.image; t.needsUpdate = true; img.dispose(); }));
  };

  // emissivo da brasa: gradiente de baixo para cima com manchas
  const ec = document.createElement('canvas'); ec.width = 256; ec.height = 256; const ex = ec.getContext('2d')!;
  const gr = ex.createLinearGradient(0, 256, 0, 0); gr.addColorStop(0, '#ff6a00'); gr.addColorStop(0.12, '#b53400'); gr.addColorStop(0.32, '#2a0800'); gr.addColorStop(1, '#000');
  ex.fillStyle = gr; ex.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 180; i++) { const x = Math.random() * 256, y = 200 + Math.pow(Math.random(), 0.6) * 56; ex.fillStyle = `rgba(255,${120 + Math.random() * 90 | 0},0,${Math.random() * 0.5})`; ex.beginPath(); ex.arc(x, y, 1 + Math.random() * 5, 0, 7); ex.fill(); }
  const emissiveMap = new THREE.CanvasTexture(ec); emissiveMap.colorSpace = THREE.SRGBColorSpace;

  const paper = (map: THREE.Texture) => new THREE.MeshStandardMaterial({ map, normalMap: normal, normalScale: new THREE.Vector2(0.55, 0.55), roughnessMap: rough, roughness: 0.95, metalness: 0, envMapIntensity: 0.35, color: new THREE.Color(0.82, 0.82, 0.82), emissive: new THREE.Color('#ff4a00'), emissiveMap, emissiveIntensity: 0 });
  const mats = [paper(tex('side.webp')), paper(tex('side.webp')), paper(tex('top.webp')), paper(tex('top.webp')), paper(tex('front.webp')), paper(tex('back.webp'))];

  const group = new THREE.Group(); group.name = 'saco-fogo-facil';
  const body = new THREE.Mesh(bodyGeometry(), mats); body.name = 'corpo'; body.position.y = -H / 2; group.add(body);

  // aba superior (borda dobrada)
  const abaMat = new THREE.MeshStandardMaterial({ color: '#161616', roughness: 0.95, normalMap: normal, normalScale: new THREE.Vector2(0.5, 0.5), envMapIntensity: 0.3 });
  const aba = new THREE.Mesh(new THREE.BoxGeometry(W * 0.99, 0.04, 0.03, 8, 2, 2), abaMat); aba.position.set(0, H / 2 - 0.02, 0); group.add(aba);

  // ilhoses e cordinha
  const metal = new THREE.MeshStandardMaterial({ color: '#b8b8b8', metalness: 1, roughness: 0.32 });
  const ropeC = document.createElement('canvas'); ropeC.width = 64; ropeC.height = 8; const rx = ropeC.getContext('2d')!;
  for (let i = 0; i < 64; i++) { rx.fillStyle = i % 8 < 4 ? '#ec6a1c' : '#b84a10'; rx.fillRect(i, 0, 1, 8); }
  const ropeTex = new THREE.CanvasTexture(ropeC); ropeTex.wrapS = ropeTex.wrapT = THREE.RepeatWrapping; ropeTex.repeat.set(40, 1); ropeTex.colorSpace = THREE.SRGBColorSpace;
  const rope = new THREE.MeshStandardMaterial({ map: ropeTex, roughness: 0.85 });
  const yTop = H / 2 - 0.03, zf = 0.026;
  for (const sx of [-1, 1]) {
    for (const sz of [1, -1]) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.013, 0.004, 8, 20), metal); r.position.set(sx * 0.17, yTop, sz * zf); group.add(r);
    }
    // grampos
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.004, 0.003), metal); st.position.set(sx * 0.42, H / 2 - 0.025, 0.025); group.add(st);
  }
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.17, yTop, zf), new THREE.Vector3(-0.19, yTop + 0.08, zf + 0.01), new THREE.Vector3(-0.08, yTop + 0.15, zf + 0.012),
    new THREE.Vector3(0.08, yTop + 0.15, zf + 0.012), new THREE.Vector3(0.19, yTop + 0.08, zf + 0.01), new THREE.Vector3(0.17, yTop, zf)]);
  const handle = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.0065, 8, false), rope); handle.name = 'cordinha'; group.add(handle);
  const handleBack = handle.clone(); handleBack.position.z = -2 * zf; group.add(handleBack);

  group.traverse(o => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; } });

  const setBrasa = (v: number) => { for (const m of mats) m.emissiveIntensity = v * 1.3; };
  const tick = (t: number) => { emissiveMap.offset.y = Math.sin(t * 2.1) * 0.015; for (const m of mats) if (m.emissiveIntensity > 0) m.emissiveIntensity *= 0.97 + 0.06 * (0.5 + 0.5 * Math.sin(t * 7.3)); };
  return { group, setBrasa, tick, loadDetail, width: W, height: H + 0.15, depth: D };
}
