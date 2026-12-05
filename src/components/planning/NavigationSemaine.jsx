/**
 * Barre de semaine : sur-titre, titre (annoncé aux lecteurs d'écran) et boutons de navigation.
 * Avant le premier chargement : « Cette semaine », « Chargement… », flèches désactivées.
 */
import { titreSemaine } from '../../utils/dates.js';

const SUR_TITRES = ['Cette semaine', 'La semaine prochaine', 'Dans 2 semaines', 'Dans 3 semaines'];

export default function NavigationSemaine({ donnees, jourActif, onPrecedente, onSuivante, onAujourdhui }) {
  let surTitre = 'Cette semaine';
  let titre = 'Chargement…';
  let precedenteDesactivee = true;
  let suivanteDesactivee = true;
  let aujourdhuiDesactive = false;

  if (donnees) {
    const { semaine, maintenant, limites } = donnees;
    const ecart = Math.round((Date.parse(semaine) - Date.parse(limites.premiereSemaine)) / (7 * 864e5));
    surTitre = SUR_TITRES[ecart] ?? 'Semaine';
    titre = titreSemaine(semaine);
    precedenteDesactivee = semaine <= limites.premiereSemaine;
    suivanteDesactivee = semaine >= limites.derniereSemaine;
    aujourdhuiDesactive = semaine === limites.premiereSemaine && jourActif === maintenant.date;
  }

  return (
    <section className="barre" aria-labelledby="titre-semaine">
      <div className="barre__titre">
        <p className="barre__sur-titre" id="sur-titre-semaine">{surTitre}</p>
        <h2 id="titre-semaine" aria-live="polite">{titre}</h2>
      </div>
      <div className="barre__actions">
        <button type="button" className="btn btn--icone" id="precedente" aria-label="Semaine précédente" disabled={precedenteDesactivee} onClick={onPrecedente}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>
        </button>
        <button type="button" className="btn" id="aujourdhui" disabled={aujourdhuiDesactive} onClick={onAujourdhui}>Aujourd'hui</button>
        <button type="button" className="btn btn--icone" id="suivante" aria-label="Semaine suivante" disabled={suivanteDesactivee} onClick={onSuivante}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>
        </button>
      </div>
    </section>
  );
}
