"use client";
// The brush lettering from the bag sits behind the 3D bag, sized from the same hero pose.
import { useEffect, useRef } from "react";
import { FF, isMob } from "@/lib/motion";

export default function Brush() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const layout = () => {
      const vw = innerWidth, vh = innerHeight, m = isMob(), A = ref.current!;
      const p = m ? FF.poses.mob.hero : FF.poses.desk.hero;
      const w = m ? vw * 1.02 : Math.min(vw * 0.53, vh * 1.15), h = w * 906 / 2154;
      const cy = m ? (p.y - p.h * 0.12) * vh : (p.y - 0.11) * vh;
      Object.assign(A.style, { width: w + "px", height: h + "px", left: p.x * vw - w / 2 + "px", top: cy - h / 2 + "px" });
    };
    layout(); addEventListener("resize", layout);
    return () => removeEventListener("resize", layout);
  }, []);
  return <div id="brush" aria-hidden="true"><div id="brA" ref={ref} /></div>;
}
