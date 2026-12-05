/**
 * Calculs du planning (sans rendu) : découpage d'une journée en blocs et fin maximale d'une réservation.
 * Logique reprise telle quelle de l'ancienne version.
 */
import { OUVERTURE, FERMETURE, PAS, hhmmVersMinutes } from './dates.js';
import { jetonDe } from './jetons.js';

export const NB_LIGNES = (FERMETURE - OUVERTURE) / PAS; // 22 demi-heures

/**
 * Transforme les réservations / blocages d'un jour en une liste chronologique de blocs :
 *   { type: 'libre' | 'passe' | 'ferme' | 'reserve' | 'moi' | 'bloque', debut, fin, objet? }
 */
export function decouperJour(jour, maintenant, dateMax) {
  const aujourdhui = maintenant.date;
  const minutesMaintenant = hhmmVersMinutes(maintenant.heure);

  // Jour au-delà de l'horizon de 3 semaines
  if (jour.date > dateMax) return [{ type: 'ferme', debut: OUVERTURE, fin: FERMETURE }];

  const estPasse = (min) => jour.date < aujourdhui || (jour.date === aujourdhui && min <= minutesMaintenant);
  const estTermine = (fin) => jour.date < aujourdhui || (jour.date === aujourdhui && fin <= minutesMaintenant);

  // Occupations : les blocages de la mairie sont prioritaires sur l'affichage.
  const occupations = [];
  for (const b of jour.blocages) {
    occupations.push({ type: 'bloque', debut: hhmmVersMinutes(b.debut), fin: hhmmVersMinutes(b.fin), objet: b });
  }
  for (const r of jour.reservations) {
    const debut = hhmmVersMinutes(r.debut);
    const fin = debut + r.duree;
    if (occupations.some((o) => o.type === 'bloque' && debut < o.fin && o.debut < fin)) continue;
    occupations.push({ type: jetonDe(r.id) ? 'moi' : 'reserve', debut, fin, objet: r });
  }
  occupations.sort((a, b) => a.debut - b.debut);

  // On remplit les trous avec des demi-heures libres (ou passées, regroupées).
  const blocs = [];
  let t = OUVERTURE;
  const remplir = (jusqua) => {
    for (; t < jusqua; t += PAS) {
      if (estPasse(t)) {
        const precedent = blocs.at(-1);
        if (precedent?.type === 'passe' && precedent.fin === t) precedent.fin = t + PAS;
        else blocs.push({ type: 'passe', debut: t, fin: t + PAS });
      } else {
        blocs.push({ type: 'libre', debut: t, fin: t + PAS });
      }
    }
  };
  for (const o of occupations) {
    if (o.debut < t) continue; // chevauchement résiduel (cas anormal) : ignoré
    remplir(o.debut);
    blocs.push({ ...o, termine: estTermine(o.fin) });
    t = o.fin;
  }
  remplir(FERMETURE);
  return blocs;
}

/** Fin maximale possible pour une réservation commençant à `debut` (prochaine occupation ou 21h). */
export function finMaximale(jour, debut) {
  const debutsSuivants = [
    ...jour.reservations.map((r) => hhmmVersMinutes(r.debut)),
    ...jour.blocages.map((b) => hhmmVersMinutes(b.debut)),
  ].filter((m) => m > debut);
  return Math.min(FERMETURE, ...debutsSuivants);
}
