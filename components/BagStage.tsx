"use client";
// The 3D bag is loaded after the text and the WhatsApp button, so the hero is readable and clickable first.
import { useEffect, useRef } from "react";

export default function BagStage() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let stop: (() => void) | undefined, dead = false;
    import("@/lib/bag").then(({ startBag }) => startBag(ref.current!)).then(fn => { if (dead) fn(); else stop = fn; });
    return () => { dead = true; stop?.(); };
  }, []);
  return <canvas id="gl" ref={ref} aria-hidden="true" />;
}
