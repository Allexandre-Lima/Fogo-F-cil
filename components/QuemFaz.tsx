"use client";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { reduced } from "@/lib/motion";
import { INSTAGRAM } from "@/lib/site";

// One gesture: the photo reveals bottom-up, the text fades in with it.
export default function QuemFaz() {
  const scope = useRef<HTMLElement>(null);
  useGSAP(() => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: scope.current, start: "top 75%", once: true }, defaults: { ease: "out" } });
    if (reduced()) tl.fromTo([".qphoto", ".qtext"], { opacity: 0 }, { opacity: 1, duration: 0.2 });
    else tl.fromTo(".qphoto", { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.6 }, 0)
           .fromTo(".qtext", { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0);
  }, { scope });

  return (
    <section id="quem" aria-labelledby="t5" ref={scope}>
      <div className="wrap qgrid">
        <div className="qphoto"><img src="/img/dono.webp" alt="O dono do Fogo Fácil segurando o saco de carvão em frente à churrasqueira" width={900} height={1513} loading="lazy" decoding="async" /></div>
        <div className="qtext">
          <p className="eyebrow">Quem faz</p>
          <h2 className="h2" id="t5">De churrasqueiro<br />para <em>churrasqueiro.</em></h2>
          <p className="lede">O Fogo Fácil nasceu na churrasqueira de casa, de quem cansou de perder o começo da festa acendendo fogo. A ideia foi simples: um saco de carvão que já vem pronto para acender.</p>
          <p className="lede">Nos vídeos do Instagram você vê o saco pegando fogo de verdade, sem truque.</p>
          <a className="btn ghost" href={INSTAGRAM} target="_blank" rel="noopener">Ver no Instagram</a>
        </div>
      </div>
    </section>
  );
}
