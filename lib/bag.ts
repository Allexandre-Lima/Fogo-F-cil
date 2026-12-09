// @ts-nocheck — ported 1:1 from the approved HTML preview
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { gsap } from "./gsap";
import { FF } from "./motion";

export async function startBag(canvas: HTMLCanvasElement) {
const DFQ = getComputedStyle(document.documentElement).getPropertyValue("--font-anton").split(",")[0].trim() || "Anton";
const IMG = { saco: "/img/saco-c.webp", back: "/img/saco-back.webp" };
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (x,a,b) => Math.min(b,Math.max(a,x));
const sstep = (a,b,x) => { const t = clamp((x-a)/(b-a),0,1); return t*t*(3-2*t); };
const mix = (a,b,t) => a + (b-a)*t;
const loadImg = url => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = url; });

let vw, vh, mob, dpr, CAMZ, KZ, S;
function measure(){
  vw = innerWidth; vh = innerHeight; mob = vw < 820 || vw/vh < 0.9;
  dpr = Math.min(devicePixelRatio || 1, vw*vh > 1600*900 ? 1.25 : 1.5);
  CAMZ = (vh/2) / Math.tan(THREE.MathUtils.degToRad(9));
  KZ = (CAMZ + 1100) / CAMZ;
  S = mob ? vw/390 : Math.min(vw/1440, vh/900);
}
measure();
await document.fonts.load(`400 60px ${DFQ}`);
const [imSaco, imBack] = await Promise.all([loadImg(IMG.saco), loadImg(IMG.back)]);
const off = [];
const on = (t, ev, fn) => { t.addEventListener(ev, fn); off.push(() => t.removeEventListener(ev, fn)); };

// ---------- renderer: transparent, so the brush lettering shows behind the bag ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: dpr < 1.5, alpha:true, powerPreference:"high-performance" });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setClearColor(0x000000, 0);
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
const dir = new THREE.DirectionalLight(0xfff1e6, 2.2); dir.position.set(-0.6, 1, 0.9); scene.add(dir);
const rim = new THREE.DirectionalLight(0xff6a2a, 1.6); rim.position.set(1, -0.2, -0.4); scene.add(rim);
scene.add(new THREE.AmbientLight(0xffffff, 0.35));
const camera = new THREE.PerspectiveCamera(18, 1, 10, 100000);
const page = new THREE.Group(); page.position.z = -1100; scene.add(page);
const unitPlane = new THREE.PlaneGeometry(1,1);

const radial = (stops) => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128,128,0,128,128,128);
  stops.forEach(([o, col]) => g.addColorStop(o, col)); x.fillStyle = g; x.fillRect(0,0,256,256); return new THREE.CanvasTexture(c); };
const add = (map, z, blend) => { const m = new THREE.Mesh(unitPlane, new THREE.MeshBasicMaterial({ map, transparent:true, depthWrite:false, blending: blend ? THREE.AdditiveBlending : THREE.NormalBlending })); m.position.z = z; page.add(m); return m; };
const shadow = add(radial([[0,'rgba(0,0,0,.85)'],[.55,'rgba(0,0,0,.35)'],[1,'rgba(0,0,0,0)']]), 3, false);
const glow = add(radial([[0,'rgba(255,90,31,.55)'],[.5,'rgba(255,90,31,.18)'],[1,'rgba(255,90,31,0)']]), 2, true);
const under = add(radial([[0,'rgba(255,170,80,.9)'],[.35,'rgba(255,90,31,.55)'],[1,'rgba(255,60,10,0)']]), 4, true);

// ---------- sparks (the only thing that is always alive) ----------
const NSP = 190;
const spGeo = new THREE.BufferGeometry();
const spPos = new Float32Array(NSP*3), spLife = new Float32Array(NSP).fill(1), spSize = new Float32Array(NSP);
spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
spGeo.setAttribute('aLife', new THREE.BufferAttribute(spLife, 1));
spGeo.setAttribute('aSize', new THREE.BufferAttribute(spSize, 1));
const spMat = new THREE.ShaderMaterial({
  transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, uniforms:{ uPx:{ value:1 }, uO:{ value:1 } },
  vertexShader:`attribute float aLife; attribute float aSize; varying float vLife; uniform float uPx;
    void main(){ vLife = aLife; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.);
      gl_PointSize = aSize*uPx*(0.45 + 0.55*sin(3.14159*clamp(aLife,0.,1.))); }`,
  fragmentShader:`varying float vLife; uniform float uO;
    void main(){ float d = length(gl_PointCoord - .5); float a = smoothstep(.5, 0., d); a *= a;
      vec3 hot = vec3(1.,.86,.55), mid = vec3(1.,.42,.1), cold = vec3(.7,.1,.02);
      vec3 col = vLife < .45 ? mix(hot, mid, vLife/.45) : mix(mid, cold, (vLife-.45)/.55);
      float fade = smoothstep(0.,.08,vLife)*(1. - smoothstep(.7,1.,vLife));
      float core = smoothstep(.22, 0., d);
      gl_FragColor = vec4(col*1.6 + vec3(1.,.8,.5)*core*.6, min(1., a*fade*1.4)*uO);
      #include <colorspace_fragment>
    }`
});
const sparks = new THREE.Points(spGeo, spMat); sparks.position.z = 20; sparks.frustumCulled = false; page.add(sparks);
const SP = Array.from({ length:NSP }, () => ({ x:0, y:0, vx:0, vy:0, life:1, max:1, size:2, seed:Math.random()*100 }));
function spawn(p, cx, cy, bw, bh, warm){
  const side = Math.random() < .5 ? -1 : 1, spread = Math.random()**0.7;
  p.x = cx + side*bw*(0.18 + 0.62*spread); p.y = cy + bh*(0.05 + Math.random()*0.45);
  p.vx = side*(4 + Math.random()*22)*S; p.vy = -(35 + Math.random()*95)*S;
  p.max = 2.6 + Math.random()*3.4; p.size = (3 + Math.random()*5)*Math.max(S, 0.8)*(Math.random() < .08 ? 2 : 1);
  p.life = warm ? Math.random() : 0; p.seed = Math.random()*100;
  if (warm){ const age = p.life*p.max; p.x += p.vx*age; p.y += p.vy*age; }
}
function burstAt(x, y, n){   // a short burst from the seal: the "it caught" moment
  for (let k = 0, i = 0; i < NSP && k < n; i++){
    const p = SP[(i + burstOff) % NSP]; k++;
    p.x = x + (Math.random() - .5)*60*S; p.y = y + (Math.random() - .5)*30*S;
    p.vx = (Math.random() - .5)*140*S; p.vy = -(90 + Math.random()*170)*S;
    p.max = 1.4 + Math.random()*1.8; p.size = (4 + Math.random()*6)*Math.max(S, 0.8); p.life = 0;
  }
  burstOff = (burstOff + n) % NSP;
}
let spInit = false, lastT = 0, lastSy = 0, burstOff = 0;
function updateSparks(t, sy, cx, cy, bw, bh, rate, alive){
  const dt = Math.min(0.05, Math.max(0, t - lastT)); lastT = t;
  const dS = sy - lastSy; lastSy = sy;
  if (!spInit){ spInit = true; SP.forEach(p => spawn(p, cx, cy, bw, bh, true)); }
  const n = Math.round((mob ? 90 : 160)*rate);
  for (let i = 0; i < NSP; i++){
    const p = SP[i];
    p.life += dt/p.max;
    if (p.life >= 1){ if (i < n && alive) spawn(p, cx, cy, bw, bh, false); else { spLife[i] = 1; continue; } }
    p.vx += Math.sin(t*2.1 + p.seed)*28*S*dt; p.vx *= 0.985;
    p.x += p.vx*dt; p.y += p.vy*dt - dS*0.35;
    spPos[i*3] = p.x - vw/2; spPos[i*3+1] = vh/2 - p.y; spPos[i*3+2] = 0;
    spLife[i] = p.life; spSize[i] = p.size;
  }
  spGeo.attributes.position.needsUpdate = spGeo.attributes.aLife.needsUpdate = spGeo.attributes.aSize.needsUpdate = true;
  spMat.uniforms.uPx.value = dpr;
}

// ---------- 3D bag: full 360° model (front photo, back art, gusset sides, crimped top) ----------
const BAG_W = 874, BAG_H = 978, BAG_D = 340;
const bag = new THREE.Group(); const tiltG = new THREE.Group(); bag.add(tiltG); scene.add(bag);
let bagMesh = null; const bagMats = [];
function paper(w, h, base, seed){
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  let s = seed; const rnd = () => (s = (s*16807) % 2147483647) / 2147483647;
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < w*h/30; i++){ const v = rnd() < 0.5 ? 255 : 0; x.fillStyle = `rgba(${v},${v},${v},${0.02 + rnd()*0.035})`; x.fillRect(rnd()*w, rnd()*h, 1 + rnd()*2, 1 + rnd()*2); }
  for (let i = 0; i < 26; i++){
    let px = rnd()*w, py = rnd()*h; x.beginPath(); x.moveTo(px, py);
    for (let j = 0; j < 4; j++){ px += (rnd()-.5)*w*0.35; py += (rnd()-.5)*h*0.18; x.lineTo(px, py); }
    x.strokeStyle = `rgba(255,255,255,${0.025 + rnd()*0.04})`; x.lineWidth = 1 + rnd()*2; x.stroke();
    x.translate(1.5, 1.5); x.strokeStyle = `rgba(0,0,0,${0.12 + rnd()*0.1})`; x.stroke(); x.setTransform(1,0,0,1,0,0);
  }
  return [c, x];
}
const tx = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
{
  const PAPER = '#1d1b19';
  const [fc, fx] = paper(874, 978, PAPER, 11); if (imSaco) fx.drawImage(imSaco, 0, 0, 874, 978);
  const [bc, bx] = paper(874, 978, PAPER, 23); if (imBack) bx.drawImage(imBack, 0, 0, 874, 978);
  const [sc, sx] = paper(340, 978, '#191715', 37);
  const g = sx.createLinearGradient(0, 0, 340, 0); g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(0.47,'rgba(0,0,0,.35)'); g.addColorStop(0.5,'rgba(255,255,255,.06)'); g.addColorStop(0.53,'rgba(0,0,0,.25)'); g.addColorStop(1,'rgba(0,0,0,0)');
  sx.fillStyle = g; sx.fillRect(0, 0, 340, 978);
  sx.fillStyle = '#ff5a1f'; sx.save(); sx.translate(170, 520); sx.rotate(-Math.PI/2); sx.font = `58px ${DFQ}`; sx.textAlign = 'center'; sx.fillText('FOGO FÁCIL', 0, 20); sx.restore();
  const [tc] = paper(874, 340, '#161412', 51);
  const mat = (map, r = 0.86) => { const m = new THREE.MeshStandardMaterial({ map, roughness:r, metalness:0, envMapIntensity:0.55, transparent:true }); bagMats.push(m); return m; };
  const side = tx(sc);
  const mats = [mat(side), mat(side), mat(tx(tc)), mat(tx(tc)), mat(tx(fc), 0.8), mat(tx(bc))];
  const geo = new THREE.BoxGeometry(BAG_W, BAG_H, BAG_D, 48, 64, 20), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++){
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const nx = x/(BAG_W/2), ny = y/(BAG_H/2), nz = z/(BAG_D/2);
    const top = sstep(0.72, 1.0, ny);
    const pill = (1 - nx*nx)**0.7 * (1 - Math.max(0, ny)**6) * (0.8 + 0.2*(1 - ny*ny));
    z = z*(1 - 0.9*top) + Math.sign(z)*Math.abs(nz)*BAG_D*0.13*pill*(1 - top);
    const crease = (1 - Math.abs(nz))*Math.abs(nx)**8;
    x = x - Math.sign(x)*BAG_D*0.16*crease*(1 - top)*(ny > -0.92 ? 1 : 0.3);
    x *= 1 - 0.03*top; y += -8*Math.abs(nx)**4*top;
    p.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  bagMesh = new THREE.Mesh(geo, mats); bagMesh.renderOrder = 1; tiltG.add(bagMesh);
}
// the "Acenda aqui" seal lights up: an additive glow pinned to the front of the bag
const SEAL = new THREE.Vector3(38, 34, 222);
const sealMat = new THREE.MeshBasicMaterial({ map: radial([[0,'rgba(255,210,140,1)'],[.18,'rgba(255,140,50,.9)'],[.45,'rgba(255,90,31,.35)'],[1,'rgba(255,60,10,0)']]), transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, opacity:0 });
const seal = new THREE.Mesh(unitPlane, sealMat); seal.position.copy(SEAL); seal.scale.set(420, 420, 1); seal.renderOrder = 2; tiltG.add(seal);

// ---------- drag to spin, and the bag leaning toward the mouse (interpolated, never snapped) ----------
let dragYaw = 0, dragV = 0, dragging = false, lastX = 0, mTX = 0, mTY = 0, mX = 0, mY = 0, opac = 0;
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
const overBag = e => { if (opac < 0.5) return false; ndc.set(e.clientX/vw*2 - 1, -(e.clientY/vh)*2 + 1); ray.setFromCamera(ndc, camera); return ray.intersectObject(bagMesh).length > 0; };
on(window, 'pointermove', e => { if (e.pointerType !== 'mouse' || RM) return; mTX = e.clientX/vw*2 - 1; mTY = e.clientY/vh*2 - 1; });
on(document, 'mouseleave', () => { mTX = mTY = 0; });
on(window, 'pointerdown', e => {
  if (e.button > 0 || (e.target.closest && e.target.closest('a,button,#drawer'))) return;
  if (!overBag(e)) return;
  dragging = true; lastX = e.clientX; dragV = 0; document.body.style.cursor = 'grabbing';
});
on(window, 'pointermove', e => {
  if (dragging){ const dx = e.clientX - lastX; lastX = e.clientX; dragYaw += dx*0.008; dragV = dx*0.008; }
  else if (e.pointerType === 'mouse' && !(e.target.closest && e.target.closest('a,button,#drawer'))) document.body.style.cursor = overBag(e) ? 'grab' : '';
});
const stopDrag = () => { if (!dragging) return; dragging = false; document.body.style.cursor = ''; };
on(window, 'pointerup', stopDrag); on(window, 'pointercancel', stopDrag);

// ---------- poses: hero → como funciona (scrubbed) → números ----------
const lp = (a, b, t) => ({ x:mix(a.x,b.x,t), y:mix(a.y,b.y,t), h:mix(a.h,b.h,t), yaw:mix(a.yaw,b.yaw,t) });
function comoPose(P, p){
  if (RM) p = p < 0.36 ? 0.2 : p < 0.66 ? 0.5 : 0.85;       // reduced motion: three still poses
  let q = lp(P.hero, P.c1, sstep(0.00, 0.14, p));
  q = lp(q, P.c2, sstep(0.30, 0.44, p));
  q = lp(q, P.c3, sstep(0.60, 0.74, p));
  return q;
}
function resize(){
  measure();
  renderer.setPixelRatio(dpr); renderer.setSize(vw, vh);
  camera.aspect = vw/vh; camera.far = CAMZ + 5000; camera.position.set(0,0,CAMZ); camera.updateProjectionMatrix();
  page.scale.setScalar(KZ);
}
resize();
let rt; on(window, 'resize', () => { clearTimeout(rt); rt = setTimeout(resize, 120); });

const v3 = new THREE.Vector3();
let cleared = false, lastBurst = FF.burst, firstFrame = true;
function frame(){
  const now = performance.now(), t = now/1000;
  const P = mob ? FF.poses.mob : FF.poses.desk;
  let pose = comoPose(P, FF.como);
  pose = lp(pose, P.num, FF.num);
  const o = clamp(FF.intro*(1 - FF.gone)*(mob ? 1 - FF.num : 1), 0, 1);
  opac = o;
  const sy = FF.lenis ? FF.lenis.animatedScroll : scrollY;
  if (o < 0.004 && !firstFrame){
    if (!cleared){ renderer.clear(); cleared = true; }
    return;
  }
  cleared = false;

  if (!dragging){ dragYaw += dragV; dragV *= 0.94; }
  const bagH = pose.h*vh*(0.96 + 0.04*FF.intro), bagW = bagH*BAG_W/BAG_H;
  const bs = bagH/BAG_H, z = BAG_W/2*bs + 30, M = CAMZ/(CAMZ - z);
  const cx = pose.x*vw, cy = pose.y*vh;
  bag.position.set((cx - vw/2)/M, (vh/2 - cy)/M, z);
  bag.scale.setScalar(bs/M);
  mX += (mTX - mX)*0.06; mY += (mTY - mY)*0.06;
  bag.rotation.y = pose.yaw + dragYaw + mX*0.22 + (RM ? 0 : 0.03*Math.sin(t*0.8));
  tiltG.rotation.z = -0.05 - mX*0.03; tiltG.rotation.x = 0.05 + mY*0.1;
  bagMats.forEach(m => m.opacity = o);
  bag.visible = o > 0.01;

  // heat: the seal glows during "acenda", the embers swell during "espere o carvão pegar"
  const p = FF.como, boost = sstep(0.30, 0.42, p)*(1 - sstep(0.62, 0.74, p)), heat = sstep(0.62, 0.74, p)*(1 - FF.num*0.5);
  const fl = RM ? 0.6 : 0.55 + 0.25*Math.sin(t*1.7) + 0.13*Math.sin(t*4.3 + 1) + 0.07*Math.sin(t*9.1 + 2);
  sealMat.opacity = o*FF.seal*(0.55 + 0.35*fl + 0.5*boost)*(1 - 0.35*heat);
  seal.visible = sealMat.opacity > 0.01;

  shadow.material.opacity = 0.7*o;
  shadow.position.set(cx + 10*S - vw/2, vh/2 - (cy + bagH*0.49), 3); shadow.scale.set(bagW*1.25, bagW*0.22, 1);
  glow.material.opacity = o*(0.75 + 0.3*fl)*(1 + 0.4*heat);
  glow.position.set(cx - vw/2, vh/2 - cy, 2); glow.scale.set(bagW*2.1, bagH*1.5, 1);
  under.material.opacity = o*(0.35 + 0.45*fl)*(1 + 0.9*heat);
  under.position.set(cx - vw/2, vh/2 - (cy + bagH*0.47), 4);
  under.scale.set(bagW*1.5*(0.92 + 0.12*fl)*(1 + 0.25*heat), bagW*0.42*(0.9 + 0.15*fl)*(1 + 0.4*heat), 1);

  sparks.visible = !RM && o > 0.02;
  spMat.uniforms.uO.value = o;
  if (!RM){
    bag.updateMatrixWorld(true);
    if (FF.burst !== lastBurst){
      lastBurst = FF.burst;
      v3.copy(SEAL); bagMesh.localToWorld(v3); v3.project(camera);
      burstAt((v3.x + 1)/2*vw, (1 - v3.y)/2*vh, mob ? 30 : 46);
    }
    updateSparks(t, sy, cx, cy, bagW, bagH, (0.35 + 0.65*FF.seal)*(1 + 0.6*heat), o > 0.3);
  }
  renderer.render(scene, camera);
  if (firstFrame){ firstFrame = false; (window as any).__ffReady = true; }
}
gsap.ticker.add(frame);

// the bag arrives after the text: fade in, then the seal catches (sync: sparks burst at the glow's peak)
let intro;
if (FF.introPlay && !RM){
  intro = gsap.timeline()
    .to(FF, { intro:1, duration:0.5, ease:'out' }, 0)
    .to(FF, { seal:1, duration:0.9, ease:'inOut' }, 0.2)
    .call(() => { FF.burst++; }, null, 0.2 + 0.9*0.8);
} else { FF.intro = 1; FF.seal = 1; }

return () => {
  gsap.ticker.remove(frame); intro && intro.kill(); off.forEach(f => f()); clearTimeout(rt);
  renderer.dispose(); pmrem.dispose();
  scene.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; (Array.isArray(m) ? m : m ? [m] : []).forEach(x => { x.map && x.map.dispose(); x.dispose(); }); });
};
}
