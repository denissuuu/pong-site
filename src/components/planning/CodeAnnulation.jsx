/**
 * Bloc affiché sur la confirmation : code court et lien d'annulation,
 * pour pouvoir annuler depuis un autre appareil (sans compte).
 */
import { useEffect, useRef, useState } from 'react';
import { lienAnnulation, formaterCode } from '../../utils/lienAnnulation.js';
import { heureFr, hhmmVersMinutes, jourCourtFr } from '../../utils/dates.js';

export default function CodeAnnulation({ reservation }) {
  const [partageDisponible, setPartageDisponible] = useState(false);
  const [statut, setStatut] = useState(''); // annoncé aux lecteurs d'écran (zone aria-live)
  const minuteur = useRef(null);

  // Le partage natif (menu SMS, WhatsApp, mail…) n'existe que sur certains navigateurs.
  useEffect(() => {
    setPartageDisponible(typeof navigator.share === 'function');
    return () => clearTimeout(minuteur.current);
  }, []);

  const { id, jeton, code, date, debut } = reservation;
  const lien = lienAnnulation(id, jeton);
  const codeAffiche = formaterCode(code);

  function afficherStatut(message) {
    setStatut(message);
    clearTimeout(minuteur.current);
    minuteur.current = setTimeout(() => setStatut(''), 2500);
  }

  async function copier() {
    try {
      await navigator.clipboard.writeText(lien);
      afficherStatut('Lien copié');
    } catch {
      afficherStatut('Copie impossible : note plutôt le code');
    }
  }

  async function partager() {
    try {
      await navigator.share({
        title: 'Ma réservation de ping-pong',
        text: `Table de ping-pong de Saulnières, ${jourCourtFr(date)} à ${heureFr(hhmmVersMinutes(debut))}. Code d'annulation : ${codeAffiche}`,
        url: lien,
      });
    } catch {
      /* partage annulé par l'utilisateur : rien à faire */
    }
  }

  return (
    <div className="code-annulation">
      <p className="code-annulation__libelle">Ton code d'annulation</p>
      <p className="code-annulation__code">{codeAffiche}</p>
      <div className="code-annulation__actions">
        <button type="button" className="btn btn--petit" onClick={copier}>
          {statut === 'Lien copié' ? 'Lien copié ✓' : 'Copier le lien'}
        </button>
        {partageDisponible && (
          <button type="button" className="btn btn--petit" onClick={partager}>Partager</button>
        )}
      </div>
      {/* Annonce pour les lecteurs d'écran ; affichée à l'écran seulement en cas d'erreur
          (le succès se voit déjà sur le bouton). */}
      <p className={statut === 'Lien copié' ? 'visuellement-cache' : 'code-annulation__statut'} role="status">{statut}</p>
    </div>
  );
}
