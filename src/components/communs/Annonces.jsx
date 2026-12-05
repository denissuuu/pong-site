/**
 * Messages éphémères, lus par les lecteurs d'écran (zone aria-live #annonces).
 * `annoncer()` peut être appelée depuis n'importe où, comme dans l'ancienne version.
 */
import { useEffect, useRef, useState } from 'react';
import Icone from './Icone.jsx';

let abonne = null; // la zone <Annonces /> montée dans la page
let compteur = 0;

export function annoncer(message, type = 'info') {
  abonne?.({ id: ++compteur, message, type });
}

function Annonce({ annonce, retirer }) {
  const [sortie, setSortie] = useState(false);
  const retiree = useRef(false);

  const fin = () => {
    if (retiree.current) return;
    retiree.current = true;
    retirer(annonce.id);
  };

  useEffect(() => {
    let filet;
    const minuteur = setTimeout(() => {
      setSortie(true);
      filet = setTimeout(fin, 400); // filet de sécurité si l'animation ne se déclenche pas
    }, annonce.type === 'erreur' ? 6500 : 4500);
    return () => { clearTimeout(minuteur); clearTimeout(filet); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className={`annonce${annonce.type === 'erreur' ? ' est-erreur' : ''}${sortie ? ' est-sortie' : ''}`}
      onAnimationEnd={sortie ? fin : undefined}
    >
      <Icone nom={annonce.type === 'erreur' ? 'alerte' : 'coche'} />
      <span>{annonce.message}</span>
    </div>
  );
}

export default function Annonces({ ariaAtomic }) {
  const [liste, setListe] = useState([]);

  useEffect(() => {
    abonne = (a) => setListe((l) => [...l, a]);
    return () => { abonne = null; };
  }, []);

  const retirer = (id) => setListe((l) => l.filter((a) => a.id !== id));

  return (
    <div className="annonces" id="annonces" aria-live="polite" aria-atomic={ariaAtomic}>
      {liste.map((a) => <Annonce key={a.id} annonce={a} retirer={retirer} />)}
    </div>
  );
}
