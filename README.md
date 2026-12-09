# Fogo Fácil — site

Landing page do Carvão Fogo Fácil: Next.js (exportação estática), GSAP 3 (`@gsap/react`, ScrollTrigger, CustomEase), three.js para o saco 3D e Lenis para a rolagem suave no desktop. Movimento segundo os princípios de Emil Kowalski (curvas, durações e coreografia em `lib/gsap.ts`, `app/globals.css` e em cada componente).

## Rodar
```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # gera a pasta out/ (HTML, CSS e JS estáticos)
```
A pasta `out/` pode ser publicada em qualquer hospedagem estática (Vercel, Netlify, Hostinger, GitHub Pages).

## Onde mudar
- Textos, WhatsApp, drinks, playlists e perguntas: `lib/site.ts`
- Poses do saco por seção: `lib/motion.ts`
- Saco 3D, brilho do selo e faíscas: `lib/bag.ts`
- Imagens: `public/img/`

## Provisório
- Texto de "Quem faz" e a lista de pontos de venda (hoje aponta para o destaque do Instagram).
