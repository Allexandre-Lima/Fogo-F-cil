# Fogo Fácil — site

Landing page do Carvão Fogo Fácil 1,5 kg. Vite + TypeScript, three.js 0.160 (saco e drinks em 3D), GSAP 3 com ScrollTrigger, Lenis 1.1 para a rolagem suave. Movimento segundo os princípios de Emil Kowalski.

## Rodar
```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # gera dist/ (HTML, CSS e JS estáticos)
npm run preview   # serve o dist/
```
Na Vercel o `vercel.json` já define o framework Vite e a pasta `dist/`.

## Onde mudar
- Textos dos drinks, playlists e WhatsApp: `src/data.ts`
- Bloco principal (4 telas, troca ACENDE/BRASA, ar quente, churrasqueira): `src/stage.ts`
- Saco 3D: `src/three/saco.ts` · Drinks 3D: `src/three/drinks.ts`
- Seções de drinks e playlists: `src/sections.ts` · Rolagem e troca: `src/main.ts`
- Demais seções: `index.html` · Estilos: `src/style.css`
- Imagens e texturas: `public/`
