"use client";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { FF, reduced } from "@/lib/motion";
import { IconX, IconCheck } from "./Icons";

const OLD = ["Álcool e jornal para o fogo pegar", "Mão suja de carvão", "Abanar até o braço cansar", "O assador preso na churrasqueira"];
const NEW = ["Acende no selo, o acendedor já vem no saco", "Mão limpa: o carvão nem sai do saco", "Cerca de 30 minutos de brasa na medida", "O assador livre para a carne e a bebida"];

// The bag leaves (300ms); the old way stays still, only the Fogo Fácil column enters.
export default function Diferente() {
  const scope = useRef<HTMLElement>(null);
  useGSAP(() => {
    const R = reduced();
    const st = ScrollTrigger.create({ trigger: scope.current, start: "top 72%", end: "max",
      onEnter: () => gsap.to(FF, { gone: 1, duration: R ? 0.2 : 0.3, ease: "out", overwrite: "auto" }),
      onLeaveBack: () => gsap.to(FF, { gone: 0, duration: R ? 0.2 : 0.45, ease: "out", overwrite: "auto" }) });
    requestAnimationFrame(() => { if (st.progress > 0) FF.gone = 1; });
    gsap.fromTo(".vff", { autoAlpha: 0, y: R ? 0 : 8 }, { autoAlpha: 1, y: 0, duration: R ? 0.2 : 0.5, ease: "out", scrollTrigger: { trigger: ".vs", start: "top 80%", once: true } });
  }, { scope });

  return (
    <section id="diferente" aria-labelledby="t4" ref={scope}>
      <div className="wrap">
        <p className="eyebrow">Por que é diferente</p>
        <h2 className="h2" id="t4">Churrasco<br />sem <em>sofrimento.</em></h2>
        <div className="vs">
          <div className="vcol vold"><h3>Do jeito antigo</h3><ul>{OLD.map(t => <li key={t}><IconX />{t}</li>)}</ul></div>
          <div className="vcol vff"><h3>Com Fogo Fácil</h3><ul>{NEW.map(t => <li key={t}><IconCheck />{t}</li>)}</ul></div>
        </div>
      </div>
    </section>
  );
}
