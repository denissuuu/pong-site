/**
 * Fonction planifiée : toutes les 10 minutes, supprime les compteurs anti-abus périmés.
 * Ces compteurs (empreintes d'IP) ne servent que pendant une minute : on ne les garde pas plus.
 * En local : `netlify functions:invoke purge-limites`.
 */
import { purgerLimites } from '../lib/limite-debit.js';

export const config = {
  schedule: '*/10 * * * *',
};

export default async function purgeLimites() {
  const n = await purgerLimites();
  if (n) console.log(`[purge-limites] ${n} compteur(s) supprimé(s).`);
  return new Response('ok');
}
