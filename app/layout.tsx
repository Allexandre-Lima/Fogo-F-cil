import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const anton = localFont({ src: "./fonts/anton.woff2", variable: "--font-anton", display: "block", weight: "400" });
const news = localFont({ src: "./fonts/newsreader.woff2", variable: "--font-news", display: "swap", weight: "200 800" });

export const metadata: Metadata = {
  title: "Fogo Fácil — Carvão com acendedor",
  description: "Carvão Fogo Fácil: saco de 1,5 kg que já vem com acendedor. Acenda no selo, espere pegar e pronto. 30 min de brasa para até 4 pessoas. Peça pelo WhatsApp.",
  openGraph: { title: "Fogo Fácil — Acendeu, esqueceu, churrasco pronto.", description: "O carvão que já vem com acendedor. Rápido, prático e sem sujeira.", images: ["/img/saco-c.webp"], locale: "pt_BR", type: "website" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0b0908" };

// The hero intro plays once per session; its first frame is hidden before paint so nothing flashes.
const introScript = `(function(){var d=document.documentElement,rm=matchMedia('(prefers-reduced-motion: reduce)').matches,s=false;try{s=sessionStorage.getItem('ff-intro')==='1'}catch(e){}if(!rm&&!s)d.classList.add('intro');setTimeout(function(){d.classList.remove('intro')},4000)})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${anton.variable} ${news.variable}`} suppressHydrationWarning>
      <head><link rel="preload" as="image" href="/img/saco-c.webp" /><link rel="preload" as="image" href="/img/saco-back.webp" /><script dangerouslySetInnerHTML={{ __html: introScript }} /></head>
      <body>{children}</body>
    </html>
  );
}
