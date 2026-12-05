/**
 * Récapitulatif d'un créneau (jour + heures), utilisé dans les deux fenêtres.
 * `creneau` vaut null tant qu'aucun créneau n'a été choisi (spans vides, comme dans l'ancien HTML).
 */
import { heureFr, jourCourtFr } from '../../utils/dates.js';

const ICONES = {
  calendrier: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>
  ),
  coche: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>
  ),
};

export default function Recap({ id, icone = 'calendrier', creneau, annonce = false }) {
  return (
    <div className="recap" id={id} aria-live={annonce ? 'polite' : undefined}>
      <span className="recap__icone" aria-hidden="true">
        {ICONES[icone]}
      </span>
      <span>
        <span className="recap__jour">{creneau && jourCourtFr(creneau.date)}</span><br />
        <span className="recap__heures">
          {creneau && (
            <>
              {heureFr(creneau.debut)}
              <span className="recap__fleche" aria-label="à"> → </span>
              {heureFr(creneau.debut + creneau.duree)}
            </>
          )}
        </span>
      </span>
    </div>
  );
}
