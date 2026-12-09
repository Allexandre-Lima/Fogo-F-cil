"use client";
// Smooth wheel on desktop only (touch keeps native scrolling); Lenis drives ScrollTrigger.
import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { FF, reduced } from "@/lib/motion";

export default function Motion() {
  useEffect(() => {
    const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
    if (reduced() || !fine) return;
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });
    FF.lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
    const refresh = () => ScrollTrigger.refresh();
    addEventListener("load", refresh);
    return () => { gsap.ticker.remove(tick); lenis.destroy(); FF.lenis = null; removeEventListener("load", refresh); };
  }, []);
  return null;
}
