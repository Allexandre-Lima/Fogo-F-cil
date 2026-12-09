"use client";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { FF, reduced } from "@/lib/motion";
import { IconFlame, IconClock, IconPeople, IconWeight } from "./Icons";

// The bag steps aside and shows its back; the cards enter as a wave (gaps shrink 90 / 70 / 50 ms).
export default function Numeros() {
  const scope = useRef<HTMLElement>(null);
  useGSAP(() => {
    const R = reduced();
    const st = ScrollTrigger.create({ trigger: scope.current, start: "top 62%", end: "max",
      onEnter: () => gsap.to(FF, { num: 1, duration: R ? 0.2 : 0.45, ease: "inOut", overwrite: "auto" }),
      onLeaveBack: () => gsap.to(FF, { num: 0, duration: R ? 0.2 : 0.35, ease: "inOut", overwrite: "auto" }) });
    requestAnimationFrame(() => { if (st.progress > 0) FF.num = 1; });   // landed mid-page
    const c = gsap.utils.toArray<HTMLElement>(".ncard");
    const tl = gsap.timeline({ scrollTrigger: { trigger: ".ngrid", start: "top 82%", once: true }, defaults: { ease: "out" } });
    [[0, 16, 0.5, 0], [1, 8, 0.45, 0.09], [2, 8, 0.45, 0.16], [3, 8, 0.45, 0.21]].forEach(([i, y, d, at]) =>
      tl.fromTo(c[i], { autoAlpha: 0, y: R ? 0 : y }, { autoAlpha: 1, y: 0, duration: R ? 0.2 : d }, R ? 0 : at));
  }, { scope });

  return (
    <section id="numeros" aria-labelledby="t3" ref={scope}>
      <div className="wrap">
        <p className="eyebrow">O carvão</p>
        <h2 className="h2" id="t3">Tudo na <em>medida.</em></h2>
        <div className="ngrid">
          <div className="ncard lead"><div className="ic"><IconFlame /></div><b>Já vem com acendedor</b><span>O diferencial: o fogo começa no selo do próprio saco.</span></div>
          <div className="ncard"><div className="ic"><IconClock /></div><b>30 min</b><span>de brasa</span></div>
          <div className="ncard"><div className="ic"><IconPeople /></div><b>Até 4</b><span>pessoas</span></div>
          <div className="ncard"><div className="ic"><IconWeight /></div><b>1,5 kg</b><span>na quantidade certa</span></div>
        </div>
      </div>
    </section>
  );
}
