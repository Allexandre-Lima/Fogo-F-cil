// Shared motion state: GSAP timelines write it, the 3D stage reads it every frame.
import type Lenis from "lenis";

export type Pose = { x: number; y: number; h: number; yaw: number };
const PI = Math.PI;

export const FF = {
  intro: 0, seal: 0, como: 0, num: 0, gone: 0, burst: 0,
  introPlay: false,
  lenis: null as Lenis | null,
  poses: {
    desk: { hero: { x: .70, y: .53, h: .64, yaw: -.38 }, c1: { x: .70, y: .57, h: .56, yaw: -.78 }, c2: { x: .71, y: .50, h: .78, yaw: -.06 }, c3: { x: .70, y: .53, h: .64, yaw: .45 }, num: { x: .79, y: .53, h: .56, yaw: PI - .45 } },
    mob: { hero: { x: .5, y: .53, h: .33, yaw: -.38 }, c1: { x: .5, y: .29, h: .31, yaw: -.78 }, c2: { x: .5, y: .29, h: .39, yaw: -.06 }, c3: { x: .5, y: .29, h: .34, yaw: .45 }, num: { x: .5, y: .30, h: .38, yaw: PI - .45 } },
  } as Record<"desk" | "mob", Record<"hero" | "c1" | "c2" | "c3" | "num", Pose>>,
};

export const isMob = () => innerWidth < 820 || innerWidth / innerHeight < 0.9;
export const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function scrollToEl(el: Element | null) {
  if (!el) return;
  if (FF.lenis) FF.lenis.scrollTo(el as HTMLElement, { duration: 0.7 });
  else el.scrollIntoView({ behavior: reduced() ? "auto" : "smooth" });
}
