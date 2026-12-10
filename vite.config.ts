import { defineConfig } from 'vite';
// base relativa: o build funciona na raiz do domínio ou em qualquer subpasta
export default defineConfig({ base: './', build: { chunkSizeWarningLimit: 900 } });
