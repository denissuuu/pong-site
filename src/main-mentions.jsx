/**
 * Point d'entrée de la page Mentions légales (même principe que les autres pages :
 * React monté sur <body>, HTML pré-généré au build puis « hydraté »).
 */
import { createRoot, hydrateRoot } from 'react-dom/client';
import MentionsLegales from './pages/MentionsLegales.jsx';

if (document.querySelector('body > .lien-evitement')) hydrateRoot(document.body, <MentionsLegales />);
else createRoot(document.body).render(<MentionsLegales />);
