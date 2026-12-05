/**
 * Pré-génération du HTML des pages après `vite build`.
 * Le contenu initial (en-tête, squelette du planning, écran de connexion…) est écrit dans
 * dist/index.html, dist/admin.html et dist/mentions-legales.html, comme l'était l'ancien HTML statique :
 * la page s'affiche avant même le chargement du JavaScript.
 */
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

const racine = resolve(import.meta.dirname, '..');
const vite = await createServer({ root: racine, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });

try {
  for (const [fichier, module] of [
    ['index.html', '/src/pages/Accueil.jsx'],
    ['admin.html', '/src/pages/Admin.jsx'],
    ['mentions-legales.html', '/src/pages/MentionsLegales.jsx'],
  ]) {
    const { default: Page } = await vite.ssrLoadModule(module);
    const chemin = resolve(racine, 'dist', fichier);
    const html = await readFile(chemin, 'utf8');
    if (!html.includes('<!--app-->')) throw new Error(`Marqueur <!--app--> absent de ${fichier}`);
    const rendu = renderToString(createElement(Page));
    await writeFile(chemin, html.replace('<!--app-->', rendu));
    console.log(`Pré-rendu : dist/${fichier}`);

    // Mentions légales incomplètes : bloquant en production, simple avertissement sinon.
    if (rendu.includes('À COMPLÉTER')) {
      const message = `Mentions légales incomplètes dans ${fichier} : remplis src/config/mentions.js.`;
      if (process.env.CONTEXT === 'production') throw new Error(message);
      console.warn(`ATTENTION : ${message}`);
    }
  }
} finally {
  await vite.close();
}
