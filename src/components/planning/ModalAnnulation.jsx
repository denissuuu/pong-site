/**
 * Fenêtre d'annulation d'une réservation faite depuis ce navigateur.
 * S'ouvre via la méthode `ouvrir(reservation)` exposée par la ref.
 */
import { useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import Recap from './Recap.jsx';
import { annoncer } from '../communs/Annonces.jsx';
import { useFenetre, ouvrirFenetre, fermerFenetre } from '../communs/fenetre.js';
import { annulerReservation } from '../../api/reservations.js';
import { jetonDe, oublierJeton } from '../../utils/jetons.js';
import { hhmmVersMinutes } from '../../utils/dates.js';

export default function ModalAnnulation({ ref, onTerminee }) {
  const fenetre = useRef(null);
  useFenetre(fenetre);

  const [reservation, setReservation] = useState(null);
  const [ouverture, setOuverture] = useState(0);
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(false);

  useImperativeHandle(ref, () => ({
    ouvrir(r) {
      setReservation(r);
      setErreur('');
      setOuverture((n) => n + 1);
    },
    estOuverte: () => fenetre.current.open,
  }));

  useLayoutEffect(() => {
    if (ouverture) ouvrirFenetre(fenetre.current);
  }, [ouverture]);

  async function confirmer() {
    const r = reservation;
    setChargement(true);
    try {
      await annulerReservation(r.id, jetonDe(r.id));
      oublierJeton(r.id);
      fermerFenetre(fenetre.current);
      annoncer('Ta réservation est annulée. Le créneau est de nouveau libre.');
    } catch (err) {
      if (err.statut === 404 || err.statut === 403) {
        oublierJeton(r.id);
        fermerFenetre(fenetre.current);
        annoncer(err.message, 'erreur');
      } else {
        setErreur(err.message);
      }
    } finally {
      setChargement(false);
      onTerminee();
    }
  }

  const creneau = reservation && {
    date: reservation.date,
    debut: hhmmVersMinutes(reservation.debut),
    duree: reservation.duree,
  };

  return (
    <dialog className="fenetre" id="fenetre-annulation" aria-labelledby="titre-annulation" ref={fenetre}>
      <div className="fenetre__corps">
        <div className="fenetre__entete">
          <h2 id="titre-annulation">Annuler ta réservation&nbsp;?</h2>
          <button type="button" className="fenetre__fermer" data-fermer="" aria-label="Fermer">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
          </button>
        </div>
        <Recap id="recap-annulation" creneau={creneau} />
        <p>Le créneau redeviendra libre pour les autres joueurs.</p>
        <p className="alerte" id="erreur-annulation" role="alert">{erreur}</p>
        <div className="fenetre__actions">
          <button type="button" className="btn btn--doux" data-fermer="">Garder ma réservation</button>
          <button type="button" className={`btn btn--danger${chargement ? ' est-chargement' : ''}`} id="confirmer-annulation" onClick={confirmer}>Oui, annuler</button>
        </div>
      </div>
    </dialog>
  );
}
