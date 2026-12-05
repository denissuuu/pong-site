/** Petits outils de l'espace mairie. */
import { hhmmVersMinutes } from '../../utils/dates.js';

export const majuscule = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export const normaliser = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/** Réservation terminée (heure de Paris fournie par le serveur) ? */
export const estTerminee = (r, m) => {
  const fin = hhmmVersMinutes(r.debut) + r.duree;
  return r.date < m.date || (r.date === m.date && fin <= hhmmVersMinutes(m.heure));
};

/** Animation de sortie d'une ligne avant le rechargement de la liste (220 ms). */
export const attendreSortie = () => new Promise((resolve) => setTimeout(resolve, 220));
