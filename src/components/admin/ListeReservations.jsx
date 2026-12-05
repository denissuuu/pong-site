/**
 * Réservations filtrées, regroupées par jour.
 */
import LigneReservation from './LigneReservation.jsx';
import Icone from '../communs/Icone.jsx';
import { estTerminee, majuscule, normaliser } from './outils.js';
import { jourLongFr } from '../../utils/dates.js';

export default function ListeReservations({ donnees, filtres, rendu, supprimer, recharger }) {
  let contenu = null;
  if (donnees) {
    const { reservations, maintenant } = donnees;
    const filtreDate = filtres.date;
    const filtrePrenom = normaliser(filtres.prenom.trim());
    const avecPassees = filtres.passees;
    const visibles = reservations.filter((r) =>
      (!filtreDate || r.date === filtreDate) &&
      (!filtrePrenom || normaliser(r.prenom).includes(filtrePrenom)) &&
      (avecPassees || filtreDate || !estTerminee(r, maintenant)),
    );

    if (!visibles.length) {
      contenu = (
        <div className="vide" key={rendu}>
          <Icone nom="raquette" />
          {filtreDate || filtrePrenom ? 'Aucune réservation ne correspond à ces filtres.' : 'Aucune réservation à venir.'}
        </div>
      );
    } else {
      // Regroupement par jour
      const parJour = Map.groupBy
        ? Map.groupBy(visibles, (r) => r.date)
        : visibles.reduce((m, r) => m.set(r.date, [...(m.get(r.date) || []), r]), new Map());

      // `rendu` dans les clés : la liste est recréée à chaque rendu (l'animation d'apparition rejoue, comme avant).
      contenu = [...parJour].map(([date, liste]) => (
        <section className={`groupe-jour${date === maintenant.date ? ' est-aujourdhui' : ''}`} key={`${rendu}-${date}`}>
          <h3>
            {date === maintenant.date ? `Aujourd'hui, ${jourLongFr(date)}` : majuscule(jourLongFr(date))}
            <span className="compte">{`${liste.length} réservation${liste.length > 1 ? 's' : ''}`}</span>
          </h3>
          <ul className="liste">
            {liste.map((r) => (
              <LigneReservation key={r.id} r={r} maintenant={maintenant} supprimer={supprimer} recharger={recharger} />
            ))}
          </ul>
        </section>
      ));
    }
  }

  return <div id="liste-reservations" aria-live="polite">{contenu}</div>;
}
