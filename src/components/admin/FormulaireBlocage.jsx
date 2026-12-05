/**
 * Carte « Bloquer la table » : formulaire de blocage, conflits éventuels et liste des blocages à venir.
 */
import { useLayoutEffect, useRef, useState } from 'react';
import ListeBlocages from './ListeBlocages.jsx';
import LigneReservation from './LigneReservation.jsx';
import { annoncer } from '../communs/Annonces.jsx';
import { OUVERTURE, FERMETURE, PAS, heureFr, minutesVersHhmm } from '../../utils/dates.js';

const options = (de, a) => {
  const liste = [];
  for (let m = de; m <= a; m += PAS) {
    liste.push(<option key={m} value={minutesVersHhmm(m)}>{heureFr(m)}</option>);
  }
  return liste;
};

/** Sélectionne l'option par défaut (attribut `selected`, comme avant), une seule fois. */
const selectionner = (select, valeur) => {
  select.querySelector(`option[value="${valeur}"]`).defaultSelected = true;
};

export default function FormulaireBlocage({
  aujourdhui, initialise, refDate, blocages, rendu, maintenant,
  creer, supprimerBlocage, supprimerReservation, recharger,
}) {
  const [journee, setJournee] = useState(true);
  const selectDebut = useRef(null);
  const selectFin = useRef(null);
  const [erreur, setErreur] = useState('');
  const [chargement, setChargement] = useState(false);
  const [conflits, setConflits] = useState(null); // { liste, maintenant, rendu }

  // Options horaires : De 14h00, À 16h00 par défaut
  useLayoutEffect(() => {
    if (!initialise) return;
    selectionner(selectDebut.current, minutesVersHhmm(14 * 60));
    selectionner(selectFin.current, minutesVersHhmm(16 * 60));
  }, [initialise]);

  async function soumettre(e) {
    e.preventDefault();
    const formulaire = e.currentTarget;
    setErreur('');
    setConflits(null);
    setChargement(true);
    try {
      const resultat = await creer({
        date: formulaire.querySelector('#blocage-date').value,
        journee,
        debut: journee ? undefined : selectDebut.current.value,
        fin: journee ? undefined : selectFin.current.value,
        motif: formulaire.querySelector('#blocage-motif').value,
      });
      annoncer('Blocage enregistré.');
      const donnees = await recharger();
      // Réservations déjà présentes sur la plage bloquée : la mairie décide quoi en faire.
      if (resultat.conflits?.length) {
        setConflits({ liste: resultat.conflits, maintenant: donnees.maintenant, rendu: Date.now() });
      }
    } catch (err) {
      setErreur(err.message);
    } finally {
      setChargement(false);
    }
  }

  const n = conflits?.liste.length ?? 0;
  return (
    <section className="carte" aria-labelledby="titre-blocages">
      <h2 id="titre-blocages">Bloquer la table</h2>
      <p className="aide">Entretien, événement, intempéries… Le créneau apparaîtra comme indisponible.</p>

      <form id="form-blocage" className="pile" noValidate onSubmit={soumettre}>
        <div className="champ">
          <label htmlFor="blocage-date">Date</label>
          <input className="saisie" type="date" id="blocage-date" required min={aujourdhui} ref={refDate} />
        </div>

        <label className="interrupteur">
          <input type="checkbox" id="blocage-journee" checked={journee} onChange={(e) => setJournee(e.target.checked)} />
          <span className="interrupteur__piste" aria-hidden="true"></span>
          Toute la journée
        </label>

        <div className="deux-colonnes" id="blocage-horaires" hidden={journee}>
          <div className="champ">
            <label htmlFor="blocage-debut">De</label>
            <select className="saisie" id="blocage-debut" ref={selectDebut}>
              {initialise && options(OUVERTURE, FERMETURE - PAS)}
            </select>
          </div>
          <div className="champ">
            <label htmlFor="blocage-fin">À</label>
            <select className="saisie" id="blocage-fin" ref={selectFin}>
              {initialise && options(OUVERTURE + PAS, FERMETURE)}
            </select>
          </div>
        </div>

        <div className="champ">
          <label htmlFor="blocage-motif">Motif (affiché au public)</label>
          <input className="saisie" type="text" id="blocage-motif" maxLength="80" list="motifs" placeholder="Entretien de la table" required />
          <datalist id="motifs">
            <option value="Entretien de la table" />
            <option value="Événement municipal" />
            <option value="Intempéries" />
            <option value="Tournoi" />
            <option value="Travaux" />
          </datalist>
        </div>

        <p className="alerte" id="erreur-blocage" role="alert">{erreur}</p>
        <div id="conflits" className="avertissement" hidden={!n}>
          {n > 0 && [
            <p key={`${conflits.rendu}-p`}>
              <strong>{`${n} réservation${n > 1 ? 's' : ''} déjà présente${n > 1 ? 's' : ''} sur cette plage.`}</strong>
              {' Elles restent valables tant que tu ne les supprimes pas :'}
            </p>,
            <ul className="liste" key={`${conflits.rendu}-ul`}>
              {conflits.liste.map((r) => (
                <LigneReservation key={r.id} r={r} maintenant={conflits.maintenant} supprimer={supprimerReservation} recharger={recharger} />
              ))}
            </ul>,
          ]}
        </div>
        <button type="submit" className={`btn btn--table${chargement ? ' est-chargement' : ''}`}>Bloquer ce créneau</button>
      </form>

      <h3 className="sous-titre">Blocages à venir</h3>
      <ListeBlocages blocages={blocages} rendu={rendu} supprimer={supprimerBlocage} recharger={recharger} />
    </section>
  );
}
