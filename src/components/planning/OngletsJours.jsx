/**
 * Onglets des jours (téléphone) : un bouton par jour avec le résumé des créneaux libres.
 */
import { forwardRef } from 'react';
import { jourLongFr, nomJourCourt, numeroJour } from '../../utils/dates.js';

function Onglet({ jour, blocs, maintenant, dateMax, actif, onChoisir }) {
  const libres = blocs.filter((b) => b.type === 'libre').length;
  const passe = jour.date < maintenant.date;
  const termine = blocs.every((b) => b.type === 'passe' || b.termine); // plus rien à venir ce jour-là
  const resume =
    jour.date > dateMax ? 'Bientôt'
    : passe ? 'Passé'
    : termine ? 'Terminé'
    : libres ? `${libres} libre${libres > 1 ? 's' : ''}`
    : 'Complet';
  const estAujourdhui = jour.date === maintenant.date;

  return (
    <button
      type="button"
      className={`onglet${estAujourdhui ? ' est-aujourdhui' : ''}${passe ? ' est-passe' : ''}`}
      aria-pressed={String(actif)}
      aria-controls={`jour-${jour.date}`}
      onClick={() => onChoisir(jour.date)}
    >
      {/* Version abrégée pour l'œil, version complète pour les lecteurs d'écran */}
      <span className="onglet__jour" aria-hidden="true">{estAujourdhui ? 'Auj.' : nomJourCourt(jour.date)}</span>
      <span className="onglet__num" aria-hidden="true">{numeroJour(jour.date)}</span>
      <span className="onglet__libres" aria-hidden="true">{resume}</span>
      <span className="visuellement-cache">
        {`${jourLongFr(jour.date)}${estAujourdhui ? ", aujourd'hui" : ''} : ${resume}`}
      </span>
    </button>
  );
}

const OngletsJours = forwardRef(function OngletsJours({ decoupes, maintenant, dateMax, jourActif, rendu, onChoisir }, ref) {
  return (
    <nav className="onglets" id="onglets" aria-label="Choisir un jour" ref={ref}>
      {decoupes.map(({ jour, blocs }) => (
        // `rendu` dans la clé : les onglets sont recréés à chaque rendu, comme avant (replaceChildren).
        <Onglet
          key={`${rendu}-${jour.date}`}
          jour={jour}
          blocs={blocs}
          maintenant={maintenant}
          dateMax={dateMax}
          actif={jour.date === jourActif}
          onChoisir={onChoisir}
        />
      ))}
    </nav>
  );
});

export default OngletsJours;
