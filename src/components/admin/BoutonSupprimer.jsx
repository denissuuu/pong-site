/**
 * Bouton de suppression en deux temps : un premier clic demande confirmation,
 * le second supprime. Sans réponse en 4 s, le bouton revient à son état initial.
 */
import { useEffect, useRef, useState } from 'react';
import Icone from '../communs/Icone.jsx';
import { annoncer } from '../communs/Annonces.jsx';

export default function BoutonSupprimer({ description, action }) {
  const [confirmation, setConfirmation] = useState(false);
  const [desactive, setDesactive] = useState(false);
  const minuteur = useRef(null);

  useEffect(() => () => clearTimeout(minuteur.current), []);

  async function surClic() {
    if (!confirmation) {
      setConfirmation(true);
      minuteur.current = setTimeout(() => setConfirmation(false), 4000);
      return;
    }
    clearTimeout(minuteur.current);
    setDesactive(true);
    try {
      await action();
    } catch (e) {
      annoncer(e.message, 'erreur');
      setConfirmation(false);
      setDesactive(false);
    }
  }

  return (
    <button
      type="button"
      className={`btn-supprimer${confirmation ? ' est-confirmation' : ''}`}
      aria-label={confirmation ? `Confirmer la suppression de ${description}` : `Supprimer ${description}`}
      disabled={desactive}
      onClick={surClic}
    >
      <Icone nom="poubelle" /><span>{confirmation ? 'Confirmer ?' : 'Supprimer'}</span>
    </button>
  );
}
