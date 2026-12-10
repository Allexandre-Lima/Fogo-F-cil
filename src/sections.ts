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

  // nome gigante do drink ao fundo do copo (letras entram de dentro de uma máscara)
  const view = sec.querySelector('.drink-view') as HTMLElement;
  const word = document.createElement('div'); word.className = 'drink-word'; word.setAttribute('aria-hidden', 'true'); view.prepend(word);
  const pulse = document.createElement('div'); pulse.className = 'drink-pulse'; pulse.setAttribute('aria-hidden', 'true'); view.prepend(pulse);
  const letters = (txt: string) => `<span class="w">${[...txt].map(c => `<span class="c">${c === ' ' ? '&nbsp;' : c}</span>`).join('')}</span>`;
  // indicador da aba ativa: barra que desliza entre as abas
  const bar = document.createElement('span'); bar.className = 'tab-bar'; bar.setAttribute('aria-hidden', 'true'); tabs.append(bar);
  const moveBar = (b: HTMLElement, instant: boolean) => {
    const tr = (tabs as HTMLElement).getBoundingClientRect(), br = b.getBoundingClientRect(); const mobile = matchMedia('(max-width: 819px)').matches;
    const to = mobile ? { x: br.left - tr.left + (tabs as HTMLElement).scrollLeft, y: br.bottom - tr.top - 2, width: br.width, height: 2 } : { x: -18, y: br.top - tr.top + br.height * 0.18, width: 3, height: br.height * 0.64 };
    instant || reduced ? gsap.set(bar, to) : gsap.to(bar, { ...to, duration: 0.45, ease: 'power3.inOut' });
  };

  DRINKS.forEach((d, i) => {
    const li = document.createElement('li'); const b = document.createElement('button'); b.setAttribute('role', 'tab'); b.dataset.id = d.id;
    const label = d.aba || d.nome.toUpperCase();
    b.innerHTML = `<span class="t" data-t="${label}">${label}</span><small>${d.sub || d.origem.toUpperCase()}</small>`; b.addEventListener('click', () => select(d.id)); li.append(b); tabs.append(li);
  });
  addEventListener('resize', () => { const on = tabs.querySelector<HTMLElement>('[aria-selected="true"]'); if (on) moveBar(on, true); });

  const recipeHTML = (d: typeof DRINKS[number]) => `<h3 class="anim">${d.nome}</h3><div class="meta anim"><span>${d.origem.toUpperCase()}</span><span>${d.tempo.toUpperCase()}</span></div>
      <p class="combina anim">Combina com <b>${d.combina.toLowerCase()}</b></p>
      <h4 class="anim">INGREDIENTES</h4><ul>${d.ingredientes.map(x => `<li class="anim">${x}</li>`).join('')}</ul>
      <h4 class="anim">PREPARO</h4><ol>${d.passos.map(x => `<li class="anim">${x}</li>`).join('')}</ol>`;
  let busyTl: gsap.core.Timeline | null = null;
  function select(id: DrinkId, first = false) {
    if (id === cur) return; const d = DRINKS.find(x => x.id === id)!; const prevId = cur; const prev = prevId ? models.get(prevId)! : null; const next = models.get(id)!; cur = id;
    const idx = DRINKS.findIndex(x => x.id === id), pIdx = prevId ? DRINKS.findIndex(x => x.id === prevId) : idx; const dir = idx >= pIdx ? 1 : -1;
    const btn = tabs.querySelector<HTMLElement>(`[data-id="${id}"]`)!;
    tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', String(b === btn)));
    moveBar(btn, first);
    sec.style.setProperty('--tint', d.cor); sec.style.setProperty('--acc', d.tinta);
    meta.textContent = `${d.tempo.toUpperCase()} DE PREPARO · ARRASTE PARA GIRAR`;
    const nome = (d.aba || d.nome).toUpperCase();
    if (first || reduced) {
      recipe.innerHTML = recipeHTML(d); word.innerHTML = letters(nome);
      models.forEach(m => { m.visible = m === next; m.position.x = 0; m.scale.setScalar(1); }); return;
    }
    busyTl?.progress(1);
    const tl = busyTl = gsap.timeline();
    // 1) nome ao fundo: letras antigas sobem, novas entram de baixo
    const oldW = word.querySelector('.w'); word.insertAdjacentHTML('beforeend', letters(nome)); const newW = word.lastElementChild!;
    if (oldW) tl.to(oldW.querySelectorAll('.c'), { yPercent: -110, duration: 0.3, ease: 'power2.in', stagger: 0.012, onComplete: () => oldW.remove() }, 0);
    tl.fromTo(newW.querySelectorAll('.c'), { yPercent: 110 }, { yPercent: 0, duration: 0.7, ease: 'expo.out', stagger: 0.022 }, 0.18);
    // 2) copo: o atual sai girando para o lado, o novo entra girando do outro lado
    if (prev) tl.to(prev.position, { x: -0.9 * dir, duration: 0.32, ease: 'power2.in' }, 0)
      .to(prev.scale, { x: 0.8, y: 0.8, z: 0.8, duration: 0.32, ease: 'power2.in', onComplete: () => { prev.visible = false; prev.position.x = 0; prev.scale.setScalar(1); } }, 0)
      .to(prev.rotation, { z: 0.25 * dir, duration: 0.32, ease: 'power2.in', onComplete: () => { prev.rotation.z = 0; } }, 0);
    tl.call(() => { next.visible = true; }, [], 0.26)
      .fromTo(next.position, { x: 0.9 * dir }, { x: 0, duration: 0.9, ease: 'expo.out' }, 0.26)
      .fromTo(next.scale, { x: 0.8, y: 0.8, z: 0.8 }, { x: 1, y: 1, z: 1, duration: 0.9, ease: 'expo.out' }, 0.26)
      .fromTo(next.rotation, { z: -0.25 * dir }, { z: 0, duration: 0.9, ease: 'expo.out' }, 0.26)
      .fromTo(spin, { v: -Math.PI * 1.1 * dir }, { v: 0, duration: 1.1, ease: 'expo.out' }, 0.26);
    // 3) pulso de luz atrás do copo, na cor do drink
    tl.fromTo(pulse, { scale: 0.6, opacity: 0.9 }, { scale: 1.6, opacity: 0, duration: 0.9, ease: 'power2.out' }, 0.3);
    // 4) receita: conteúdo sai rápido, cartão ajusta a altura sem pulo, conteúdo novo entra escalonado
    const h0 = recipe.offsetHeight;
    tl.to(recipe.querySelectorAll('.anim'), { opacity: 0, y: -8, duration: 0.16, ease: 'power2.in', stagger: 0.008 }, 0)
      .call(() => {
        recipe.innerHTML = recipeHTML(d); recipe.style.height = 'auto'; const h1 = recipe.offsetHeight;
        gsap.fromTo(recipe, { height: h0 }, { height: h1, duration: 0.4, ease: 'power3.inOut', clearProps: 'height' });
        gsap.fromTo(recipe.querySelectorAll('.anim'), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.42, ease: 'power3.out', stagger: (i: number) => i * 0.032 + (i % 3) * 0.006, delay: 0.08 });
      }, [], 0.24);
  }
  const spin = { v: 0 };
  select(DRINKS[0].id, true);
  // entrada do cartão da receita (tipo pop-up) quando a seção aparece
  if (!reduced) {
    gsap.set(recipe, { clipPath: 'inset(0% 0% 100% 0% round 24px)', y: 28, scale: 0.96, transformOrigin: '50% 100%' });
    gsap.set(recipe.querySelectorAll('.anim'), { opacity: 0, y: 12 });
    gsap.timeline({ scrollTrigger: { trigger: recipe, start: 'top 82%', once: true } })
      .to(recipe, { clipPath: 'inset(0% 0% 0% 0% round 24px)', y: 0, scale: 1, duration: 0.8, ease: 'expo.out' })
      .to(recipe.querySelectorAll('.anim'), { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out', stagger: 0.04 }, 0.25);
  }

  return (t: number) => {
    if (!visible) return; if (!dragging) { vel *= 0.94; drag += vel; }
    const m = cur ? models.get(cur)! : null; if (m) { m.rotation.y = (reduced ? 0.3 : t * 0.35) + drag + spin.v; pivot.position.y = reduced ? 0 : Math.sin(t * 1.2) * 0.02; }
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
