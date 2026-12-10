// Seções abaixo do bloco principal: drinks (3D + receita) e playlists (acordeão + Spotify).
import * as THREE from 'three';
import { gsap } from 'gsap';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createDrink, DrinkId } from './three/drinks';
import { DRINKS, PLAYLISTS } from './data';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initDrinks() {
  const sec = document.getElementById('drinks')!; const tabs = sec.querySelector('.drink-tabs')!; const recipe = sec.querySelector('.recipe') as HTMLElement; const meta = sec.querySelector('.drink-meta') as HTMLElement;
  const canvas = document.getElementById('drink3d') as HTMLCanvasElement;
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); r.outputColorSpace = THREE.SRGBColorSpace; r.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene(); scene.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture;
  const dl = new THREE.DirectionalLight('#fff', 2.2); dl.position.set(-0.6, 1, 0.9); scene.add(dl); const fl = new THREE.DirectionalLight('#fff', 1.1); fl.position.set(0.7, 0.6, -1); scene.add(fl);
  const rim = new THREE.PointLight('#ff6a1a', 6, 8, 1.5); rim.position.set(1.2, 0.4, -1); scene.add(rim);
  const cam = new THREE.PerspectiveCamera(22, 1, 0.01, 50); cam.position.set(0, 0.6, 4.4); cam.lookAt(0, 0.02, 0);
  const pivot = new THREE.Group(); scene.add(pivot);
  const models = new Map<DrinkId, THREE.Group>(); DRINKS.forEach(d => { const m = createDrink(d.id); m.visible = false; models.set(d.id, m); pivot.add(m); });
  let cur: DrinkId | null = null; let visible = false; let drag = 0, vel = 0, lastX = 0, dragging = false;
  const resize = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '100px' }).observe(canvas);
  canvas.addEventListener('pointerdown', e => { dragging = true; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (!dragging) return; const dx = e.clientX - lastX; lastX = e.clientX; vel = dx * 0.012; drag += vel; });
  const end = () => { dragging = false; }; canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  canvas.style.touchAction = 'pan-y'; canvas.style.cursor = 'grab';

  DRINKS.forEach((d, i) => {
    const li = document.createElement('li'); const b = document.createElement('button'); b.setAttribute('role', 'tab'); b.dataset.id = d.id;
    b.innerHTML = `${d.aba || d.nome.toUpperCase()}<small>${d.sub || d.origem.toUpperCase()}</small>`; b.addEventListener('click', () => select(d.id)); li.append(b); tabs.append(li);
    if (i === 0) select(d.id, true);
  });
  function select(id: DrinkId, first = false) {
    if (id === cur) return; const d = DRINKS.find(x => x.id === id)!; const prev = cur ? models.get(cur)! : null; const next = models.get(id)!; cur = id;
    tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.id === id)));
    sec.style.setProperty('--tint', d.cor); sec.style.setProperty('--acc', d.tinta);
    meta.textContent = `${d.tempo.toUpperCase()} DE PREPARO · ARRASTE PARA GIRAR`;
    const html = `<h3 class="anim">${d.nome}</h3><div class="meta anim"><span>${d.origem.toUpperCase()}</span><span>${d.tempo.toUpperCase()}</span></div>
      <p class="combina anim">Combina com <b>${d.combina.toLowerCase()}</b></p>
      <h4 class="anim">INGREDIENTES</h4><ul class="anim">${d.ingredientes.map(x => `<li>${x}</li>`).join('')}</ul>
      <h4 class="anim">PREPARO</h4><ol class="anim">${d.passos.map(x => `<li>${x}</li>`).join('')}</ol>`;
    if (first || reduced) { recipe.innerHTML = html; next.visible = true; next.scale.setScalar(1); if (prev) prev.visible = false; return; }
    // saída curta, entrada com escalonamento (Emil: saída mais rápida que a entrada)
    gsap.to(recipe.querySelectorAll('.anim'), { opacity: 0, y: -6, duration: 0.14, ease: 'power2.in', stagger: 0.015, onComplete: () => {
      recipe.innerHTML = html; gsap.fromTo(recipe.querySelectorAll('.anim'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.32, ease: 'power3.out', stagger: 0.035 }); } });
    if (prev) gsap.to(prev.scale, { x: 0.85, y: 0.85, z: 0.85, duration: 0.18, ease: 'power2.in', onComplete: () => { prev.visible = false; } });
    next.visible = true; next.scale.setScalar(0.85); gsap.to(next.scale, { x: 1, y: 1, z: 1, duration: 0.5, delay: 0.12, ease: 'back.out(1.6)' });
    gsap.fromTo(pivot.rotation, { y: pivot.rotation.y - 0.9 }, { y: pivot.rotation.y, duration: 0.7, delay: 0.1, ease: 'power3.out' });
  }
  return (t: number) => {
    if (!visible) return; if (!dragging) { vel *= 0.94; drag += vel; }
    const m = cur ? models.get(cur)! : null; if (m) { m.rotation.y = (reduced ? 0.3 : t * 0.35) + drag; pivot.position.y = reduced ? 0 : Math.sin(t * 1.2) * 0.02; }
    r.render(scene, cam);
  };
}

export function initPlaylists() {
  const row = document.querySelector('.pl-row')!;
  const cards: HTMLElement[] = [];
  PLAYLISTS.forEach((p, i) => {
    const el = document.createElement('div'); el.className = 'pl'; el.tabIndex = 0; el.setAttribute('role', 'tab'); el.dataset.id = p.spotify;
    el.innerHTML = `<img class="cover" src="${p.capa}" alt="" loading="lazy" /><div class="shade"></div>
      <div class="player"></div>
      <div class="info"><span class="num">0${i + 1}</span><h3 class="name">${p.nome}</h3><p class="clima">${p.clima}</p>
      <a class="open" href="https://open.spotify.com/playlist/${p.spotify}" target="_blank" rel="noopener">ABRIR NO SPOTIFY ↗</a></div>`;
    el.addEventListener('click', () => select(i)); el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(i); } });
    row.append(el); cards.push(el);
  });
  function select(i: number) {
    cards.forEach((c, k) => { const on = k === i; c.classList.toggle('on', on); c.setAttribute('aria-selected', String(on));
      const pl = c.querySelector('.player')!;
      if (on && !pl.firstChild) { const f = document.createElement('iframe'); f.src = `https://open.spotify.com/embed/playlist/${c.dataset.id}?utm_source=generator&theme=0`; f.loading = 'lazy'; f.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture'; f.title = `Playlist ${PLAYLISTS[k].nome} no Spotify`; pl.append(f); }
    });
  }
  select(0);
}
