/**
 * Page « Mentions légales » : éditeur et hébergeur (LCEN), données personnelles (RGPD, art. 13)
 * et accessibilité. Les informations viennent de src/config/mentions.js.
 */
import PiedDePage from '../components/planning/PiedDePage.jsx';
import { MENTIONS } from '../config/mentions.js';

export default function MentionsLegales() {
  const { editeur, directeurPublication, hebergeur, dpo, encadrementTransfert, accessibilite } = MENTIONS;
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
            <h1>Mentions légales</h1>
          </div>
          <div className="entete__actions">
            <a className="btn btn--clair btn--petit" href="/">Voir le planning</a>
          </div>
        </div>
      </header>

      <main id="contenu" className="conteneur mentions" tabIndex="-1">
        <section className="carte" id="editeur" aria-labelledby="titre-editeur">
          <h2 id="titre-editeur">Éditeur et hébergeur</h2>
          <p><strong>Éditeur :</strong> {editeur.nom}, {editeur.adresse}.</p>
          <p><strong>Téléphone :</strong> {editeur.telephone}. <strong>Courriel :</strong> {editeur.courriel}.</p>
          <p><strong>Directeur de la publication :</strong> {directeurPublication}.</p>
          <p>
            <strong>Hébergeur :</strong> {hebergeur.nom}, {hebergeur.adresse} (<a href={hebergeur.site}>{hebergeur.site.replace('https://', '')}</a>).
          </p>
        </section>

        <section className="carte" id="donnees" aria-labelledby="titre-donnees">
          <h2 id="titre-donnees">Données personnelles</h2>
          <p>
            <strong>Responsable du traitement :</strong> la commune de Saulnières, représentée par son maire.
            Délégué à la protection des données : {dpo}.
          </p>
          <p>
            <strong>Données collectées :</strong> le prénom saisi lors de la réservation, avec la date et l'heure du créneau.
            Aucun cookie, aucune mesure d'audience. Le stockage local du navigateur sert uniquement à permettre
            l'annulation depuis l'appareil qui a réservé.
          </p>
          <p>
            <strong>Finalité et base légale :</strong> gestion des réservations de la table de ping-pong communale,
            dans le cadre d'une mission d'intérêt public (article 6-1-e du RGPD).
          </p>
          <p>
            <strong>Destinataires :</strong> le prénom est visible par tous sur le planning. Les données sont accessibles
            aux agents de la mairie et à l'hébergeur, situé aux États-Unis (transfert encadré par : {encadrementTransfert}).
          </p>
          <p>
            <strong>Durée de conservation :</strong> 7 jours après la date du créneau, puis suppression automatique.
          </p>
          <p>
            <strong>Tes droits :</strong> accès, rectification, effacement, limitation et opposition, en écrivant à la mairie
            ou à son délégué à la protection des données. Tu peux aussi adresser une réclamation à
            la CNIL (<a href="https://www.cnil.fr">cnil.fr</a>).
          </p>
        </section>

        <section className="carte" id="accessibilite" aria-labelledby="titre-accessibilite">
          <h2 id="titre-accessibilite">Accessibilité : {accessibilite}</h2>
          <p>
            Ce site n'a pas encore fait l'objet d'un audit de conformité au RGAA. Si tu rencontres une difficulté
            pour consulter le planning ou réserver, contacte la mairie ({editeur.telephone}, {editeur.courriel}) pour
            obtenir de l'aide.
          </p>
          <p>
            Sans réponse satisfaisante, tu peux saisir
            le Défenseur des droits (<a href="https://www.defenseurdesdroits.fr">defenseurdesdroits.fr</a>).
          </p>
        </section>
      </main>

      <PiedDePage />
    </>
  );
}
