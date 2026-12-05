/**
 * Point d'entrée de la page Admin.
 * React est monté directement sur <body> (pas de conteneur intermédiaire) pour garder
 * exactement la même structure HTML qu'avant : le body est en display: flex.
 * En production, le HTML est pré-généré au build (scripts/prerendu.mjs) : on l'« hydrate ».
 */
import { createRoot, hydrateRoot } from 'react-dom/client';
import Admin from './pages/Admin.jsx';

if (document.querySelector('body > .lien-evitement')) hydrateRoot(document.body, <Admin />);
else createRoot(document.body).render(<Admin />);
