import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

/**
 * En développement uniquement : le plugin React injecte un petit script inline (préambule du
 * rechargement à chaud), refusé par la Content-Security-Policy du site (script-src 'self').
 * Plutôt que d'assouplir la CSP, on sert ce même script comme un fichier externe.
 */
function preambuleExterne() {
  const CHEMIN = '/@preambule-react.js';
  let code = '';
  return {
    name: 'preambule-react-externe',
    apply: 'serve',
    transformIndexHtml: {
      order: 'post',
      handler: (html) =>
        html.replace(/<script type="module">([\s\S]*?)<\/script>/, (_, contenu) => {
          code = contenu;
          return `<script type="module" src="${CHEMIN}"></script>`;
        }),
    },
    configureServer(serveur) {
      serveur.middlewares.use(CHEMIN, (_req, res) => {
        res.setHeader('Content-Type', 'text/javascript');
        res.end(code);
      });
    },
  };
}

// Points d'entrée : le planning public (/), l'espace mairie (/admin.html) et les mentions légales.
export default defineConfig({
  plugins: [react(), preambuleExterne()],
  build: {
    outDir: 'dist',
    // CSS servi tel quel : pas de minification ni de réécriture de syntaxe
    // (le minifieur transforme par ex. les media queries en syntaxe récente).
    cssMinify: false,
    rollupOptions: {
      input: {
        index: resolve(import.meta.dirname, 'index.html'),
        admin: resolve(import.meta.dirname, 'admin.html'),
        mentions: resolve(import.meta.dirname, 'mentions-legales.html'),
      },
    },
  },
});
