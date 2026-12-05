/**
 * Un bloc du planning : créneau libre (bouton), passé, fermé, bloqué, réservé ou « ta réservation ».
 */
import Icone from '../communs/Icone.jsx';
import { OUVERTURE, PAS, ajouterJours, heureFr, jourCourtFr, jourLongFr } from '../../utils/dates.js';

/** Sous 900 px, les blocs « passé » d'une seule demi-heure affichent aussi leur plage horaire. */
const estMobile = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 899px)').matches;

export default function Creneau({ jour, bloc, onReserver, onAnnuler }) {
  const nbLignes = (bloc.fin - bloc.debut) / PAS;
  const placement = { gridRow: `${(bloc.debut - OUVERTURE) / PAS + 1} / span ${nbLignes}` };
  const court = nbLignes === 1 ? ' est-court' : '';
  const plage = `${heureFr(bloc.debut)} – ${heureFr(bloc.fin)}`;
  const cle = `${jour.date}-${bloc.debut}`;

  switch (bloc.type) {
    case 'libre':
      return (
        <button
          type="button"
          className="creneau creneau--libre"
          style={placement}
          data-cle={cle}
          aria-label={`Réserver le ${jourLongFr(jour.date)} à ${heureFr(bloc.debut)}`}
          onClick={() => onReserver(jour.date, bloc.debut)}
        >
          <span className="creneau__heure">{heureFr(bloc.debut)}</span>
          <span className="creneau__etat">Libre</span>
          <span className="creneau__cta" aria-hidden="true">Réserver<Icone nom="chevron" /></span>
        </button>
      );

    case 'passe':
      return (
        <div className="creneau creneau--passe" style={placement}>
          <span>{nbLignes > 1 || estMobile() ? `${plage} · passé` : 'Passé'}</span>
        </div>
      );

    case 'ferme':
      return (
        <div className="creneau creneau--ferme" style={placement}>
          <span>{`Réservable à partir du ${jourCourtFr(ajouterJours(jour.date, -21))}`}</span>
        </div>
      );

    case 'bloque':
      return (
        <div className={`creneau creneau--bloque${court}`} style={placement}>
          <Icone nom="cadenas" />
          <span className="creneau__texte">
            <span className="visuellement-cache">Indisponible : </span>
            <span className="creneau__nom">{bloc.objet.motif}</span>
            <span className="creneau__detail">{bloc.objet.journee ? 'Toute la journée' : plage}</span>
          </span>
        </div>
      );

    case 'reserve':
      return (
        <div className={`creneau creneau--reserve${court}${bloc.termine ? ' est-passe' : ''}`} style={placement}>
          <span className="icone-raquette"><Icone nom="raquette" /></span>
          <span className="creneau__texte">
            <span className="visuellement-cache">Réservé par </span>
            <span className="creneau__nom">{bloc.objet.prenom}</span>
            <span className="creneau__detail">{plage}</span>
          </span>
        </div>
      );

    case 'moi': {
      const r = bloc.objet;
      return (
        <div className={`creneau creneau--moi${court}${bloc.termine ? ' est-passe' : ''}`} style={placement}>
          <span className="creneau__texte">
            <span className="badge-moi">{court ? 'Toi' : 'Ta réservation'}</span>
            <span className="creneau__nom">{r.prenom}</span>
            <span className="creneau__detail">{plage}</span>
          </span>
          {!bloc.termine && (
            <button
              type="button"
              className="btn-annuler"
              data-cle={cle}
              aria-label={`Annuler ta réservation du ${jourLongFr(jour.date)} à ${heureFr(bloc.debut)}`}
              title="Annuler"
              onClick={() => onAnnuler(r)}
            >
              <Icone nom="croix" /><span>Annuler</span>
            </button>
          )}
        </div>
      );
    }
  }
  return null;
}
