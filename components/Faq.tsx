"use client";
import { useState } from "react";
import { FAQ } from "@/lib/site";
import { IconChevron } from "./Icons";

// CSS accordion (grid rows 0fr → 1fr): opens in 200ms, closes faster in 150ms. No section entrance.
export default function Faq() {
  const [open, setOpen] = useState<Record<number, boolean>>({});
  return (
    <section id="faq" aria-labelledby="t8">
      <div className="wrap">
        <p className="eyebrow">Perguntas rápidas</p>
        <h2 className="h2" id="t8">Ficou <em>dúvida?</em></h2>
        <div className="faq">
          {FAQ.map(([q, a], i) => (
            <div className="qa" key={q} data-open={open[i] ? "" : undefined}>
              <h3 style={{ margin: 0 }}>
                <button type="button" id={`qq${i}`} aria-expanded={!!open[i]} aria-controls={`qa${i}`} onClick={() => setOpen(o => ({ ...o, [i]: !o[i] }))}>
                  {q}<IconChevron />
                </button>
              </h3>
              <div className="a" id={`qa${i}`} role="region" aria-labelledby={`qq${i}`}><div><p>{a}</p></div></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
