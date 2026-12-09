"use client";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { FF, isMob, reduced } from "@/lib/motion";
import { STEPS } from "@/lib/site";

const DASH = 760;
// The one scrubbed moment: the bag turns with the scroll because the turn IS the explanation.
export default function Como() {
  const scope = useRef<HTMLElement>(null);
  useGSAP(() => {
    const R = reduced();
    const root = scope.current!;
    const steps = gsap.utils.toArray<HTMLElement>(".step", root), bars = gsap.utils.toArray<HTMLElement>(".rail b", root);
    // size each outlined title to its text once the font is ready
    document.fonts.ready.then(() => root.querySelectorAll<SVGSVGElement>("svg.st").forEach(svg => {
      let w = 0; svg.querySelectorAll("text").forEach(t => { w = Math.max(w, t.getComputedTextLength()); });
      const n = svg.querySelectorAll("text").length;
      svg.setAttribute("viewBox", `0 0 ${Math.ceil(w + 6)} ${n * 92 + 8}`);
      svg.style.height = (isMob() ? 37 : 56) * n + "px"; svg.style.width = "auto";
    }));
    let cur = -1, shown = false;
    const stepAt = (p: number) => (p < 0.36 ? 0 : p < 0.66 ? 1 : 2);
    const show = (i: number) => {
      if (i === cur) return;
      const prev = steps[cur], next = steps[i], fwd = i > cur;
      if (prev) { gsap.killTweensOf(prev); gsap.to(prev, { autoAlpha: 0, y: R ? 0 : -6, duration: 0.15, ease: "out" }); }  // exits are faster
      cur = i;
      gsap.killTweensOf(next);
      const texts = next.querySelectorAll("svg text");
      const tl = gsap.timeline({ defaults: { ease: "out" } }).set(next, { autoAlpha: 1, y: 0 });
      if (R) tl.set(texts, { attr: { "stroke-dashoffset": 0, "fill-opacity": 1 } }).fromTo(next, { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0);
      else tl.fromTo(next.querySelector(".num"), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0)
        .fromTo(texts, { attr: { "stroke-dashoffset": DASH, "fill-opacity": 0 } }, { attr: { "stroke-dashoffset": 0 }, duration: 0.5, stagger: 0.06 }, 0)
        .to(texts, { attr: { "fill-opacity": 1 }, duration: 0.3, stagger: 0.06 }, 0.3)
        .fromTo(next.querySelector(".txt"), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.4 }, 0.12);
      bars.forEach((b, k) => gsap.to(b, { scaleX: k <= i ? 1 : 0, duration: R ? 0 : 0.3, ease: "out" }));
      if (i === 2 && fwd) FF.burst++;   // sparks land with step 3
    };
    gsap.set(steps, { autoAlpha: 0 });
    ScrollTrigger.create({ trigger: root, start: "top 55%", once: true, onEnter: () => { shown = true; show(stepAt(FF.como)); } });
    gsap.to(FF, { como: 1, ease: "none", scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: R ? true : 0.25,
      onUpdate: st => { if (shown) show(stepAt(st.progress)); } } });
  }, { scope });

  return (
    <section id="como" aria-labelledby="t2" ref={scope}>
      <div className="stick">
        <div className="wrap">
          <p className="eyebrow">Como funciona</p>
          <h2 className="h2" id="t2">Três passos.<br />Zero <em>abanador.</em></h2>
          <div className="steps">
            {STEPS.map((s, i) => (
              <div className="step" key={i}>
                <p className="num">Passo {i + 1} de 3</p>
                <h3 className="st-src">
                  <span className="sr">{s.title}</span>
                  <svg className="st" aria-hidden="true" viewBox={`0 0 1000 ${s.lines.length * 92 + 8}`}>
                    {s.lines.map((l, k) => (
                      <text key={k} x="2" y={84 + k * 92} fontSize="100" fill="#f4ede4" fillOpacity="1" stroke="#ff5a1f" strokeWidth="2.4" strokeDasharray={`${DASH} ${DASH}`} strokeDashoffset="0">{l}</text>
                    ))}
                  </svg>
                </h3>
                <p className="txt">{s.text}</p>
              </div>
            ))}
          </div>
          <div className="rail" aria-hidden="true"><i><b /></i><i><b /></i><i><b /></i></div>
        </div>
      </div>
    </section>
  );
}
