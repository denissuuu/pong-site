/**
 * Appels à l'API publique (inchangée : /api/reservations).
 */
import { requete } from './requete.js';

export const lireSemaine = (semaine) =>
  requete('GET', semaine ? `/api/reservations?semaine=${encodeURIComponent(semaine)}` : '/api/reservations');

export const creerReservation = ({ prenom, date, debut, duree }) =>
  requete('POST', '/api/reservations', { corps: { prenom, date, debut, duree } });

export const annulerReservation = (id, jeton) =>
  requete('DELETE', `/api/reservations/${encodeURIComponent(id)}`, {
    entetes: { 'X-Jeton-Annulation': jeton || '' },
  });

/** Retrouve une réservation à venir grâce à son code court (POST : le code n'apparaît pas dans l'URL). */
export const retrouverParCode = (code) => requete('POST', '/api/reservations/code', { corps: { code } });

export const annulerAvecCode = (id, code) =>
  requete('DELETE', `/api/reservations/${encodeURIComponent(id)}`, {
    entetes: { 'X-Code-Annulation': code },
  });
