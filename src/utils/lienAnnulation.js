/**
 * Lien et code d'annulation, utilisables depuis n'importe quel appareil.
 *
 * Le lien a la forme  https://<site>/#annuler=<id>.<jeton>
 * Le secret est placé après le « # » : cette partie de l'adresse n'est jamais envoyée
 * au serveur (elle n'apparaît donc pas dans les journaux de l'hébergeur).
 */

const PREFIXE = '#annuler=';

export function lienAnnulation(id, jeton) {
  return `${window.location.origin}/${PREFIXE}${id}.${jeton}`;
}

/** Lit le lien d'annulation dans l'adresse actuelle : { id, jeton } ou null. */
export function lireLienAnnulation(hash = window.location.hash) {
  if (!hash.startsWith(PREFIXE)) return null;
  const m = hash.slice(PREFIXE.length).match(/^(r_\d{4}-\d{2}-\d{2}_[A-Za-z0-9_-]{12})\.([A-Za-z0-9_-]{20,200})$/);
  return m ? { id: m[1], jeton: m[2] } : null;
}

/** Retire le lien de la barre d'adresse (sans recharger la page). */
export function effacerLienAnnulation() {
  history.replaceState(null, '', window.location.pathname + window.location.search);
}

/** « K7FM3QXA » → « K7FM-3QXA » (plus facile à lire et à dicter). */
export const formaterCode = (code) => `${code.slice(0, 4)}-${code.slice(4)}`;
