/**
 * Une réservation dans une liste de l'espace mairie, avec son bouton de suppression.
 */
import { useState } from 'react';
import BoutonSupprimer from './BoutonSupprimer.jsx';
import { estTerminee, attendreSortie } from './outils.js';
import { annoncer } from '../communs/Annonces.jsx';
import { dureeFr, heureFr, hhmmVersMinutes, jourLongFr } from '../../utils/dates.js';

export default function LigneReservation({ r, maintenant, supprimer, recharger }) {
  const [sortie, setSortie] = useState(false);
  const debut = hhmmVersMinutes(r.debut);
  const creeLe = r.creeLe
    ? new Date(r.creeLe).toLocaleString('fr-FR', { timeZone: 'Europe/Paris', dateStyle: 'short', timeStyle: 'short' })
    : '';

  const classes = `ligne${estTerminee(r, maintenant) ? ' est-passee' : ''}${sortie ? ' est-sortie' : ''}`;
  return (
    <li className={classes}>
      <span className="ligne__heure">{`${heureFr(debut)} – ${heureFr(debut + r.duree)}`}</span>
      <span className="ligne__texte">
        <span className="ligne__titre">{r.prenom}</span>
        <span className="ligne__meta">{`${dureeFr(r.duree)}${creeLe ? ` · réservé le ${creeLe}` : ''}`}</span>
      </span>
      <BoutonSupprimer
        description={`la réservation de ${r.prenom} (${jourLongFr(r.date)}, ${heureFr(debut)})`}
        action={async () => {
          await supprimer(r.id);
          setSortie(true);
          await attendreSortie();
          annoncer(`Réservation de ${r.prenom} supprimée.`);
          await recharger();
        }}
      />
    </li>
  );
}
