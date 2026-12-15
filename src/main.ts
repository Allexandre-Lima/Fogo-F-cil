import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { LoadingManager, TextureLoader } from 'three';
import { Stage, STATES, StateKey, measureAnton, frame } from './stage';
import { initDrinks, initPlaylists } from './sections';
import { waLink } from './data';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll<HTMLAnchorElement>('.js-wa').forEach(a => a.href = waLink(a.dataset.msg || ''));

// pré-loading do pavio (index.html): to(a, b) = etapa atual começa em a e pode avançar sozinha até perto de b
type Veil = { to: (a: number, b: number) => void; done: () => void; gone: Promise<void> };
const V = (window as any).__veil as Veil | undefined;
const idle = (ms = 0) => new Promise<void>(ok => setTimeout(() => 'requestIdleCallback' in window ? requestIdleCallback(() => ok(), { timeout: 2000 }) : ok(), ms));

const loadImg = (src: string) => new Promise<HTMLImageElement>((ok, err) => { const i = new Image(); i.onload = () => ok(i); i.onerror = err; i.src = src; });

// posições dos elementos da frente (coordenadas de projeto)
const SOLID = { d: { s1: [935, 600, 132], s3: [55, 700, 92] }, m: { s1: [20, 365, 56], s3: [20, 300, 60] } };

async function boot() {
  // deixa o navegador pintar o pré-loading antes do trabalho pesado começar
  await new Promise(ok => requestAnimationFrame(() => setTimeout(ok, 0)));
  V?.to(0.35, 0.5);
  gsap.registerPlugin(ScrollTrigger);
  // texturas de cor do saco: o progresso do pavio acompanha cada arquivo
  const mgr = new LoadingManager(); const texReady = new Promise<void>(ok => { mgr.onLoad = () => ok(); });
  mgr.onProgress = (_u, n, t) => V?.to(0.35 + 0.35 * n / t, 0.72);
  const stage = new Stage(document.getElementById('stage') as HTMLCanvasElement, new TextureLoader(mgr));
  const grelha = loadImg('./img/grelha.webp');
  await Promise.all([document.fonts.load('100px Anton'), document.fonts.load('400 20px "Archivo Narrow"'), document.fonts.load('600 20px "Archivo Narrow"'),
    Promise.race([texReady, new Promise(ok => setTimeout(ok, 6000))])]);
  measureAnton();
  await stage.build(await grelha);
  const nav = document.getElementById('nav')!; const wrap = document.getElementById('stage-wrap')!; const screens = [...document.querySelectorAll<HTMLElement>('.screen')];
  const hit = document.querySelector<HTMLButtonElement>('.word-hit')!; const sticky = document.querySelector('.sticky-cta')!;

  const layoutFront = () => {
    const f = frame(); const fw = f.mobile ? 390 : 1440, fh = f.mobile ? 844 : 900; const set = f.mobile ? SOLID.m : SOLID.d;
    screens.forEach((s, i) => { s.style.width = fw + 'px'; s.style.height = fh + 'px'; s.dataset.i = String(i); s.style.transform = `translate(${f.OX}px, ${f.OY + i * f.vh}px) scale(${f.S})`; });
    (Object.keys(set) as (keyof typeof set)[]).forEach(k => { const el = document.querySelector<HTMLElement>(`.${k} .solid`)!; const [x, y, size] = set[k]; el.style.left = x + 'px'; el.style.top = y + 'px'; el.style.fontSize = size + 'px'; });
    Object.assign(hit.style, f.mobile ? { left: '15px', top: '230px', width: '360px', height: '140px' } : { left: '110px', top: '300px', width: '1230px', height: '310px' });
  };
  layoutFront();

  // ---- troca ACENDE ↔ BRASA (timeline 1,35 s, troca do saco aos 0,43 s) ----
  let busy = false; let lastSwitch = performance.now();
  const navX = () => { const r = nav.getBoundingClientRect(); return (r.left + r.width * 0.5) / innerWidth; };
  function toggle() {
    if (busy) return; busy = true; lastSwitch = performance.now();
    const to: StateKey = stage.cur === 'A' ? 'B' : 'A';
    if (reduced) { stage.cur = to; stage.next = to === 'A' ? 'B' : 'A'; stage.applyHero(stage.cur, stage.next); stage.heroBrasa = STATES[to].brasa; nav.classList.toggle('on-brasa', to === 'B'); busy = false; return; }
    stage.next = to; stage.applyHero(stage.cur, to);
    const o = { pw: 0 }; let navDone = false;
    const tl = gsap.timeline({ onComplete: () => { stage.cur = to; stage.next = to === 'A' ? 'B' : 'A'; stage.applyHero(stage.cur, stage.next); stage.pw = 0; busy = false; } });
    tl.to(o, { pw: 1, duration: 1.35, ease: 'power2.inOut', onUpdate: () => { stage.pw = o.pw; const edge = 1.12 - 1.24 * o.pw; if (!navDone && edge < navX()) { navDone = true; nav.classList.toggle('on-brasa', to === 'B'); } } }, 0);
    tl.to(stage, { slide: -1, duration: 0.43, ease: 'power3.in' }, 0);
    tl.add(() => { stage.slide = 1; stage.heroBrasa = STATES[to].brasa; }, 0.43);
    tl.to(stage, { slide: 0, duration: 0.85, ease: 'power3.out' }, 0.45);
  }
  hit.addEventListener('click', toggle);

  // ---- scroll ----
  let scrollY = window.scrollY;
  const lenis = reduced ? null : new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });
  lenis?.on('scroll', (e: any) => { scrollY = e.scroll; ScrollTrigger.update(); });
  if (!lenis) addEventListener('scroll', () => { scrollY = window.scrollY; }, { passive: true });
  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const id = a.getAttribute('href')!; if (id.length < 2) return; const t = document.querySelector(id); if (!t) return; e.preventDefault(); lenis ? lenis.scrollTo(t as HTMLElement, { offset: id === '#topo' ? 0 : -10, duration: 1.4 }) : t.scrollIntoView(); }));

  // redimensionar refaz 9 canvases de tela inteira: espera o fim do gesto e, no celular, ignora a barra de
  // endereço aparecendo e sumindo (só a altura muda um pouco; o canvas já ocupa 100vh pelo CSS)
  let rw = innerWidth, rh = innerHeight, rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = window.setTimeout(() => {
    if (innerWidth === rw && Math.abs(innerHeight - rh) < 160 && matchMedia('(pointer: coarse)').matches) return;
    rw = innerWidth; rh = innerHeight; stage.resize(); layoutFront(); ScrollTrigger.refresh(); }, 150); });

  // títulos: cada linha sobe de dentro de uma máscara
  document.querySelectorAll<HTMLElement>('.after .h').forEach(h => {
    h.innerHTML = h.innerHTML.split(/<br\s*\/?>/i).map(l => `<span class="ln"><span class="ln-i">${l}</span></span>`).join('');
  });
  // pontos de venda: 25 acesos + 1 vazio ("o próximo pode ser o seu")
  document.querySelectorAll<HTMLElement>('.pins').forEach(box => { box.innerHTML = '<i></i>'.repeat(25) + '<i class="you"></i>'; });

  // revelações das seções (entrada coreografada: título, depois conteúdo)
  if (!reduced) document.querySelectorAll<HTMLElement>('.after .sec').forEach(sec => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top 75%', once: true }, defaults: { ease: 'power3.out' } });
    const kick = sec.querySelector('.kicker'); if (kick) tl.from(kick, { opacity: 0, y: 12, duration: 0.5 }, 0);
    const lines = sec.querySelectorAll('.h .ln-i');
    if (lines.length) tl.from(lines, { yPercent: 105, duration: 0.9, ease: 'expo.out', stagger: 0.08 }, 0.05);
    const items = sec.querySelectorAll('.steps li, .tt, .link-arrow, .drinks-ui, .pl, .pl-note, .buy-card, .resell-copy > p, .resell-facts li, .resell .btn, .resell .fine, .big-lbl');
    if (items.length) tl.from(items, { opacity: 0, y: 24, duration: 0.7, stagger: (i: number) => i * 0.06 + (i % 2) * 0.015, clearProps: 'transform,opacity' }, 0.25);
    const pins = sec.querySelectorAll('.pins i:not(.you)');
    if (pins.length) tl.from(pins, { scale: 0.4, opacity: 0.15, duration: 0.35, ease: 'back.out(2)', stagger: { each: 0.03, from: 'random' } }, 0.6);
  });
  // brilho do cartão do WhatsApp: segue o ponteiro com atraso (lerp), só com mouse
  if (!reduced && matchMedia('(hover: hover) and (pointer: fine)').matches) document.querySelectorAll<HTMLElement>('.buy-card.hot').forEach(card => {
    const g = card.querySelector<HTMLElement>('.glow')!; const p = { x: 0, y: 0 }; const tx = gsap.quickTo(g, 'x', { duration: 0.6, ease: 'power3.out' }); const ty = gsap.quickTo(g, 'y', { duration: 0.6, ease: 'power3.out' });
    card.addEventListener('pointerenter', e => { const r = card.getBoundingClientRect(); p.x = e.clientX - r.left; p.y = e.clientY - r.top; gsap.set(g, { x: p.x, y: p.y }); card.classList.add('lit'); });
    card.addEventListener('pointermove', e => { const r = card.getBoundingClientRect(); tx(e.clientX - r.left); ty(e.clientY - r.top); });
    card.addEventListener('pointerleave', () => card.classList.remove('lit'));
  });
  // marquee do rodapé só anda quando está na tela
  const foot = document.querySelector<HTMLElement>('.foot');
  if (foot) new IntersectionObserver(([e]) => foot.classList.toggle('off', !e.isIntersecting)).observe(foot);

  // vídeo do TikTok: o player oficial só carrega no clique
  document.querySelectorAll<HTMLElement>('.tt').forEach(fig => fig.querySelector('button')!.addEventListener('click', () => {
    const f = document.createElement('iframe'); f.src = `https://www.tiktok.com/player/v1/${fig.dataset.id}?autoplay=1&loop=1&music_info=0&description=0&rel=0`;
    f.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture'; f.title = 'Vídeo do TikTok: saco Fogo Fácil acendendo'; fig.replaceChildren(f);
  }, { once: true }));
  // contador de pontos de venda
  document.querySelectorAll<HTMLElement>('.count').forEach(el => { const to = +el.dataset.to!; if (reduced) return; el.textContent = '0'; const o = { v: 0 };
    const plus = el.parentElement!.querySelector('i'); if (plus) gsap.set(plus, { scale: 0.5, opacity: 0, transformOrigin: '20% 80%' });
    gsap.to(o, { v: to, duration: 1.4, ease: 'power2.out', onUpdate: () => { el.textContent = String(Math.round(o.v)); },
      onComplete: () => { if (plus) gsap.to(plus, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2.4)' }); },
      scrollTrigger: { trigger: el, start: 'top 80%', once: true } }); });

  const drinks = initDrinks(); initPlaylists();
  const front = document.getElementById('front')!;
  // compila o palco inteiro e desenha o primeiro quadro ainda por baixo do véu
  V?.to(0.75, 0.97); await stage.warmup();
  const t0 = performance.now(); let prev = t0;
  function raf(now: number) {
    lenis?.raf(now);
    const vh = innerHeight; const t = (now - t0) / 1000; const sc = scrollY / vh;
    const lift = Math.max(0, scrollY - 3 * vh); wrap.style.transform = lift ? `translate3d(0, ${-lift}px, 0)` : '';
    const sy = Math.min(scrollY, 3 * vh);
    front.style.transform = `translate3d(0, ${-sy}px, 0)`;
    if (lift < vh * 1.05) { stage.render(sy, t); stage.perf(now - prev); }
    prev = now;
    // a troca automática espera o 3D dos drinks terminar de montar em segundo plano (são tarefas de até 0,25 s no celular)
    if (!reduced && !busy && sc < 0.25 && now - lastSwitch > 4000 && !drinks.building()) toggle();
    nav.classList.toggle('scrolled', sc > 3.6);
    if (sc > 0.5 && stage.cur === 'B' && !busy && nav.classList.contains('on-brasa')) nav.classList.remove('on-brasa');
    if (sc < 0.5 && stage.cur === 'B' && !busy) nav.classList.add('on-brasa');
    sticky.classList.toggle('show', sc > 3.8 && scrollY < document.documentElement.scrollHeight - vh * 1.6);
    drinks.tick(t);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);
  // ACENDE fica parado uns segundos depois da ignição antes da primeira troca
  lastSwitch = performance.now() + 900; V?.done();
  // depois da revelação: relevo do papel e, no tempo ocioso, o 3D dos drinks
  (V?.gone ?? Promise.resolve()).then(() => { stage.saco.loadDetail(); idle(1200).then(drinks.start); });
  (window as any).__stage = stage; if (import.meta.env.DEV) (window as any).__gsap = gsap; (window as any).__toggle = toggle; (window as any).__lenis = lenis;
  setTimeout(() => ((window as any).__done = true), 600);
}
boot().catch(e => { console.error(e); V?.done(); });
