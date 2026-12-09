"use client";
import { useEffect, useState } from "react";
import { WA } from "@/lib/site";
import { IconWA } from "./Icons";

// Phones: enters (200ms) when the hero button leaves, leaves faster (150ms) when the footer, which has WhatsApp, arrives.
export default function WaFix() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let hero = true, foot = false;
    const upd = () => setOn(!hero && !foot);
    const a = new IntersectionObserver(([e]) => { hero = e.isIntersecting; upd(); });
    const b = new IntersectionObserver(([e]) => { foot = e.isIntersecting; upd(); });
    const h = document.getElementById("heroCta"), f = document.querySelector("footer");
    if (h) a.observe(h); if (f) b.observe(f);
    return () => { a.disconnect(); b.disconnect(); };
  }, []);
  return <a className={"btn" + (on ? " on" : "")} id="waFix" href={WA} target="_blank" rel="noopener" aria-label="Pedir pelo WhatsApp"><IconWA />Pedir pelo WhatsApp</a>;
}
