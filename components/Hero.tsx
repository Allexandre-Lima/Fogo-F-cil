"use client";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { FF } from "@/lib/motion";
import { WA } from "@/lib/site";
import { IconWA, IconLeaf, IconThumb, IconTimer } from "./Icons";

// Title leads (600ms, 16px), the rest overlaps as a wave; the CTA is clickable from the first frame.
export default function Hero() {
  const scope = useRef<HTMLElement>(null);
  useGSAP(() => {
    const html = document.documentElement;
    FF.introPlay = html.classList.contains("intro");
    if (!FF.introPlay) return;
    const tl = gsap.timeline({ defaults: { ease: "out" } });
    tl.fromTo(".h1", { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 0)
      .fromTo(document.getElementById("brush"), { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0)
      .fromTo(".hcol .lede", { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.5 }, 0.12)
      .fromTo(".hcta", { opacity: 0.001, y: 8 }, { opacity: 1, y: 0, duration: 0.5 }, 0.2)
      .fromTo(".seals", { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0.26)
      .call(() => document.getElementById("heroCta")?.classList.add("pulse"), undefined, 1.3);
    html.classList.remove("intro");
    try { sessionStorage.setItem("ff-intro", "1"); } catch {}
  }, { scope });

  return (
    <section id="topo" aria-labelledby="t1" ref={scope}>
      <div className="wrap">
        <div className="hcol">
          <h1 className="h1" id="t1">Acendeu,<br />esqueceu,<br /><em>churrasco pronto.</em></h1>
          <p className="lede">O carvão que já vem com acendedor. Rápido, prático e sem sujeira.</p>
          <div className="hcta">
            <a className="btn" id="heroCta" href={WA} target="_blank" rel="noopener"><IconWA />Pedir pelo WhatsApp</a>
          </div>
          <ul className="seals" aria-label="Selos da embalagem">
            <li><IconLeaf />Sem sujeira</li>
            <li><IconThumb />Prático</li>
            <li><IconTimer />Rápido</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
