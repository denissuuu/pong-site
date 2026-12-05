/**
 * Grille de la semaine : colonne des heures + une colonne par jour.
 * Avant le premier chargement : squelette animé. En cas d'erreur sans données : message d'alerte.
 */
import { forwardRef } from 'react';
import Jour from './Jour.jsx';
import Icone from '../communs/Icone.jsx';
import { OUVERTURE, PAS, heureFr } from '../../utils/dates.js';
import { NB_LIGNES } from '../../utils/planning.js';

const Planning = forwardRef(function Planning({ decoupes, maintenant, jourActif, rendu, erreur, onReserver, onAnnuler }, ref) {
  let contenu;
  if (decoupes) {
    // `rendu` dans les clés : la grille est recréée à chaque rendu, comme avant (replaceChildren).
    contenu = [
      <div className="heures" aria-hidden="true" key={`${rendu}-heures`}>
        <span></span>
        {Array.from({ length: NB_LIGNES }, (_, i) => (
          <span key={i}>{heureFr(OUVERTURE + i * PAS).replace('h00', 'h')}</span>
        ))}
      </div>,
      ...decoupes.map(({ jour, blocs }) => (
        <Jour
          key={`${rendu}-${jour.date}`}
          jour={jour}
          blocs={blocs}
          maintenant={maintenant}
          jourActif={jourActif}
          onReserver={onReserver}
          onAnnuler={onAnnuler}
        />
      )),
    ];
  } else if (erreur) {
    contenu = <p className="alerte" role="alert"><Icone nom="alerte" />{erreur}</p>;
  } else {
    contenu = <div className="squelette" aria-hidden="true"></div>;
  }

  return (
    <div className="planning" id="grille" aria-busy={decoupes || erreur ? 'false' : 'true'} ref={ref}>
      {contenu}
    </div>
  );
});

export default Planning;
