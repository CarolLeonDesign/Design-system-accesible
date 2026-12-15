// Build de la librería que se publica en GitHub Packages (npm run build:lib).
// Va aparte de vite.config.ts, que sirve la app demo, Vitest y Storybook.
//
// No usa build.lib porque el modo librería mete todas las fuentes e imágenes en base64
// dentro del CSS (más de 1 MB). Con una entrada JS normal, Vite las deja como archivos en
// lib/assets y el navegador solo descarga los subconjuntos de Roboto que necesita.
import react from '@vitejs/plugin-react';
import { copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { defineConfig, type Plugin } from 'vite';

const root = import.meta.dirname;

// Deja también los tokens sueltos en lib/tokens.css, para quien solo quiera las variables.
function copyTokensCss(): Plugin {
  return {
    name: 'copy-tokens-css',
    apply: 'build',
    async closeBundle() {
      await mkdir(path.join(root, 'lib'), { recursive: true });
      await copyFile(path.join(root, 'src/tokens/tokens.css'), path.join(root, 'lib/tokens.css'));
    },
  };
}

export default defineConfig({
  plugins: [react(), copyTokensCss()],
  // Rutas relativas: las fuentes se resuelven desde style.css y el logo desde index.js.
  base: './',
  publicDir: false,
  build: {
    outDir: 'lib',
    emptyOutDir: true,
    sourcemap: true,
    minify: false,
    modulePreload: false,
    assetsInlineLimit: 0,
    rolldownOptions: {
      input: path.join(root, 'src/index.ts'),
      preserveEntrySignatures: 'strict',
      external: [/^react($|\/)/, /^react-dom($|\/)/],
      output: {
        format: 'es',
        entryFileNames: 'index.js',
        assetFileNames: (asset) =>
          asset.names.some((name) => name.endsWith('.css')) ? 'style.css' : 'assets/[name]-[hash][extname]',
      },
    },
  },
});
