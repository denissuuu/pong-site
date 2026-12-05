/**
 * En-tête du planning public : marque, titre, pastilles et illustration animée (CSS).
 * Contenu statique recopié à l'identique de l'ancienne page.
 */
export default function EnTete() {
  return (
    <header className="entete">
      <div className="entete__contenu conteneur">
        <div className="entete__texte">
          <p className="entete__marque">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s-7-5.6-7-11a7 7 0 0 1 14 0c0 5.4-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/></svg>
            Commune de Saulnières
          </p>
          <h1>La table de <span className="insecable">ping-pong</span>, <span className="accent">à vous de jouer.</span></h1>
          <p className="entete__intro">
            Réserve un créneau gratuitement, en deux clics. Il ne reste plus qu'à prendre
            tes raquettes et trouver un adversaire&nbsp;!
          </p>
          <ul className="entete__pastilles">
            <li className="pastille pastille--horaires">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
              <span>Tous les jours <strong>10h – 21h</strong></span>
            </li>
            <li className="pastille">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 3h12M6 21h12M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9"/></svg>
              30 min à 1h30
            </li>
            <li className="pastille">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>
              Jusqu'à 3 semaines à l'avance
            </li>
          </ul>
        </div>
        {/* Illustration faite main : table, filet, raquettes et balle */}
        <svg className="illustration" viewBox="0 0 480 340" role="img" aria-label="Une table de ping-pong verte avec son filet, deux raquettes et une balle orange en plein vol.">
          <defs>
            <radialGradient id="g-balle" cx="35%" cy="30%" r="75%">
              <stop offset="0" stopColor="#ffc08f"/>
              <stop offset=".45" stopColor="#ff7a26"/>
              <stop offset="1" stopColor="#e2520a"/>
            </radialGradient>
            <linearGradient id="g-table" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#22a074"/>
              <stop offset="1" stopColor="#15805c"/>
            </linearGradient>
            <pattern id="g-filet" width="6" height="6" patternUnits="userSpaceOnUse">
              <path d="M0 0h6v6" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="1"/>
            </pattern>
          </defs>
          {/* Ombre au sol */}
          <ellipse cx="235" cy="318" rx="205" ry="13" fill="#000" opacity=".22"/>
          {/* Pieds (dessinés avant le plateau qui les recouvre) */}
          <g stroke="#06291e" strokeWidth="9" strokeLinecap="round">
            <path d="M95 246v66M335 246v66M180 130v70M425 130v72"/>
          </g>
          {/* Plateau : dessus, tranche avant et tranche droite */}
          <path d="M50 240h320v13H50z" fill="#0b5a40"/>
          <path d="M370 240 450 120v13l-80 120z" fill="#094a35"/>
          <path d="M130 120h320l-80 120H50z" fill="url(#g-table)"/>
          <path d="M130 120h320l-80 120H50z" fill="none" stroke="#fff" strokeWidth="4" strokeLinejoin="round"/>
          {/* Ligne blanche centrale */}
          <path d="M90 180h320" stroke="#fff" strokeWidth="2.5" opacity=".95"/>
          {/* Raquette rouge posée sur la table */}
          <g transform="translate(150 196) rotate(-18) scale(1 .62)">
            <rect x="-7" y="22" width="14" height="40" rx="6" fill="#e9b872"/>
            <rect x="-7" y="22" width="14" height="10" fill="#c98f45"/>
            <circle r="33" fill="#d83a22"/>
            <circle r="33" fill="none" stroke="#8e1d10" strokeWidth="3"/>
          </g>
          {/* Ombre de la balle sur la table */}
          <ellipse className="ombre-balle" cx="318" cy="166" rx="15" ry="5" fill="#000" opacity=".28"/>
          {/* Filet */}
          <path d="M290 120V94l-80 120v26z" fill="url(#g-filet)"/>
          <path d="M290 94l-80 120" stroke="#fff" strokeWidth="3.5" strokeLinecap="round"/>
          <path d="M290 120V92M210 240v-28" stroke="#0c1a14" strokeWidth="5" strokeLinecap="round"/>
          {/* Trajectoire de la balle */}
          <path d="M150 170Q230 0 322 58" fill="none" stroke="#fff" strokeWidth="2.5" strokeDasharray="2 9" strokeLinecap="round" opacity=".7"/>
          {/* Raquette noire en l'air */}
          <g transform="translate(420 66) rotate(38)">
            <rect x="-7" y="24" width="14" height="42" rx="6" fill="#e9b872"/>
            <rect x="-7" y="24" width="14" height="10" fill="#c98f45"/>
            <circle r="34" fill="#1d2a24"/>
            <circle r="34" fill="none" stroke="#0a0f0c" strokeWidth="3"/>
            <circle cx="-10" cy="-12" r="9" fill="#fff" opacity=".07"/>
          </g>
          {/* Balle */}
          <g className="balle-vol">
            <circle cx="330" cy="60" r="14" fill="url(#g-balle)"/>
            <ellipse cx="325" cy="54" rx="4.5" ry="3" fill="#fff" opacity=".65"/>
          </g>
        </svg>
      </div>
    </header>
  );
}
