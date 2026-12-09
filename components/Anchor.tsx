"use client";
import { scrollToEl } from "@/lib/motion";

export default function Anchor({ href, className, children, label }: { href: string; className?: string; children?: React.ReactNode; label?: string }) {
  return (
    <a href={href} className={className} aria-label={label}
      onClick={e => { const t = document.querySelector(href); if (!t) return; e.preventDefault(); scrollToEl(t); }}>
      {children}
    </a>
  );
}
