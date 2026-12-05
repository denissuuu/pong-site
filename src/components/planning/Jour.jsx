/**
 * Une colonne du planning (desktop) / la journée affichée (mobile).
 */
import Creneau from './Creneau.jsx';
import { jourCourtFr, jourLongFr, nomJourCourt, numeroJour } from '../../utils/dates.js';

export default function Jour({ jour, blocs, maintenant, jourActif, onReserver, onAnnuler }) {
  const estAujourdhui = jour.date === maintenant.date;
  const classes = ['jour'];
  if (jour.date === jourActif) classes.push('est-actif');
  if (estAujourdhui) classes.push('est-aujourdhui');
  if (jour.date < maintenant.date) classes.push('est-passe');

  const titreId = `titre-${jour.date}`;
  return (
    <section className={classes.join(' ')} id={`jour-${jour.date}`} aria-labelledby={titreId}>
      <h3 className="jour__titre" id={titreId} aria-label={`${jourLongFr(jour.date)}${estAujourdhui ? ", aujourd'hui" : ''}`}>
        <span className="jour__nom">{nomJourCourt(jour.date)}</span>
        <span className="jour__num">{numeroJour(jour.date)}</span>
      </h3>
      <h3 className="jour__titre-mobile">
        {estAujourdhui ? `Aujourd'hui, ${jourLongFr(jour.date)}` : jourCourtFr(jour.date).replace(/\.$/, '')}
      </h3>
      <div className="jour__creneaux">
        {blocs.map((b) => (
          <Creneau key={`${b.type}-${b.debut}`} jour={jour} bloc={b} onReserver={onReserver} onAnnuler={onAnnuler} />
        ))}
      </div>
    </section>
  );
}
