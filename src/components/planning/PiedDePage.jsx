/**
 * Pied de page : informations RGPD, signature, puis liens vers la page des mentions légales.
 * La mention d'accessibilité doit figurer sur la page d'accueil : elle est rappelée ici.
 */
import { MENTIONS } from '../../config/mentions.js';

export default function PiedDePage() {
  return (
    <footer className="pied">
      <div className="conteneur pied__grille">
        <div>
          <h2>Tes données</h2>
          <p>
            Seul ton prénom est collecté, uniquement pour afficher le planning. Il est supprimé
            automatiquement 7 jours après le créneau. Le stockage local de ton navigateur sert
            uniquement à te permettre d'annuler ta réservation.
          </p>
          <p>Aucun cookie de suivi, aucune mesure d'audience. Pour toute question : la mairie de Saulnières.</p>
        </div>
        <div>
          <p className="pied__signature">
            <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13" fill="#ff6b1a"/><path d="M6.5 11.5c5 2.5 14 2.5 19 0" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="1.6" strokeLinecap="round"/><ellipse cx="11.5" cy="10" rx="3" ry="2" fill="#fff" opacity=".55"/></svg>
            Ping-pong · Saulnières
          </p>
          <p>Un service de la commune, gratuit et ouvert à toutes et à tous. Bon match&nbsp;!</p>
        </div>
      </div>
      <nav className="conteneur pied__liens" aria-label="Informations légales">
        <a href="/mentions-legales.html">Mentions légales</a>
        <a href="/mentions-legales.html#donnees">Données personnelles</a>
        <a href="/mentions-legales.html#accessibilite">Accessibilité : {MENTIONS.accessibilite}</a>
      </nav>
    </footer>
  );
}
