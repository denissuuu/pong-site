/**
 * Appels à l'API de la mairie (inchangée : /api/admin/*), authentifiés par le mot de passe.
 */
import { requete } from './requete.js';

const auth = (motDePasse) => ({ Authorization: `Bearer ${motDePasse}` });

export const lireTout = (motDePasse) =>
  requete('GET', '/api/admin/reservations', { entetes: auth(motDePasse) });

export const creerBlocage = (motDePasse, corps) =>
  requete('POST', '/api/admin/blocages', { corps, entetes: auth(motDePasse) });

export const supprimerBlocage = (motDePasse, id) =>
  requete('DELETE', `/api/admin/blocages/${encodeURIComponent(id)}`, { entetes: auth(motDePasse) });

export const supprimerReservation = (motDePasse, id) =>
  requete('DELETE', `/api/admin/reservations/${encodeURIComponent(id)}`, { entetes: auth(motDePasse) });
