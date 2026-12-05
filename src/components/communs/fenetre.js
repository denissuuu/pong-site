/**
 * Fenêtres modales (<dialog>) : ouverture et fermeture animées.
 * Même comportement qu'avant : Échap, clic sur le fond, boutons [data-fermer].
 */
import { useEffect } from 'react';

export function ouvrirFenetre(fenetre) {
  fenetre.classList.remove('est-fermeture');
  fenetre.showModal();
}

export function fermerFenetre(fenetre) {
  if (!fenetre.open || fenetre.classList.contains('est-fermeture')) return;
  fenetre.classList.add('est-fermeture');
  const fin = () => {
    fenetre.classList.remove('est-fermeture');
    fenetre.close();
  };
  const minuteur = setTimeout(fin, 260); // filet de sécurité si l'animation ne se déclenche pas
  fenetre.addEventListener('animationend', () => { clearTimeout(minuteur); fin(); }, { once: true });
}

/** Branche les fermetures (Échap, fond, [data-fermer]) sur un <dialog> référencé par `ref`. */
export function useFenetre(ref) {
  useEffect(() => {
    const fenetre = ref.current;
    const surAnnulation = (e) => {
      e.preventDefault();
      fermerFenetre(fenetre);
    };
    const surClic = (e) => {
      if (e.target === fenetre) fermerFenetre(fenetre); // clic sur le fond
      if (e.target.closest('[data-fermer]')) fermerFenetre(fenetre);
    };
    fenetre.addEventListener('cancel', surAnnulation);
    fenetre.addEventListener('click', surClic);
    return () => {
      fenetre.removeEventListener('cancel', surAnnulation);
      fenetre.removeEventListener('click', surClic);
    };
  }, [ref]);
}
