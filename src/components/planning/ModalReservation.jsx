/**
 * Fenêtre de réservation : prénom, durée, envoi, puis confirmation animée (balle qui rebondit).
 * S'ouvre via la méthode `ouvrir(date, debut)` exposée par la ref.
 */
import { useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import Recap from './Recap.jsx';
import CodeAnnulation from './CodeAnnulation.jsx';
import { useFenetre, ouvrirFenetre, fermerFenetre } from '../communs/fenetre.js';
import { creerReservation } from '../../api/reservations.js';
import { enregistrerJeton } from '../../utils/jetons.js';
import { finMaximale } from '../../utils/planning.js';
import {
  FERMETURE, PAS, MAX_PAR_PRENOM, DUREES,
  hhmmVersMinutes, minutesVersHhmm, heureFr, dureeFr, cleDePrenom,
} from '../../utils/dates.js';

const MOTIF_PRENOM = /^\p{L}[\p{L}\p{M} '’-]*$/u;
const LIBELLES = { 30: '30 min', 60: '1h', 90: '1h30' };

export function validerPrenomLocal(prenom) {
  const n = [...prenom].length;
  if (n < 2 || n > 20) return 'Ton prénom doit faire entre 2 et 20 caractères.';
  if (!MOTIF_PRENOM.test(prenom)) return 'Uniquement des lettres, espaces, tirets ou apostrophes.';
  return '';
}

export default function ModalReservation({ ref, lireDonnees, onReservee, onConflit }) {
  const fenetre = useRef(null);
  const champPrenom = useRef(null);
  const boutonOk = useRef(null);
  useFenetre(fenetre);

  const selection = useRef(null);                   // { date, debut } du créneau en cours de réservation
  const dernierPrenom = useRef('');                 // gardé en mémoire (pas stocké) pour enchaîner deux réservations
  const [ouverture, setOuverture] = useState(0);    // incrémenté à chaque ouverture
  const [duree, setDuree] = useState(60);           // null si aucune durée n'est possible
  const [durees, setDurees] = useState({ desactivees: {}, info: '', recap: null, verrouille: false });
  const [prenomInvalide, setPrenomInvalide] = useState(false);
  const [erreurPrenom, setErreurPrenom] = useState('');
  const [erreurFormulaire, setErreurFormulaire] = useState('');
  const [chargement, setChargement] = useState(false);
  const [confirmee, setConfirmee] = useState(false);       // confirmation affichée (formulaire masqué)
  const [confirmation, setConfirmation] = useState(null);  // dernière réservation confirmée
  const [rebond, setRebond] = useState(0);                 // relance l'animation de la balle

  /**
   * Active / désactive les durées selon la place disponible et le quota du prénom.
   * Appelée aux mêmes moments qu'avant : ouverture, saisie du prénom, choix d'une durée, conflit (409).
   */
  function majDurees(dureeActuelle) {
    if (!selection.current) return;
    const { date, debut } = selection.current;
    const jour = lireDonnees().jours.find((j) => j.date === date);
    const finMax = finMaximale(jour, debut);
    const saisie = champPrenom.current.value;

    const cle = cleDePrenom(saisie.trim());
    const deja = cle.length >= 2
      ? jour.reservations.filter((r) => cleDePrenom(r.prenom) === cle).reduce((t, r) => t + r.duree, 0)
      : 0;

    const desactivees = {};
    for (const d of DUREES) desactivees[d] = debut + d > finMax || deja + d > MAX_PAR_PRENOM;
    // Si la durée choisie devient impossible, on bascule sur la plus longue possible.
    let choisie = dureeActuelle;
    if (choisie !== null && desactivees[choisie]) {
      choisie = DUREES.filter((d) => !desactivees[d]).at(-1) ?? null;
    }

    // Explication des durées grisées
    let info = '';
    if (deja >= MAX_PAR_PRENOM) {
      info = `${saisie.trim()} a déjà réservé 1h30 ce jour-là : c'est le maximum par jour.`;
    } else if (deja > 0 && DUREES.some((d) => desactivees[d] && debut + d <= finMax)) {
      info = `${saisie.trim()} a déjà ${dureeFr(deja)} ce jour-là (1h30 max par jour).`;
    } else if (finMax < debut + 90) {
      info = finMax === FERMETURE ? 'La table ferme à 21h00.' : `La table est déjà prise à ${heureFr(finMax)}.`;
    }

    setDuree(choisie);
    setDurees({ desactivees, info, recap: { date, debut, duree: choisie ?? PAS }, verrouille: choisie === null });
  }

  useImperativeHandle(ref, () => ({
    ouvrir(date, debut) {
      selection.current = { date, debut };
      setConfirmee(false);
      setErreurFormulaire('');
      setPrenomInvalide(false);
      setErreurPrenom('');
      if (!champPrenom.current.value) champPrenom.current.value = dernierPrenom.current;
      setChargement(false);
      majDurees(60); // Durée par défaut : 1h si possible, sinon 30 min.
      setOuverture((n) => n + 1);
    },
    estOuverte: () => fenetre.current.open,
  }));

  // Ouverture effective, une fois le formulaire réinitialisé.
  useLayoutEffect(() => {
    if (!ouverture) return;
    ouvrirFenetre(fenetre.current);
    if (!champPrenom.current.value) champPrenom.current.focus();
  }, [ouverture]);

  // Confirmation : le focus va sur le bouton « Super ! ».
  useLayoutEffect(() => {
    if (rebond) boutonOk.current.focus();
  }, [rebond]);

  function surSaisie() {
    if (prenomInvalide) {
      const msg = validerPrenomLocal(champPrenom.current.value.trim());
      setErreurPrenom(msg);
      if (!msg) setPrenomInvalide(false);
    }
    majDurees(duree);
  }

  async function soumettre(e) {
    e.preventDefault();
    const prenom = champPrenom.current.value.replace(/\s+/g, ' ').trim();
    const erreur = validerPrenomLocal(prenom);
    setErreurPrenom(erreur);
    if (erreur) {
      setPrenomInvalide(true);
      champPrenom.current.focus();
      return;
    }
    setPrenomInvalide(false);

    const { date, debut } = selection.current;
    setChargement(true);
    setErreurFormulaire('');

    try {
      const r = await creerReservation({ prenom, date, debut: minutesVersHhmm(debut), duree });
      enregistrerJeton(r.id, { jeton: r.jeton, date, debut: r.reservation.debut, duree });
      dernierPrenom.current = prenom;
      setConfirmation({ ...r.reservation, jeton: r.jeton, code: r.code });
      setConfirmee(true);
      setRebond((n) => n + 1);
      onReservee();
    } catch (err) {
      setErreurFormulaire(err.message);
      // Le planning a changé (créneau pris, blocage…) : on le recharge et on met à jour les durées.
      if (err.statut === 409) {
        await onConflit();
        majDurees(duree);
      }
    } finally {
      setChargement(false);
    }
  }

  const resaConfirmee = confirmation && {
    date: confirmation.date,
    debut: hhmmVersMinutes(confirmation.debut),
    duree: confirmation.duree,
  };

  return (
    <dialog className="fenetre" id="fenetre-reservation" aria-labelledby="titre-reservation" ref={fenetre}>
      <form className="fenetre__corps" id="formulaire" noValidate hidden={confirmee} onSubmit={soumettre}>
        <div className="fenetre__entete">
          <h2 id="titre-reservation">Réserver la table</h2>
          <button type="button" className="fenetre__fermer" data-fermer="" aria-label="Fermer">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
          </button>
        </div>

        <Recap id="recap-reservation" annonce creneau={durees.recap} />

        <div className="champ">
          <label htmlFor="prenom">Ton prénom</label>
          <input className="saisie" id="prenom" name="prenom" type="text" autoComplete="given-name"
                 autoCapitalize="words" spellCheck="false" maxLength="20" required
                 placeholder="Ex. : Camille" aria-describedby="prenom-aide prenom-erreur"
                 aria-invalid={prenomInvalide ? 'true' : undefined}
                 ref={champPrenom} onChange={surSaisie} />
          <p className="aide" id="prenom-aide">Il sera affiché sur le planning.</p>
          <p className="message-erreur" id="prenom-erreur" aria-live="polite">{erreurPrenom}</p>
        </div>

        <fieldset className="segments" aria-describedby="duree-info">
          <legend>Durée</legend>
          <div className="segments__options">
            {DUREES.map((d) => [
              <input key={`i${d}`} type="radio" name="duree" id={`duree-${d}`} value={String(d)}
                     checked={duree === d} disabled={!!durees.desactivees[d]} onChange={() => majDurees(d)} />,
              <label key={`l${d}`} htmlFor={`duree-${d}`}>{LIBELLES[d]}</label>,
            ])}
          </div>
          <p className="segments__info" id="duree-info" aria-live="polite">{durees.info}</p>
        </fieldset>

        <p className="alerte" id="erreur-formulaire" role="alert">{erreurFormulaire}</p>

        <div className="fenetre__actions">
          <button type="button" className="btn btn--doux" data-fermer="">Annuler</button>
          <button type="submit" className={`btn btn--balle${chargement ? ' est-chargement' : ''}`} disabled={durees.verrouille}>
            Réserver ce créneau
          </button>
        </div>
      </form>

      {/* Confirmation : la balle rebondit, puis une coche apparaît */}
      <div className="confirmation" id="confirmation" hidden={!confirmee}>
        <svg className="rebond" viewBox="0 0 112 104" aria-hidden="true" key={rebond}>
          <ellipse className="rebond__ombre" cx="56" cy="96" rx="22" ry="5" fill="currentColor" opacity=".25"/>
          <g className="rebond__balle">
            <circle cx="56" cy="58" r="32" fill="#ff6b1a"/>
            <ellipse cx="41" cy="40" rx="7.5" ry="5" fill="#fff" opacity=".45"/>
            <path className="rebond__coche" d="m42 61 10 10 18-20" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"/>
          </g>
        </svg>
        <h2 id="confirmation-titre" tabIndex="-1">
          {confirmation ? `C'est réservé, ${confirmation.prenom} !` : "C'est réservé !"}
        </h2>
        <Recap id="recap-confirmation" icone="coche" creneau={resaConfirmee} />
        <p>Tu pourras annuler depuis ce navigateur, ou depuis un autre appareil avec ce code ou ce lien&nbsp;:</p>
        {confirmation?.code && <CodeAnnulation key={confirmation.id} reservation={confirmation} />}
        <p>Bon match&nbsp;!</p>
        <button type="button" className="btn btn--table" id="confirmation-ok" ref={boutonOk}
                onClick={() => fermerFenetre(fenetre.current)}>Super&nbsp;!</button>
      </div>
    </dialog>
  );
}
