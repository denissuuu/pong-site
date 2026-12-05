/**
 * Fenêtre « Annuler avec un code » : pour annuler depuis un appareil qui n'a pas servi à réserver.
 * Étape 1 : saisie du code. Étape 2 : récapitulatif et confirmation de l'annulation.
 * S'ouvre via la méthode `ouvrir()` exposée par la ref.
 */
import { useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import Recap from './Recap.jsx';
import { annoncer } from '../communs/Annonces.jsx';
import { useFenetre, ouvrirFenetre, fermerFenetre } from '../communs/fenetre.js';
import { retrouverParCode, annulerAvecCode } from '../../api/reservations.js';
import { oublierJeton } from '../../utils/jetons.js';
import { hhmmVersMinutes } from '../../utils/dates.js';

const BoutonFermer = () => (
  <button type="button" className="fenetre__fermer" data-fermer="" aria-label="Fermer">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
  </button>
);

export default function ModalCode({ ref, onTerminee }) {
  const fenetre = useRef(null);
  const champ = useRef(null);
  const titreEtape2 = useRef(null);
  useFenetre(fenetre);

  const [ouverture, setOuverture] = useState(0);
  const [trouvee, setTrouvee] = useState(null);       // { reservation, code } une fois le code reconnu
  const [erreurCode, setErreurCode] = useState('');
  const [erreurAnnulation, setErreurAnnulation] = useState('');
  const [chargement, setChargement] = useState(false);

  useImperativeHandle(ref, () => ({
    ouvrir() {
      setTrouvee(null);
      setErreurCode('');
      setErreurAnnulation('');
      setChargement(false);
      champ.current.value = '';
      setOuverture((n) => n + 1);
    },
    estOuverte: () => fenetre.current.open,
  }));

  useLayoutEffect(() => {
    if (!ouverture) return;
    ouvrirFenetre(fenetre.current);
    champ.current.focus();
  }, [ouverture]);

  // Passage à l'étape 2 : le focus va sur son titre (annoncé par les lecteurs d'écran).
  useLayoutEffect(() => {
    if (trouvee) titreEtape2.current.focus();
  }, [trouvee]);

  async function rechercher(e) {
    e.preventDefault();
    const code = champ.current.value.trim();
    if (!code) {
      setErreurCode('Saisis ton code d\'annulation.');
      champ.current.focus();
      return;
    }
    setErreurCode('');
    setChargement(true);
    try {
      const { reservation } = await retrouverParCode(code);
      setTrouvee({ reservation, code });
    } catch (err) {
      setErreurCode(err.message);
      champ.current.select();
    } finally {
      setChargement(false);
    }
  }

  async function annuler() {
    const { reservation, code } = trouvee;
    setChargement(true);
    setErreurAnnulation('');
    try {
      await annulerAvecCode(reservation.id, code);
      oublierJeton(reservation.id); // au cas où la réservation était aussi enregistrée sur cet appareil
      fermerFenetre(fenetre.current);
      annoncer('Ta réservation est annulée. Le créneau est de nouveau libre.');
      onTerminee();
    } catch (err) {
      setErreurAnnulation(err.message);
    } finally {
      setChargement(false);
    }
  }

  const r = trouvee?.reservation;
  return (
    <dialog className="fenetre" id="fenetre-code" aria-labelledby={r ? 'titre-code-confirmation' : 'titre-code'} ref={fenetre}>
      <form className="fenetre__corps" noValidate hidden={!!r} onSubmit={rechercher}>
        <div className="fenetre__entete">
          <h2 id="titre-code">Annuler avec un code</h2>
          <BoutonFermer />
        </div>
        <div className="champ">
          <label htmlFor="code-annulation">Code d'annulation</label>
          <input className="saisie saisie--code" id="code-annulation" type="text" autoComplete="off"
                 autoCapitalize="characters" spellCheck="false" maxLength="12" required
                 placeholder="Ex. : K7FM-3QXA" aria-describedby="code-aide code-erreur"
                 aria-invalid={erreurCode ? 'true' : undefined} ref={champ} />
          <p className="aide" id="code-aide">Il s'affiche juste après la réservation, avec le lien d'annulation.</p>
          <p className="message-erreur" id="code-erreur" aria-live="polite">{erreurCode}</p>
        </div>
        <div className="fenetre__actions">
          <button type="button" className="btn btn--doux" data-fermer="">Fermer</button>
          <button type="submit" className={`btn btn--table${chargement && !r ? ' est-chargement' : ''}`}>Rechercher</button>
        </div>
      </form>

      {r && (
        <div className="fenetre__corps">
          <div className="fenetre__entete">
            <h2 id="titre-code-confirmation" tabIndex="-1" ref={titreEtape2}>Annuler cette réservation&nbsp;?</h2>
            <BoutonFermer />
          </div>
          <Recap id="recap-code" creneau={{ date: r.date, debut: hhmmVersMinutes(r.debut), duree: r.duree }} />
          <p>Réservation au nom de <strong>{r.prenom}</strong>. Le créneau redeviendra libre pour les autres joueurs.</p>
          <p className="alerte" role="alert">{erreurAnnulation}</p>
          <div className="fenetre__actions">
            <button type="button" className="btn btn--doux" data-fermer="">Garder la réservation</button>
            <button type="button" className={`btn btn--danger${chargement ? ' est-chargement' : ''}`} onClick={annuler}>Oui, annuler</button>
          </div>
        </div>
      )}
    </dialog>
  );
}
