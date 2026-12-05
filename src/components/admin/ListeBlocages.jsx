/**
 * Liste des blocages à venir, chacun avec son bouton de suppression.
 */
import { useState } from 'react';
import BoutonSupprimer from './BoutonSupprimer.jsx';
import { majuscule, attendreSortie } from './outils.js';
import { annoncer } from '../communs/Annonces.jsx';
import { heureFr, jourLongFr } from '../../utils/dates.js';

function LigneBlocage({ b, supprimer, recharger }) {
  const [sortie, setSortie] = useState(false);
  return (
    <li className={`ligne ligne--blocage${sortie ? ' est-sortie' : ''}`}>
      <span className="ligne__heure">{b.journee ? 'Journée' : `${heureFr(b.debut)} – ${heureFr(b.fin)}`}</span>
      <span className="ligne__texte">
        <span className="ligne__titre">{b.motif}</span>
        <span className="ligne__meta">{majuscule(jourLongFr(b.date))}</span>
      </span>
      <BoutonSupprimer
        description={`le blocage « ${b.motif} » du ${jourLongFr(b.date)}`}
        action={async () => {
          await supprimer(b.id);
          setSortie(true);
          await attendreSortie();
          annoncer('Blocage supprimé.');
          await recharger();
        }}
      />
    </li>
  );
}

export default function ListeBlocages({ blocages, rendu, supprimer, recharger }) {
  // `rendu` dans les clés : la liste est recréée à chaque rendu (l'animation d'apparition rejoue, comme avant).
  return (
    <ul className="liste" id="liste-blocages" aria-live="polite">
      {blocages && (blocages.length
        ? blocages.map((b) => <LigneBlocage key={`${rendu}-${b.id}`} b={b} supprimer={supprimer} recharger={recharger} />)
        : <li className="vide" key={rendu}>Aucun blocage prévu.</li>)}
    </ul>
  );
}
