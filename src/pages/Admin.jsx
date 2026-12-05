/**
 * Espace mairie.
 * Le mot de passe est saisi par l'utilisateur, envoyé dans l'en-tête Authorization,
 * et conservé uniquement en sessionStorage (effacé à la fermeture de l'onglet).
 * Il n'est jamais écrit dans le code.
 */
import { useEffect, useRef, useState } from 'react';
import Annonces, { annoncer } from '../components/communs/Annonces.jsx';
import FormulaireBlocage from '../components/admin/FormulaireBlocage.jsx';
import ListeReservations from '../components/admin/ListeReservations.jsx';
import { estTerminee } from '../components/admin/outils.js';
import * as apiAdmin from '../api/admin.js';

const CLE_SESSION = 'pingpong-saulnieres.admin';

// ---------------------------------------------------------------------------
// Session
// ---------------------------------------------------------------------------
function lireSession() {
  try { return sessionStorage.getItem(CLE_SESSION); } catch { return null; }
}
function ecrireSession(valeur) {
  try {
    if (valeur) sessionStorage.setItem(CLE_SESSION, valeur);
    else sessionStorage.removeItem(CLE_SESSION);
  } catch { /* indisponible : il faudra se reconnecter à chaque visite */ }
}

export default function Admin() {
  const etat = useRef({ motDePasse: null, donnees: null }).current;

  const [connecte, setConnecte] = useState(false);
  const [donnees, setDonnees] = useState(null);      // dernières données affichées
  const [rendu, setRendu] = useState(0);             // incrémenté à chaque rendu des listes
  const [renduResa, setRenduResa] = useState(0);     // idem, + à chaque changement de filtre
  const [filtres, setFiltres] = useState({ date: '', prenom: '', passees: false });
  const [erreurConnexion, setErreurConnexion] = useState('');
  const [chargementConnexion, setChargementConnexion] = useState(false);
  const [initialise, setInitialise] = useState(false);
  const [aujourdhui, setAujourdhui] = useState(undefined);

  const motDePasse = useRef(null);
  const contenu = useRef(null);
  const dateBlocage = useRef(null);

  // -------------------------------------------------------------------------
  // Chargement et rendu
  // -------------------------------------------------------------------------
  function rendre(d) {
    setDonnees(d);
    setRendu((n) => n + 1);
    setRenduResa((n) => n + 1);
  }

  function deconnecter() {
    etat.motDePasse = null;
    etat.donnees = null;
    ecrireSession(null);
    setConnecte(false);
    motDePasse.current.value = '';
  }

  /** Requête authentifiée ; en cas de 401 on revient à l'écran de connexion. */
  async function api(fonction, ...args) {
    try {
      return await fonction(etat.motDePasse, ...args);
    } catch (e) {
      if (e.statut === 401) {
        deconnecter();
        setErreurConnexion('Session expirée ou mot de passe modifié. Reconnecte-toi.');
      }
      throw e;
    }
  }

  async function recharger() {
    etat.donnees = await api(apiAdmin.lireTout);
    rendre(etat.donnees);
    return etat.donnees;
  }

  async function connecter(mdp) {
    etat.motDePasse = mdp;
    etat.donnees = await apiAdmin.lireTout(mdp);
    ecrireSession(mdp);
    setConnecte(true);
    // Formulaire de blocage : date minimale et date par défaut = aujourd'hui
    const jour = etat.donnees.maintenant.date;
    setAujourdhui(jour);
    if (!dateBlocage.current.value) dateBlocage.current.value = jour;
    setInitialise(true);
    rendre(etat.donnees);
  }

  async function surConnexion(e) {
    e.preventDefault();
    const mdp = motDePasse.current.value;
    setErreurConnexion('');
    if (!mdp) {
      setErreurConnexion('Saisis le mot de passe.');
      return;
    }
    setChargementConnexion(true);
    try {
      await connecter(mdp);
      contenu.current.focus();
    } catch (err) {
      etat.motDePasse = null;
      setErreurConnexion(err.message);
      motDePasse.current.select();
    } finally {
      setChargementConnexion(false);
    }
  }

  function changerFiltre(cle, valeur) {
    setFiltres((f) => ({ ...f, [cle]: valeur }));
    if (etat.donnees) setRenduResa((n) => n + 1);
  }

  // Reconnexion automatique si une session est ouverte dans cet onglet
  useEffect(() => {
    const session = lireSession();
    if (session) {
      connecter(session).catch(() => {
        ecrireSession(null);
        setConnecte(false);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Résumé
  const m = donnees?.maintenant;
  const blocagesActifs = donnees ? donnees.blocages.filter((b) => b.date >= m.date) : null;

  return (
    <>
      <a className="lien-evitement" href="#contenu">Aller au contenu</a>

      <header className="entete entete--compacte">
        <div className="conteneur entete__ligne">
          <div>
            <p className="entete__marque">
              <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="#ff6b1a"/><path d="M6.5 11.5c5 2.5 14 2.5 19 0" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="1.6" strokeLinecap="round"/></svg>
              Ping-pong · Saulnières
            </p>
            <h1>Espace mairie</h1>
          </div>
          <div className="entete__actions">
            <a className="btn btn--clair btn--petit" href="/">Voir le planning</a>
            <button type="button" className="btn btn--clair btn--petit" id="deconnexion" hidden={!connecte} onClick={deconnecter}>Se déconnecter</button>
          </div>
        </div>
      </header>

      <main id="contenu" className="conteneur" tabIndex="-1" ref={contenu}>

        {/* ============ Connexion ============ */}
        <section className="carte carte--connexion" id="ecran-connexion" aria-labelledby="titre-connexion" hidden={connecte}>
          <div className="connexion__icone" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>
          </div>
          <h2 id="titre-connexion">Connexion</h2>
          <p className="aide">Accès réservé au personnel de la mairie.</p>
          <form id="form-connexion" className="pile" noValidate onSubmit={surConnexion}>
            <div className="champ">
              <label htmlFor="mot-de-passe">Mot de passe</label>
              <input className="saisie" type="password" id="mot-de-passe" autoComplete="current-password" required ref={motDePasse} />
            </div>
            <p className="alerte" id="erreur-connexion" role="alert">{erreurConnexion}</p>
            <button type="submit" className={`btn btn--table${chargementConnexion ? ' est-chargement' : ''}`}>Se connecter</button>
          </form>
        </section>

        {/* ============ Tableau de bord ============ */}
        <div id="ecran-admin" className="tableau" hidden={!connecte}>

          {/* Résumé */}
          <section className="resume" aria-label="En bref">
            <div className="resume__case"><span className="resume__chiffre" id="stat-aujourdhui">{donnees ? donnees.reservations.filter((r) => r.date === m.date).length : '–'}</span><span>aujourd'hui</span></div>
            <div className="resume__case"><span className="resume__chiffre" id="stat-avenir">{donnees ? donnees.reservations.filter((r) => !estTerminee(r, m)).length : '–'}</span><span>à venir</span></div>
            <div className="resume__case"><span className="resume__chiffre" id="stat-blocages">{donnees ? blocagesActifs.length : '–'}</span><span>blocages actifs</span></div>
          </section>

          <div className="tableau__colonnes">
            {/* Blocages */}
            <FormulaireBlocage
              aujourdhui={aujourdhui}
              initialise={initialise}
              refDate={dateBlocage}
              blocages={blocagesActifs}
              rendu={rendu}
              creer={(corps) => api(apiAdmin.creerBlocage, corps)}
              supprimerBlocage={(id) => api(apiAdmin.supprimerBlocage, id)}
              supprimerReservation={(id) => api(apiAdmin.supprimerReservation, id)}
              recharger={recharger}
            />

            {/* Réservations */}
            <section className="carte" aria-labelledby="titre-reservations">
              <div className="carte__entete">
                <h2 id="titre-reservations">Réservations</h2>
                <button type="button" className="btn btn--petit" id="rafraichir"
                        onClick={() => recharger().then(() => annoncer('Liste à jour.')).catch((e) => annoncer(e.message, 'erreur'))}>
                  Actualiser
                </button>
              </div>

              <div className="filtres">
                <div className="champ">
                  <label htmlFor="filtre-date">Date</label>
                  <input className="saisie" type="date" id="filtre-date" onChange={(e) => changerFiltre('date', e.target.value)} />
                </div>
                <div className="champ">
                  <label htmlFor="filtre-prenom">Prénom</label>
                  <input className="saisie" type="search" id="filtre-prenom" placeholder="Rechercher…" onChange={(e) => changerFiltre('prenom', e.target.value)} />
                </div>
                <label className="case">
                  <input type="checkbox" id="filtre-passees" onChange={(e) => changerFiltre('passees', e.target.checked)} />
                  Afficher les réservations passées
                </label>
              </div>

              <ListeReservations
                donnees={donnees}
                filtres={filtres}
                rendu={renduResa}
                supprimer={(id) => api(apiAdmin.supprimerReservation, id)}
                recharger={recharger}
              />
            </section>
          </div>
        </div>
      </main>

      <Annonces />
    </>
  );
}
