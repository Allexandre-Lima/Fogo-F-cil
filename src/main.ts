import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { Stage, STATES, StateKey, measureAnton, frame } from './stage';
import { initDrinks, initPlaylists } from './sections';
import { waLink } from './data';
gsap.registerPlugin(ScrollTrigger);

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll<HTMLAnchorElement>('.js-wa').forEach(a => a.href = waLink(a.dataset.msg || ''));

const loadImg = (src: string) => new Promise<HTMLImageElement>((ok, err) => { const i = new Image(); i.onload = () => ok(i); i.onerror = err; i.src = src; });

// posições dos elementos da frente (coordenadas de projeto)
const SOLID = { d: { s1: [935, 600, 132], s3: [55, 700, 92] }, m: { s1: [20, 365, 56], s3: [20, 300, 60] } };

async function boot() {
  await Promise.all([document.fonts.load('100px Anton'), document.fonts.load('400 20px "Archivo Narrow"'), document.fonts.load('600 20px "Archivo Narrow"')]);
  measureAnton();
  const stage = new Stage(document.getElementById('stage') as HTMLCanvasElement);
  await stage.build(await loadImg('./img/grelha.jpg'));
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

  addEventListener('resize', () => { stage.resize(); layoutFront(); ScrollTrigger.refresh(); });

  // revelações das seções (entrada coreografada: título, depois conteúdo)
  if (!reduced) document.querySelectorAll('.after .sec').forEach(sec => {
    const items = sec.querySelectorAll('.kicker, .h, .steps li, .tt, .link-arrow, .drinks-ui, .pl, .pl-note, .buy-card, .resell-copy > p, .resell-facts, .resell .btn');
    gsap.from(items, { opacity: 0, y: 24, duration: 0.7, ease: 'power3.out', stagger: 0.06, scrollTrigger: { trigger: sec, start: 'top 75%', once: true } });
  });

  // vídeo do TikTok: o player oficial só carrega no clique
  document.querySelectorAll<HTMLElement>('.tt').forEach(fig => fig.querySelector('button')!.addEventListener('click', () => {
    const f = document.createElement('iframe'); f.src = `https://www.tiktok.com/player/v1/${fig.dataset.id}?autoplay=1&loop=1&music_info=0&description=0&rel=0`;
    f.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture'; f.title = 'Vídeo do TikTok: saco Fogo Fácil acendendo'; fig.replaceChildren(f);
  }, { once: true }));
  // contador de pontos de venda
  document.querySelectorAll<HTMLElement>('.count').forEach(el => { const to = +el.dataset.to!; if (reduced) return; el.textContent = '0'; const o = { v: 0 };
    gsap.to(o, { v: to, duration: 1.4, ease: 'power2.out', onUpdate: () => { el.textContent = String(Math.round(o.v)); }, scrollTrigger: { trigger: el, start: 'top 80%', once: true } }); });

  const tickDrinks = initDrinks(); initPlaylists();
  const t0 = performance.now();
  function raf(now: number) {
    lenis?.raf(now);
    const vh = innerHeight; const t = (now - t0) / 1000; const sc = scrollY / vh;
    const lift = Math.max(0, scrollY - 3 * vh); wrap.style.transform = lift ? `translate3d(0, ${-lift}px, 0)` : '';
    const sy = Math.min(scrollY, 3 * vh);
    document.getElementById('front')!.style.transform = `translate3d(0, ${-sy}px, 0)`;
    if (lift < vh * 1.05) stage.render(sy, t);
    if (!reduced && !busy && sc < 0.25 && now - lastSwitch > 4000) toggle();
    nav.classList.toggle('scrolled', sc > 3.6);
    if (sc > 0.5 && stage.cur === 'B' && !busy && nav.classList.contains('on-brasa')) nav.classList.remove('on-brasa');
    if (sc < 0.5 && stage.cur === 'B' && !busy) nav.classList.add('on-brasa');
    sticky.classList.toggle('show', sc > 3.8 && scrollY < document.documentElement.scrollHeight - vh * 1.6);
    tickDrinks(t);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);
  document.getElementById('veil')!.classList.add('out');
  (window as any).__stage = stage; (window as any).__toggle = toggle; (window as any).__lenis = lenis;
  setTimeout(() => ((window as any).__done = true), 600);
}
boot();
