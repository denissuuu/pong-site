/**
 * Page publique : planning de la semaine, réservation et annulation.
 * Le HTML produit est identique à l'ancienne version vanilla (mêmes balises, classes et attributs).
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import EnTete from '../components/planning/EnTete.jsx';
import NavigationSemaine from '../components/planning/NavigationSemaine.jsx';
import Legende from '../components/planning/Legende.jsx';
import OngletsJours from '../components/planning/OngletsJours.jsx';
import Planning from '../components/planning/Planning.jsx';
import PiedDePage from '../components/planning/PiedDePage.jsx';
import ModalReservation from '../components/planning/ModalReservation.jsx';
import ModalAnnulation from '../components/planning/ModalAnnulation.jsx';
import Annonces, { annoncer } from '../components/communs/Annonces.jsx';
import { lireSemaine } from '../api/reservations.js';
import { nettoyerJetons } from '../utils/jetons.js';
import { ajouterJours } from '../utils/dates.js';
import { decouperJour } from '../utils/planning.js';

export default function Accueil() {
  // État « métier » gardé dans une ref, comme l'objet `etat` de l'ancienne version :
  // il est lu par les minuteries et les gestionnaires d'événements sans fermeture périmée.
  const etat = useRef({ donnees: null, jourActif: null }).current;

  // Chaque appel à rendre() incrémente `compteur` : la grille et les onglets sont alors recréés.
  const [vue, setVue] = useState({ compteur: 0, direction: null, cleFocus: null });
  const [erreurChargement, setErreurChargement] = useState(null);

  const grille = useRef(null);
  const onglets = useRef(null);
  const fenetreResa = useRef(null);
  const fenetreAnnul = useRef(null);

  // -------------------------------------------------------------------------
  // Rendu et chargement
  // -------------------------------------------------------------------------
  function rendre(direction = null) {
    // Mémorise le créneau qui avait le focus pour le restaurer après le rendu.
    const actif = document.activeElement;
    const cleFocus = grille.current?.contains(actif) ? actif.dataset.cle : null;
    setVue((v) => ({ compteur: v.compteur + 1, direction, cleFocus }));
  }

  async function charger(semaine, { direction = null, silencieux = false } = {}) {
    try {
      const donnees = await lireSemaine(semaine);
      etat.donnees = donnees;
      nettoyerJetons(donnees.maintenant, donnees.jours);

      // Jour affiché sur mobile : on garde le même jour de la semaine si possible.
      const dates = donnees.jours.map((j) => j.date);
      if (!dates.includes(etat.jourActif)) {
        const decalage = etat.jourActif ? dates.findIndex((d) => d.slice(8) === etat.jourActif.slice(8)) : -1;
        etat.jourActif = dates.includes(donnees.maintenant.date) ? donnees.maintenant.date : dates[Math.max(decalage, 0)];
      }
      rendre(direction);
    } catch (e) {
      if (!silencieux) annoncer(e.message, 'erreur');
      if (!etat.donnees) setErreurChargement(e.message);
    }
  }

  // Découpage des journées, recalculé uniquement à chaque rendu explicite.
  const decoupes = useMemo(() => {
    if (!etat.donnees) return null;
    const { jours, maintenant, limites } = etat.donnees;
    return jours.map((jour) => ({ jour, blocs: decouperJour(jour, maintenant, limites.dateMax) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vue.compteur]);

  // Après chaque rendu : centrage de l'onglet actif, animation de transition, restauration du focus.
  useLayoutEffect(() => {
    if (!vue.compteur) return;
    const nav = onglets.current;
    const ongletActif = nav.querySelector('[aria-pressed="true"]');
    if (ongletActif && nav.scrollWidth > nav.clientWidth) {
      nav.scrollLeft = ongletActif.offsetLeft - (nav.clientWidth - ongletActif.offsetWidth) / 2;
    }

    if (vue.direction) {
      const g = grille.current;
      g.classList.remove('entree-suivante', 'entree-precedente');
      void g.offsetWidth; // relance l'animation
      g.classList.add(vue.direction === 'suivante' ? 'entree-suivante' : 'entree-precedente');
    }

    if (vue.cleFocus) grille.current.querySelector(`[data-cle="${CSS.escape(vue.cleFocus)}"]`)?.focus();
  }, [vue]);

  // -------------------------------------------------------------------------
  // Navigation
  // -------------------------------------------------------------------------
  function changerSemaine(decalage) {
    const cible = ajouterJours(etat.donnees.semaine, 7 * decalage);
    charger(cible, { direction: decalage > 0 ? 'suivante' : 'precedente' });
  }

  function allerAujourdhui() {
    if (!etat.donnees) return;
    const { semaine, limites, maintenant } = etat.donnees;
    etat.jourActif = maintenant.date;
    if (semaine === limites.premiereSemaine) rendre();
    else charger(limites.premiereSemaine, { direction: 'precedente' });
    document.getElementById(`jour-${maintenant.date}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function choisirJour(date) {
    etat.jourActif = date;
    rendre();
  }

  const rechargerSilencieux = () => charger(etat.donnees.semaine, { silencieux: true });

  // -------------------------------------------------------------------------
  // Initialisation et rafraîchissement automatique
  // -------------------------------------------------------------------------
  useEffect(() => {
    charger();

    // Toutes les minutes quand la page est visible, et au retour sur l'onglet
    // (les créneaux passés se grisent, les nouvelles réservations apparaissent).
    const fenetreOuverte = () => fenetreResa.current.estOuverte() || fenetreAnnul.current.estOuverte();
    const minuterie = setInterval(() => {
      if (document.visibilityState === 'visible' && !fenetreOuverte() && etat.donnees) {
        charger(etat.donnees.semaine, { silencieux: true });
      }
    }, 60_000);
    const surVisibilite = () => {
      if (document.visibilityState === 'visible' && etat.donnees && !fenetreOuverte()) {
        charger(etat.donnees.semaine, { silencieux: true });
      }
    };
    document.addEventListener('visibilitychange', surVisibilite);

    // Changement de largeur (rotation, redimensionnement) : les libellés "passé" s'adaptent.
    const requeteMedia = window.matchMedia('(max-width: 899px)');
    const surLargeur = () => etat.donnees && rendre();
    requeteMedia.addEventListener('change', surLargeur);

    return () => {
      clearInterval(minuterie);
      document.removeEventListener('visibilitychange', surVisibilite);
      requeteMedia.removeEventListener('change', surLargeur);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const donnees = etat.donnees;

  return (
    <>
      <a className="lien-evitement" href="#planning">Aller au planning</a>

      {/* ======================= En-tête ======================= */}
      <EnTete />

      {/* ======================= Planning ======================= */}
      <main id="planning" className="conteneur" tabIndex="-1">
        <NavigationSemaine
          donnees={donnees}
          jourActif={etat.jourActif}
          onPrecedente={() => changerSemaine(-1)}
          onSuivante={() => changerSemaine(1)}
          onAujourdhui={allerAujourdhui}
        />

        <Legende />

        {/* Onglets des jours (téléphone) */}
        <OngletsJours
          ref={onglets}
          decoupes={decoupes ?? []}
          maintenant={donnees?.maintenant}
          dateMax={donnees?.limites.dateMax}
          jourActif={etat.jourActif}
          rendu={vue.compteur}
          onChoisir={choisirJour}
        />

        {/* Grille de la semaine */}
        <Planning
          ref={grille}
          decoupes={decoupes}
          maintenant={donnees?.maintenant}
          jourActif={etat.jourActif}
          rendu={vue.compteur}
          erreur={erreurChargement}
          onReserver={(date, debut) => fenetreResa.current.ouvrir(date, debut)}
          onAnnuler={(r) => fenetreAnnul.current.ouvrir(r)}
        />

        <p className="note-appareil">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M11 18.5h2"/></svg>
          Réservé depuis un autre appareil&nbsp;? Contacte la mairie pour annuler.
        </p>
      </main>

      {/* ======================= Pied de page (RGPD) ======================= */}
      <PiedDePage />

      {/* ======================= Fenêtres ======================= */}
      <ModalReservation
        ref={fenetreResa}
        lireDonnees={() => etat.donnees}
        onReservee={rechargerSilencieux}
        onConflit={rechargerSilencieux}
      />
      <ModalAnnulation ref={fenetreAnnul} onTerminee={rechargerSilencieux} />

      {/* Messages (lus par les lecteurs d'écran) */}
      <Annonces ariaAtomic="false" />
    </>
  );
}
