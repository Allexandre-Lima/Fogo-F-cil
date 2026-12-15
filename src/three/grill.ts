// Churrasqueira a carvão (caixa de aço com borda, respiros, alças e pés) onde o saco entra na 4ª tela.
// Unidades do saco (largura do saco = 1). Origem no centro da borda superior; o corpo desce em -y.
import * as THREE from 'three';

export type GrillRuntime = { group: THREE.Group; setHeat: (v: number) => void; tick: (t: number) => void; setVisible: (v: boolean) => void; width: number };

const rnd = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
function rrect(w: number, h: number, r: number) {
  const s = new THREE.Shape(); const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}
// pintura eletrostática preta com leve pontilhado, para o metal não parecer plástico
function powderTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d')!;
  x.fillStyle = '#7f7f7f'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5000; i++) { const v = 100 + rnd() * 70; x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(rnd() * 256, rnd() * 256, 1, 1); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 2); return t;
}
function glowTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d')!;
  x.setTransform(1, 0, 0, 0.5, 0, 64); const g = x.createRadialGradient(256, 128, 6, 256, 128, 250);
  g.addColorStop(0, 'rgba(255,200,110,1)'); g.addColorStop(0.3, 'rgba(255,110,20,.8)'); g.addColorStop(1, 'rgba(255,60,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  return new THREE.CanvasTexture(c);
}

export function createGrill(): GrillRuntime {
  const g = new THREE.Group(); g.name = 'churrasqueira';
  const IW = 1.36, ID = 0.8, T = 0.035, WALL = 0.38, R = 0.07;
  const rough = powderTex();
  const body = new THREE.MeshStandardMaterial({ color: '#232120', metalness: 0.55, roughness: 0.55, roughnessMap: rough, envMapIntensity: 0.9 });
  const inner = new THREE.MeshStandardMaterial({ color: '#0f0e0d', metalness: 0.3, roughness: 0.9, side: THREE.BackSide });
  const steel = new THREE.MeshStandardMaterial({ color: '#4a4542', metalness: 0.85, roughness: 0.32, envMapIntensity: 1.2 });
  const black = new THREE.MeshStandardMaterial({ color: '#0b0a0a', metalness: 0.4, roughness: 0.6 });

  // paredes: anel de retângulo arredondado extrudado para baixo
  const ring = rrect(IW + 2 * T, ID + 2 * T, R + T); ring.holes.push(rrect(IW, ID, R) as unknown as THREE.Path);
  const wallGeo = new THREE.ExtrudeGeometry(ring, { depth: WALL, bevelEnabled: false, curveSegments: 10 }); wallGeo.rotateX(Math.PI / 2);
  g.add(new THREE.Mesh(wallGeo, body));
  // face interna mais escura (fuligem)
  const inGeo = new THREE.ExtrudeGeometry(rrect(IW - 0.004, ID - 0.004, R), { depth: WALL - 0.01, bevelEnabled: false, curveSegments: 10 }); inGeo.rotateX(Math.PI / 2);
  g.add(new THREE.Mesh(inGeo, inner));
  // fundo
  const floor = new THREE.Mesh(new THREE.ExtrudeGeometry(rrect(IW + 2 * T, ID + 2 * T, R + T), { depth: 0.025, bevelEnabled: false }), body); floor.geometry.rotateX(Math.PI / 2); floor.position.y = -WALL; g.add(floor);
  // borda de aço arredondada
  const pts = rrect(IW + T, ID + T, R + T / 2).getSpacedPoints(160).map(p => new THREE.Vector3(p.x, 0.004, -p.y));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 240, 0.022, 10, true), steel));
  // respiros na frente
  for (let i = 0; i < 7; i++) { const v = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.1, 4, 8), black); v.rotation.z = Math.PI / 2; v.position.set((i - 3) * 0.15, -WALL * 0.62, ID / 2 + T + 0.002); v.scale.set(1, 1, 0.35); g.add(v); }
  // alças laterais
  [-1, 1].forEach(s => { const h = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.013, 10, 24, Math.PI), steel); h.rotation.set(0, s > 0 ? Math.PI / 2 : -Math.PI / 2, -Math.PI / 2); h.position.set(s * (IW / 2 + T), -0.11, 0); g.add(h); });
  // pés abertos
  const legGeo = new THREE.CylinderGeometry(0.02, 0.016, 0.3, 10); legGeo.translate(0, -0.15, 0);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const l = new THREE.Mesh(legGeo, black); l.position.set(sx * (IW / 2 - 0.05), -WALL, sz * (ID / 2 - 0.05)); l.rotation.set(sz * 0.14, 0, -sx * 0.14); g.add(l); });
  // travessa entre os pés da frente e de trás
  [-1, 1].forEach(sz => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, IW + 0.05, 8), black); b.rotation.z = Math.PI / 2; b.position.set(0, -WALL - 0.2, sz * (ID / 2 + 0.0)); g.add(b); });

  // leito de carvão: pedaços escuros + pedaços em brasa
  const coalGeo = new THREE.DodecahedronGeometry(0.06, 0); const cp = coalGeo.attributes.position; for (let i = 0; i < cp.count; i++) cp.setXYZ(i, cp.getX(i) * (0.8 + rnd() * 0.4), cp.getY(i) * (0.7 + rnd() * 0.3), cp.getZ(i) * (0.8 + rnd() * 0.4)); coalGeo.computeVertexNormals();
  const coalMat = new THREE.MeshStandardMaterial({ color: '#1b1817', roughness: 0.95, metalness: 0.05, flatShading: true });
  const emberMat = new THREE.MeshStandardMaterial({ color: '#2a1a12', roughness: 0.8, flatShading: true, emissive: new THREE.Color('#ff5a0a'), emissiveIntensity: 0 });
  const N = 70, NE = 34; const coal = new THREE.InstancedMesh(coalGeo, coalMat, N), ember = new THREE.InstancedMesh(coalGeo, emberMat, NE); const o = new THREE.Object3D();
  const place = (im: THREE.InstancedMesh, n: number, y0: number, y1: number) => { for (let i = 0; i < n; i++) { o.position.set((rnd() - 0.5) * (IW - 0.12), y0 + rnd() * (y1 - y0), (rnd() - 0.5) * (ID - 0.12)); o.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6); o.scale.setScalar(0.8 + rnd() * 0.7); o.updateMatrix(); im.setMatrixAt(i, o.matrix); } };
  place(coal, N, -WALL + 0.04, -WALL + 0.12); place(ember, NE, -WALL + 0.09, -WALL + 0.16); g.add(coal, ember);
  // brilho do braseiro (atrás do saco, aditivo)
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(IW * 1.25, 0.62), new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
  glow.position.set(0, -WALL + 0.25, -ID * 0.2); g.add(glow);
  const light = new THREE.PointLight('#ff6a1a', 0, 3, 1.6); light.position.set(0, -WALL + 0.3, 0.1); g.add(light);

  let heat = 0;
  return {
    group: g, width: IW + 2 * T,
    setHeat: v => { heat = v; },
    // esconde só as malhas: a luz continua na cena (com intensidade 0) para o número de luzes não mudar.
    // Se mudasse, o three.js recompilaria todos os shaders da cena quando a churrasqueira aparece.
    setVisible: v => { for (const c of g.children) if (!(c as THREE.Light).isLight) c.visible = v; },
    tick: t => { const f = 0.85 + 0.1 * Math.sin(t * 7.3) + 0.05 * Math.sin(t * 17.1); emberMat.emissiveIntensity = heat * 2.4 * f; (glow.material as THREE.MeshBasicMaterial).opacity = heat * 0.9 * f; light.intensity = heat * 2.2 * f; },
  };
}
