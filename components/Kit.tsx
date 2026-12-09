"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { gsap, useGSAP } from "@/lib/gsap";
import { FF, reduced } from "@/lib/motion";
import { DRINKS, PLAYLISTS, WA, type Drink, type Playlist } from "@/lib/site";
import { IconWA } from "./Icons";

type Open = { kind: "drink"; d: Drink } | { kind: "list"; p: Playlist } | null;
const GAP = [0, 0.08, 0.14, 0.18];   // shrinking gaps: a wave, not a metronome

export default function Kit() {
  const scope = useRef<HTMLElement>(null);
  const drawer = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState<Open>(null);
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // one entrance per group, once
  useGSAP(() => {
    const R = reduced();
    gsap.fromTo([".khead .eyebrow", ".khead h2"], { autoAlpha: 0, y: R ? 0 : 16 }, { autoAlpha: 1, y: 0, duration: R ? 0.2 : 0.5, ease: "out", scrollTrigger: { trigger: ".khead", start: "top 80%", once: true } });
    gsap.fromTo(".khead .lede", { autoAlpha: 0, y: R ? 0 : 8 }, { autoAlpha: 1, y: 0, duration: R ? 0.2 : 0.5, delay: R ? 0 : 0.12, ease: "out", scrollTrigger: { trigger: ".khead", start: "top 80%", once: true } });
    ["#drinks", "#lists"].forEach(g => {
      const cards = gsap.utils.toArray<HTMLElement>(`${g} .card`);
      const tl = gsap.timeline({ scrollTrigger: { trigger: g, start: "top 85%", once: true }, defaults: { ease: "out" } });
      cards.forEach((c, i) => tl.fromTo(c, { autoAlpha: 0, y: R ? 0 : i ? 8 : 16 }, { autoAlpha: 1, y: 0, duration: R ? 0.2 : 0.45 }, R ? 0 : GAP[i]));
    });
  }, { scope });

  const show = useCallback((o: Open, from: HTMLElement | null) => {
    trigger.current = from;
    setOpen(o); setVisible(true);
    if (o) history.replaceState(null, "", "#" + (o.kind === "drink" ? "drink-" + o.d.id : "playlist-" + o.p.slug));
    document.documentElement.style.overflow = "hidden"; FF.lenis?.stop();
    setTimeout(() => closeBtn.current?.focus({ preventScroll: true }), 30);
  }, []);
  const close = useCallback(() => {
    if (drawer.current) { drawer.current.style.transition = ""; drawer.current.style.transform = ""; }
    setVisible(false);
    history.replaceState(null, "", location.pathname + location.search);
    document.documentElement.style.overflow = ""; FF.lenis?.start();
    trigger.current?.focus({ preventScroll: true });
    setTimeout(() => setOpen(null), 260);   // unmount after the exit, which also stops the Spotify player
  }, []);

  // deep links: #drink-michelada, #playlist-viva-latino
  useEffect(() => {
    const m = location.hash.match(/^#(drink|playlist)-(.+)$/);
    if (!m) return;
    const d = DRINKS.find(x => x.id === m[2]), p = PLAYLISTS.find(x => x.slug === m[2]);
    document.getElementById("kit")?.scrollIntoView();
    if (m[1] === "drink" && d) show({ kind: "drink", d }, null);
    if (m[1] === "playlist" && p) show({ kind: "list", p }, null);
  }, [show]);

  // Esc closes, Tab stays inside
  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); close(); }
      if (e.key === "Tab" && drawer.current) {
        const f = [...drawer.current.querySelectorAll<HTMLElement>("button,a[href],iframe")].filter(el => el.offsetParent !== null);
        if (!f.length) return;
        const a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [visible, close]);

  // swipe down to dismiss the bottom sheet: closes past 30% or on a quick flick (velocity > 0.11 px/ms)
  const drag = useRef<{ y0: number; t0: number; dy: number; id: number; live: boolean } | null>(null);
  const sheet = () => matchMedia("(max-width:820px),(pointer:coarse)").matches;
  const onDown = (e: React.PointerEvent) => {
    if (!sheet() || (e.target as HTMLElement).closest("iframe,a,button:not(.x)") || (scroller.current?.scrollTop ?? 0) > 0) return;
    drag.current = { y0: e.clientY, t0: performance.now(), dy: 0, id: e.pointerId, live: false };
  };
  const onMove = (e: React.PointerEvent) => {
    const g = drag.current, el = drawer.current; if (!g || !el || e.pointerId !== g.id) return;
    const dy = e.clientY - g.y0;
    if (!g.live) { if (Math.abs(dy) < 6) return; if (dy < 0) { drag.current = null; return; } g.live = true; el.setPointerCapture(e.pointerId); }
    g.dy = dy; el.style.transition = "none"; el.style.transform = `translateY(${dy}px)`;
  };
  const onUp = (e: React.PointerEvent) => {
    const g = drag.current, el = drawer.current; if (!g || !el || e.pointerId !== g.id) return;
    drag.current = null; if (!g.live) return;
    const v = g.dy / Math.max(1, performance.now() - g.t0);
    el.style.transition = "";
    if (g.dy > el.offsetHeight * 0.3 || v > 0.11) close(); else el.style.transform = "";
  };

  return (
    <>
      <section id="kit" aria-labelledby="kitT" ref={scope}>
        <div className="wrap">
          <div className="khead">
            <p className="eyebrow">Kit do churrasco</p>
            <h2 id="kitT">Mais tempo para<br />o que <em>importa</em></h2>
            <p className="lede">O carvão pega sozinho. Enquanto isso, prepare o drink e solte o som.</p>
          </div>
          <h3>Drinks <small>Toque para ver a receita</small></h3>
          <div className="kgrid" id="drinks">
            {DRINKS.map(d => (
              <button key={d.id} className="card" type="button" aria-haspopup="dialog" onClick={e => show({ kind: "drink", d }, e.currentTarget)}>
                <div className="ph"><img src={d.img} alt={d.name} width={720} height={720} loading="lazy" decoding="async" /></div>
                <div className="meta"><span className={"tag" + (d.na ? " na" : "")}>{d.tag}</span><div className="nm">{d.name}</div><div className="sub">{d.time} · combina com {d.pair.toLowerCase()}</div></div>
              </button>
            ))}
          </div>
          <p className="legal">Beba com moderação. Venda de bebidas alcoólicas proibida para menores de 18 anos.</p>
          <h3>Playlists <small>Reggaeton e latinas, direto no Spotify</small></h3>
          <div className="kgrid" id="lists">
            {PLAYLISTS.map(p => (
              <button key={p.slug} className="card pl" type="button" aria-haspopup="dialog" onClick={e => show({ kind: "list", p }, e.currentTarget)}>
                <div className="ph"><b>{p.name}</b></div>
                <div className="meta"><span className="tag">Spotify</span><div className="sub">{p.sub}</div></div>
              </button>
            ))}
          </div>
          <div className="kcta">
            <p>O drink e o som estão prontos. Falta o carvão.</p>
            <a className="btn" href={WA} target="_blank" rel="noopener"><IconWA />Pedir pelo WhatsApp</a>
          </div>
        </div>
      </section>

      {mounted && createPortal(<>
      <div id="dback" className={visible ? "on" : ""} aria-hidden="true" onClick={close} />
      <div id="drawer" ref={drawer} className={visible ? "on" : ""} role="dialog" aria-modal="true" aria-labelledby="dT" data-lenis-prevent
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <span className="grab" aria-hidden="true" />
        <button className="x" type="button" aria-label="Fechar" ref={closeBtn} onClick={close}>✕</button>
        <div className="dsc" ref={scroller}>
          {open?.kind === "drink" && (
            <>
              <div className="hero"><img src={open.d.img} alt={open.d.name} /></div>
              <div className="bd">
                <span className={"tag" + (open.d.na ? " na" : "")}>{open.d.tag}</span>
                <h4 id="dT">{open.d.name}</h4>
                <div className="facts"><span>{open.d.time}</span><span>{open.d.serves}</span><span>Com {open.d.pair.toLowerCase()}</span></div>
                <h5>Ingredientes</h5><ul>{open.d.ing.map(x => <li key={x}>{x}</li>)}</ul>
                <h5>Preparo</h5><ol>{open.d.steps.map(x => <li key={x}>{x}</li>)}</ol>
                <p className="tip">{open.d.tip}</p>
                <a className="btn" href={WA} target="_blank" rel="noopener"><IconWA />Pedir pelo WhatsApp</a>
                {!open.d.na && <p className="legal">Beba com moderação. Venda proibida para menores de 18 anos.</p>}
              </div>
            </>
          )}
          {open?.kind === "list" && (
            <>
              <div className="plhero"><b id="dT">{open.p.name}</b></div>
              <div className="bd">
                <div className="facts"><span>Playlist oficial do Spotify</span></div>
                <p style={{ font: "400 17px/1.45 var(--font-news),Georgia,serif", color: "#c9bfb4", margin: "10px 0 0" }}>{open.p.sub}.</p>
                <iframe className="spot" title={`Playlist ${open.p.name} no Spotify`} src={`https://open.spotify.com/embed/playlist/${open.p.id}?utm_source=generator&theme=0`} allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" />
                <a className="open" href={`https://open.spotify.com/playlist/${open.p.id}`} target="_blank" rel="noopener">Abrir no app do Spotify ↗</a>
                <a className="btn" href={WA} target="_blank" rel="noopener"><IconWA />Pedir pelo WhatsApp</a>
              </div>
            </>
          )}
        </div>
      </div>
      </>, document.body)}
    </>
  );
}
